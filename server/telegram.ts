import {
  Store,
  statuses,
  check,
  Invalid,
  text,
  phone,
  localDay,
  type Lead,
} from "./store.js";
import type { Settings } from "./config.js";
export type Transport = (
  method: string,
  body: Record<string, unknown>,
) => Promise<{ message_id?: number }>;
export function transport(token: string): Transport {
  return async (method, body) => {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    const result = (await r.json()) as {
      ok: boolean;
      result: { message_id?: number };
      description?: string;
    };
    if (!result.ok) {
      if (
        method === "editMessageText" &&
        result.description?.includes("message is not modified")
      )
        return {};
      throw Error("Telegram unavailable");
    }
    return result.result;
  };
}
type Button = { text: string; callback_data: string };
const key = (text: string, callback_data: string): Button => ({
  text,
  callback_data,
});
const format = (d: string) => d.split("-").reverse().join(".");
function notification(row: Lead) {
  return {
    text: `Заявка · ${row.status}\n${row.service} · ${row.master}\n${format(row.date)} в ${row.time}\n${row.name}\n${row.phone}`,
    reply_markup: {
      inline_keyboard:
        row.status === "новая"
          ? [
              [
                key("Подтвердить", "yes:" + row.id),
                key("Отменить", "no:" + row.id),
              ],
            ]
          : [],
    },
  };
}
type Update = {
  update_id: number;
  message?: {
    chat: { id: number; type: string };
    from?: { id: number };
    text?: string;
  };
  callback_query?: {
    id: string;
    data: string;
    from: { id: number };
    message: { chat: { id: number; type: string }; message_id: number };
  };
};
type State = {
  service?: string;
  master?: string;
  date?: string;
  time?: string;
  name?: string;
};
export class Telegram {
  private reporting?: Promise<unknown>;
  async weekly(manual: boolean, now = Date.now()) {
    const week = 7 * 86400000;
    // First Monday of 1970, 09:00 Moscow.
    const anchor = Date.UTC(1970, 0, 5, 6);
    const end = manual ? now : anchor + Math.floor((now - anchor) / week) * week;
    const start = end - week;
    const db = this.store.db;
    if (!manual && (this.reporting || db.prepare("SELECT 1 FROM weekly_reports WHERE period_end=?").get(end)))
      return;
    const counts: Record<string, number> = Object.fromEntries(statuses.map(s => [s, 0]));
    for (const row of db.prepare(
      "SELECT status, count(*) n FROM leads WHERE created>=? AND created<? GROUP BY status",
    ).all(start, end) as {status: string; n: number}[]) counts[row.status] = row.n;
    if (this.cfg.owner) {
      const delivery = this.send("sendMessage", {
        chat_id: this.cfg.owner,
        text: ["Заявки за 7 дней к " + format(localDay(end)),
          ...Object.entries(counts).map(([s, n]) => s + ": " + n)].join("\n"),
      });
      if (!manual) this.reporting = delivery;
      try {
        await delivery;
        if (!manual) db.prepare("INSERT INTO weekly_reports VALUES(?)").run(end);
      } finally {
        if (!manual) this.reporting = undefined;
      }
    }
    return { start, end, counts, sent: !!this.cfg.owner };
  }
  private running?: Promise<void>;
  async idle() {
    await Promise.allSettled([this.running, this.reporting]);
  }
  private timers = new Map<string, Promise<void>>();
  constructor(
    private store: Store,
    private cfg: Settings,
    private send: Transport,
  ) {}
  flush() {
    if (!this.running)
      this.running = this.deliver().finally(() => {
        this.running = undefined;
      });
    return this.running;
  }
  private async deliver() {
    const db = this.store.db;
    if (!this.cfg.owner) return;
    for (const job of db
      .prepare("SELECT * FROM outbox WHERE due<=? ORDER BY due LIMIT 20")
      .all(Date.now()) as { id: string; version: number; attempts: number }[]) {
      const row = this.store.lead(job.id)!;
      try {
        const response = await this.send(
          row.message ? "editMessageText" : "sendMessage",
          {
            chat_id: this.cfg.owner,
            message_id: row.message ?? undefined,
            ...notification(row),
          },
        );
        if (!row.message) {
          check(response.message_id);
          db.prepare("UPDATE leads SET message=? WHERE id=?").run(
            response.message_id,
            row.id,
          );
        }
        db.prepare("DELETE FROM outbox WHERE id=? AND version=?").run(
          job.id,
          job.version,
        );
      } catch {
        db.prepare(
          "UPDATE outbox SET attempts=attempts+1,due=? WHERE id=? AND version=?",
        ).run(
          Date.now() + Math.min(3600, 5 * 2 ** job.attempts) * 1000,
          job.id,
          job.version,
        );
      }
    }
  }
  async handle(u: Update) {
    check(u && Number.isSafeInteger(u.update_id));
    const q = u.callback_query,
      m = q?.message || u.message;
    if (
      !m?.chat ||
      m.chat.type !== "private" ||
      !Number.isSafeInteger(m.chat.id)
    )
      return;
    const chat = String(m.chat.id);
    if (String((q || u.message)?.from?.id) !== chat) return;
    const task = (this.timers.get(chat) || Promise.resolve())
      .catch(() => {})
      .then(() => this.process(u, chat));
    this.timers.set(chat, task);
    try {
      await task;
    } finally {
      if (this.timers.get(chat) === task) this.timers.delete(chat);
    }
  }
  private async process(u: Update, chat: string) {
    const db = this.store.db,
      now = Date.now(),
      q = u.callback_query,
      data = q?.data || "",
      msg = u.message?.text;
    if (
      !db
        .prepare("INSERT OR IGNORE INTO updates VALUES(?,?)")
        .run(u.update_id, now).changes
    )
      return;
    const reply = (message: string, keys: Button[] = []) =>
      this.send("sendMessage", {
        chat_id: chat,
        text: message,
        reply_markup: { inline_keyboard: keys.map((k) => [k]) },
      });
    try {
      if (q) {
        check(typeof data === "string");
        const [action, id] = data.split(":");
        if (action === "yes" || action === "no") {
          const row = this.store.lead(id || "");
          if (
            chat !== this.cfg.owner ||
            !row?.message ||
            row.message !== q.message.message_id
          )
            return;
          const changed = this.store.status(
            row.id,
            action === "yes" ? "подтверждена" : "отменена",
            true,
            true,
          );
          await this.send("answerCallbackQuery", {
            callback_query_id: q.id,
            text: changed.status,
          });
          await this.flush();
          return;
        }
        await this.send("answerCallbackQuery", { callback_query_id: q.id });
      }
      if (!this.cfg.live) return;
      const prev = db
        .prepare("SELECT state FROM conversations WHERE chat=? AND expires>?")
        .get(chat, now) as { state: string } | undefined;
      const s: State = prev ? JSON.parse(prev.state) : {};
      const save = (value: State) =>
        db
          .prepare("INSERT OR REPLACE INTO conversations VALUES(?,?,?)")
          .run(chat, JSON.stringify(value), now + 1800000);
      const clear = () =>
        db.prepare("DELETE FROM conversations WHERE chat=?").run(chat);
      if (msg === "/start") {
        clear();
        const options = this.store.items("services");
        if (!options.length || !this.store.items("masters").length) {
          await reply("Запись пока недоступна.");
          return;
        }
        save({});
        await reply(
          this.cfg.client ? this.cfg.client.name + " · " + this.cfg.client.city + "\nВыберите услугу" : "Выберите услугу",
          options.map((i) =>
            key(`${i.name} · ${i.price} ₽ · ${i.minutes} мин`, "s:" + i.id),
          ),
        );
        return;
      }
      if (!prev) {
        await reply("Начните запись с /start");
        return;
      }
      const [step, value] = data.split(":");
      if (!s.service) {
        const item = this.store
          .items("services")
          .find((i) => String(i.id) === value);
        check(step === "s" && item);
        save({ service: item.name });
        await reply(
          "Выберите мастера",
          this.store.items("masters").map((i) => key(i.name, "m:" + i.id)),
        );
        return;
      }
      const days = Array.from({ length: 14 }, (_, i) =>
        localDay(now + 86400000 * (i + 1)),
      );
      if (!s.master) {
        const item = this.store
          .items("masters")
          .find((i) => String(i.id) === value);
        check(step === "m" && item);
        save({ ...s, master: item.name });
        await reply(
          "Выберите дату",
          days.map((d) => key(format(d), "d:" + d)),
        );
        return;
      }
      const hours = Array.from({ length: 11 }, (_, i) => String(10 + i));
      if (!s.date) {
        check(step === "d" && days.includes(value));
        save({ ...s, date: value });
        await reply(
          "Желаемое время (Москва). Запись подтвердит администратор.",
          hours.map((h) => key(h + ":00", "t:" + h)),
        );
        return;
      }
      if (!s.time) {
        check(step === "t" && hours.includes(value));
        save({ ...s, time: value + ":00" });
        await reply("Как вас зовут?");
        return;
      }
      if (!s.name) {
        save({ ...s, name: text(msg, 80) });
        await reply("Укажите телефон для подтверждения записи");
        return;
      }
      const result = this.store.create(
        { ...s, phone: phone(msg), source: "telegram", page: "/telegram" },
        true,
      );
      clear();
      await reply(
        result.duplicate
          ? "Такая заявка уже принята."
          : "Заявка принята. Дождитесь подтверждения времени.",
      );
      await this.flush();
    } catch (error) {
      if (error instanceof Invalid) {
        await reply("Проверьте ввод или начните заново: /start");
        return;
      }
      db.prepare("DELETE FROM updates WHERE id=?").run(u.update_id);
      throw error;
    }
  }
}
