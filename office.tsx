// Adapted from Astryx dashboard and contact-form, Copyright (c) Meta Platforms, Inc. and affiliates.
import { useEffect, useState, type FormEvent } from "react";
import {
  Layout,
  LayoutContent,
  HStack,
  VStack,
} from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Center } from "@astryxdesign/core/Center";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { Lead, Item, Kind } from "./server/store";

type Catalog = {
  client?: { name: string; city: string; contacts: string; photos: string[] };
  services: Item[];
  masters: Item[];
  statuses: string[];
  pending: number;
  notifications: boolean;
  live: boolean;
};
type Client = {
  phone: string;
  name: string;
  visits: number;
  last_visit: string | null;
};
type Summary = {
  month: string;
  counts: Record<string, number>;
  newClients: number;
  repeatClients: number;
  visits: number;
};
const today = new Date(Date.now() + 10800000).toISOString().slice(0, 10);
async function api<T>(url: string, body?: object, method = "POST"): Promise<T> {
  const res = await fetch(
    "/api/" + url,
    body
      ? {
          method,
          body: JSON.stringify(body),
          headers: { "Content-Type": "application/json" },
        }
      : { cache: "no-store" },
  );
  if (!res.ok) {
    if (res.status === 401 && location.pathname === "/admin")
      location.replace("/login");
    throw Error(
      res.status === 429
        ? "Слишком много попыток. Попробуйте позже."
        : res.status === 401
          ? "Неверный пароль"
          : res.status === 400
            ? "Проверьте поля и выбранное время."
            : "Сервис недоступен. Повторите позже.",
    );
  }
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw Error("Для этой страницы нужен сервер Re Studio.");
  return res.json();
}
const fields = (e: FormEvent<HTMLFormElement>) =>
  Object.fromEntries(new FormData(e.currentTarget));
function Editor({
  kind,
  item,
  save,
}: {
  kind: Kind;
  item?: Item;
  save: (url: string, data: object) => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save("catalog/" + kind, { ...fields(e), id: item?.id });
      }}
    >
      <HStack wrap="wrap" gap={3} vAlign="end">
        <label>
          {kind === "services" ? "Услуга" : "Мастер"}
          <input
            name="name"
            maxLength={64}
            required
            defaultValue={item?.name}
          />
        </label>
        {kind === "services" && (
          <>
            <label>
              Цена, ₽
              <input
                type="number"
                name="price"
                required
                min={0}
                defaultValue={item?.price}
              />
            </label>
            <label>
              Минуты
              <input
                type="number"
                name="minutes"
                min={1}
                max={1440}
                required
                defaultValue={item?.minutes}
              />
            </label>
          </>
        )}
        <Button type="submit" label={item ? "Сохранить" : "Добавить"} />
        {item && (
          <Button
            label="Скрыть"
            onClick={() => save("catalog/" + kind, { ...item, active: false })}
          />
        )}
      </HStack>
    </form>
  );
}

export default function Office() {
  const home = location.pathname,
    admin = home === "/admin",
    login = home === "/login";
  const [password, setPassword] = useState(""),
    [catalog, setCatalog] = useState<Catalog>(),
    [leads, setLeads] = useState<Lead[]>([]),
    [clients, setClients] = useState<Client[]>([]),
    [summary, setSummary] = useState<Summary>(),
    [view, setView] = useState(0),
    [date, setDate] = useState(""),
    [status, setStatus] = useState(""),
    [month, setMonth] = useState(today.slice(0, 7)),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [version, refresh] = useState(0);
  const title = admin
    ? "Кабинет владельца"
    : login
      ? "Вход для владельца"
      : "Заявка на запись";
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await fn();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Ошибка запроса");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    document.title = title;
    if (login) return;
    let active = true;
    void run(async () => {
      const result = await api<Catalog>(admin ? "admin/catalog" : "catalog");
      if (active) setCatalog(result);
      if (!admin) return;
      if (view === 0) {
        const data = await api<Lead[]>(
          "admin/leads?" + new URLSearchParams({ status, date }),
        );
        if (active) setLeads(data);
      }
      if (view === 1) {
        const data = await api<Client[]>("admin/clients");
        if (active) setClients(data);
      }
    });
    return () => {
      active = false;
    };
  }, [date, status, view, version]);
  function save(url: string, data: object) {
    void run(async () => {
      await api(
        "admin/" + url,
        data,
        url.startsWith("leads/") ? "PATCH" : "POST",
      );
      refresh((v) => v + 1);
    });
  }
  const form = (
    <Center axis="horizontal">
      <VStack width="100%" maxWidth={520} gap={6}>
        {!login && catalog?.client && (
          <VStack gap={3}>
            <h2>{catalog.client.name} · {catalog.client.city}</h2>
            {catalog.client.contacts && <p>{catalog.client.contacts}</p>}
            {catalog.client.photos.map(src => (
              <img key={src} src={src} alt={catalog.client!.name} />
            ))}
          </VStack>
        )}
        {login ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run(async () => {
                await api("login", { password });
                location.replace("/admin");
              });
            }}
          >
            <VStack gap={5}>
              <TextInput
                label="Пароль"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
              />
              <Button
                label="Войти"
                variant="primary"
                type="submit"
                isLoading={busy}
              />
            </VStack>
          </form>
        ) : done ? (
          <p role="status">
            Заявка принята. Дождитесь подтверждения времени администратором.
          </p>
        ) : (
          catalog &&
          (catalog.services.length && catalog.masters.length ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = fields(e);
                void run(async () => {
                  await api("leads", { ...data, source: "site", page: home });
                  setDone(true);
                });
              }}
            >
              <VStack gap={5}>
                <label>
                  Услуга
                  <select name="service" required>
                    {catalog.services.map((i) => (
                      <option key={i.id} value={i.name}>
                        {i.name} · {i.price?.toLocaleString("ru-RU")} ₽ ·{" "}
                        {i.minutes} мин
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Мастер
                  <select required name="master">
                    {catalog.masters.map((i) => (
                      <option key={i.id}>{i.name}</option>
                    ))}
                  </select>
                </label>
                <Grid columns={{ minWidth: 180, max: 2 }} gap={4}>
                  <label>
                    Дата
                    <input type="date" name="date" min={today} required />
                  </label>
                  <label>
                    Время (Москва)
                    <input type="time" name="time" required />
                  </label>
                </Grid>
                <label>
                  Имя
                  <input name="name" required maxLength={80} />
                </label>
                <label>
                  Телефон
                  <input type="tel" autoComplete="tel" minLength={10} name="phone" required maxLength={32} />
                </label>
                <label hidden aria-hidden="true">
                  Сайт
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
                <p>
                  Имя и телефон получит администратор для связи с вами. Время
                  нужно подтвердить вручную.
                </p>
                <Button
                  label="Отправить заявку"
                  isDisabled={busy}
                  type="submit"
                  variant="primary"
                  isLoading={busy}
                />
              </VStack>
            </form>
          ) : (
            <p>Запись пока недоступна.</p>
          ))
        )}
      </VStack>
    </Center>
  );
  return (
    <VStack className="landing office">
      <Layout
        height="auto"
        contentWidth={1100}
        content={
          <LayoutContent role="main" isScrollable={false} padding={6}>
            <VStack gap={6}>
              <HStack wrap="wrap" gap={3} hAlign="between" vAlign="center">
                <a href="/" className="logo">
                  Re Studio
                </a>
                {admin && (
                  <Button
                    label="Выйти"
                    onClick={() =>
                      run(async () => {
                        await api("admin/logout", {});
                        location.replace("/login");
                      })
                    }
                  />
                )}
              </HStack>
              <h1>{title}</h1>
              {message && <p role="alert">{message}</p>}
              {!admin
                ? form
                : catalog && (
                    <>
                      <HStack gap={2} wrap="wrap">
                        {[
                          "Заявки",
                          "Клиенты",
                          "Услуги",
                          "Мастера",
                          "Отчёт",
                        ].map((label, i) => (
                          <Button
                            key={i}
                            label={label}
                            variant={view === i ? "primary" : "secondary"}
                            onClick={() => {
                              setView(i);
                              refresh((v) => v + 1);
                            }}
                          />
                        ))}
                      </HStack>
                      <p>
                        Запись: {catalog.live ? "включена" : "выключена"} ·
                        Telegram:{" "}
                        {catalog.notifications ? "подключён" : "не настроен"} ·
                        В очереди: {catalog.pending}
                      </p>
                      {view === 0 && (
                        <>
                          <HStack wrap="wrap" gap={4} vAlign="end">
                            <label>
                              Статус
                              <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                              >
                                <option value="">Все</option>
                                {catalog.statuses.map((s) => (
                                  <option key={s}>{s}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Дата визита
                              <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                              />
                            </label>
                            <Button
                              label="Обновить"
                              onClick={() => refresh((v) => v + 1)}
                            />
                          </HStack>
                          {!leads.length && <p>Заявок нет.</p>}
                          {leads.map((l) => (
                            <HStack
                              key={l.id}
                              className="record"
                              gap={3}
                              wrap="wrap"
                              hAlign="between"
                              vAlign="center"
                            >
                              <VStack>
                                <b>
                                  {l.date.split("-").reverse().join(".")} ·{" "}
                                  {l.time}
                                </b>
                                {l.service} · {l.master}
                              </VStack>
                              <VStack>
                                <b>{l.name}</b>
                                {l.phone}
                              </VStack>
                              <small>
                                {l.source} · {l.page}
                              </small>
                              <select
                                aria-label={"Статус заявки " + l.name}
                                disabled={busy}
                                value={l.status}
                                onChange={(e) =>
                                  save("leads/" + l.id, {
                                    status: e.target.value,
                                  })
                                }
                              >
                                {catalog.statuses.map((s) => (
                                  <option key={s}>{s}</option>
                                ))}
                              </select>
                            </HStack>
                          ))}
                        </>
                      )}
                      {view === 1 &&
                        (!clients.length ? (
                          <p>Клиентов пока нет.</p>
                        ) : (
                          clients.map((c) => (
                            <HStack
                              className="record"
                              key={c.phone}
                              gap={3}
                              wrap="wrap"
                              hAlign="between"
                            >
                              <b>{c.name}</b>
                              {c.phone}
                              <strong>Визитов: {c.visits}</strong>Последний
                              визит: {c.last_visit || "—"}
                            </HStack>
                          ))
                        ))}
                      {(
                        [
                          ["services", 2],
                          ["masters", 3],
                        ] as const
                      ).map(
                        ([kind, i]) =>
                          view === i && (
                            <VStack gap={4} key={kind + version}>
                              <Editor kind={kind} save={save} />
                              {catalog[kind].map((item) => (
                                <Editor
                                  key={item.id}
                                  kind={kind}
                                  item={item}
                                  save={save}
                                />
                              ))}
                            </VStack>
                          ),
                      )}
                      {view === 4 && (
                        <>
                          <HStack wrap="wrap" gap={4} vAlign="end">
                            <label>
                              Месяц
                              <input
                                type="month"
                                value={month}
                                onChange={(e) => {
                                  setMonth(e.target.value);
                                  setSummary(undefined);
                                }}
                              />
                            </label>
                            <Button
                              label="Сформировать отчёт"
                              isDisabled={!month || busy}
                              onClick={() =>
                                run(async () =>
                                  setSummary(
                                    await api<Summary>(
                                      "admin/report?month=" + month,
                                    ),
                                  ),
                                )
                              }
                            />
                          </HStack>
                          {summary && (
                            <VStack gap={4}>
                              <h3>Заявки за {summary.month}</h3>
                              {Object.entries(summary.counts).map(
                                ([key, v]) => (
                                  <p key={key}>
                                    {key}: {v}
                                  </p>
                                ),
                              )}
                              <h3>По дате визита</h3>
                              <p>
                                Выполнено: {summary.visits} · Новые клиенты:{" "}
                                {summary.newClients} · Повторные:{" "}
                                {summary.repeatClients}
                              </p>
                            </VStack>
                          )}
                        </>
                      )}
                    </>
                  )}
            </VStack>
          </LayoutContent>
        }
      />
    </VStack>
  );
}
