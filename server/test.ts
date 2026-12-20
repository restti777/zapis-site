import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Telegram } from "./telegram.js";
import { app } from "./app.js";
import { config } from "./config.js";
import { localDay, Store } from "./store.js";
test("ten minute window and persistent notification queue", (t) => {
  const s = new Store(":memory:");
  t.after(() => s.db.close());
  s.save("services", { name: "Уход", minutes: 30, price: 1500 });
  s.save("masters", { name: "Анна" });
  const now = Date.now(),
    v = {
      name: "Тест",
      phone: "9000000000",
      service: "Уход",
      master: "Анна",
      source: "site",
      page: "/book",
      date: localDay(now + 86400000),
      time: "15:00",
    };
  const first = s.create(v, true, now);
  assert.equal(s.create(v, true, now + 599999).id, first.id);
  assert.notEqual(s.create(v, true, now + 600000).id, first.id);
  assert.equal(s.db.prepare("select id from outbox").all().length, 2);
});
const random = () => randomBytes(32).toString("hex");
const settings = () =>
  config({
    DATABASE_PATH: ":memory:",
    ADMIN_PASSWORD: random(),
    SESSION_SECRET: random(),
    LIVE_BOOKING: "true",
    ALLOWED_ORIGINS: "http://localhost:3000",
    TELEGRAM_BOT_TOKEN: random(),
    TELEGRAM_OWNER_CHAT_ID: "123456",
  });
test("authenticated API, deduplication, reporting, Telegram and security", async (t) => {
  const cfg = settings(),
    events: { method: string; body: any }[] = [];
  const server = app(cfg, async (method, body) => {
    events.push({ method, body });
    return { message_id: 42 };
  });
  t.after(() => server.close());
  const get = (url: string, cookie = "") =>
    server.inject({ url, headers: { cookie } });
  const post = (url: string, payload: object, cookie = "") =>
    server.inject({ method: "POST", url, payload, headers: { cookie } });
  assert.equal((await get("/admin")).statusCode, 302);
  for (const route of ["leads", "clients", "report", "catalog"])
    assert.equal((await get("/api/admin/" + route)).statusCode, 401);
  assert.equal(
    (await post("/api/login", { password: random() })).statusCode,
    401,
  );
  const login = await post("/api/login", { password: cfg.password });
  const cookie = String(login.headers["set-cookie"]).split(";")[0];
  assert.match(cookie, /^studio=/);
  assert.equal((await get("/api/admin/leads", cookie + "bad")).statusCode, 401);
  const service = "Укладка",
    master = "Ирина";
  for (const [kind, item] of [
    ["services", { name: service, price: 2000, minutes: 60 }],
    ["masters", { name: master }],
  ] as const)
    assert.equal(
      (await post("/api/admin/catalog/" + kind, item, cookie)).statusCode,
      200,
    );
  const date = localDay(Date.now() + 86400000),
    lead = {
      service,
      master,
      date,
      time: "14:00",
      name: "Тест",
      phone: "8 (900) 000-00-00",
      source: "site",
      page: "/book",
    };
  for (const fields of [
    { source: "demo" },
    { unexpected: true },
    { website: "spam" },
    { phone: "123" },
    { name: 2 },
    { time: "27:00" },
    { date: "2030-02-31" },
    { service: "unknown" },
    { page: "https://invalid" },
  ])
    assert.equal(
      (await post("/api/leads", { ...lead, ...fields })).statusCode,
      400,
    );
  const created = await post("/api/leads", lead);
  assert.equal(created.statusCode, 201);
  const id = created.json().id;
  assert.deepEqual(
    (await post("/api/leads", { ...lead, phone: "+79000000000" })).json(),
    { id, duplicate: true },
  );
  assert.equal(events.length, 1);
  assert.match(events[0].body.text, /\+79000000000/);
  const hook = (payload: object) =>
    server.inject({
      method: "POST",
      url: "/api/telegram/webhook",
      headers: { "x-telegram-bot-api-secret-token": cfg.webhookSecret },
      payload,
    });
  assert.equal((await post("/api/telegram/webhook", {})).statusCode, 403);
  let seq = 0;
  const click = (data: string, user = 123456) =>
    hook({
      update_id: ++seq,
      callback_query: {
        data,
        id: String(seq),
        from: { id: user },
        message: { chat: { id: user, type: "private" }, message_id: 42 },
      },
    });
  const leads = async () =>
    (await get("/api/admin/leads?date=" + date, cookie)).json();
  await click("yes:" + id, 33);
  assert.equal((await leads())[0].status, "новая");
  await click("yes:" + id);
  assert.equal((await leads())[0].status, "подтверждена");
  const before = events.length;
  seq--;
  await click("yes:" + id);
  assert.equal(events.length, before);
  await click("no:" + id);
  assert.equal((await leads())[0].status, "подтверждена");
  assert.equal((await post("/api/admin/weekly", {})).statusCode, 401);
  const weekly = (await post("/api/admin/weekly", {}, cookie)).json();
  assert.equal(weekly.counts["подтверждена"], 1);
  assert.equal(weekly.sent, true);
  assert(!events.at(-1)!.body.text.includes(lead.name));
  assert(events.some((e) => e.method === "editMessageText"));
  const status = (id: string, status: string) =>
    server.inject({
      method: "PATCH",
      url: "/api/admin/leads/" + id,
      headers: { cookie },
      payload: { status },
    });
  await status(id, "выполнена");
  await status(id, "выполнена");
  const another = await post("/api/leads", { ...lead, time: "16:00" });
  await click("no:" + another.json().id);
  assert((await leads()).some((row: { status: string }) => row.status === "отменена"));
  await status(another.json().id, "выполнена");
  const report = async (month: string) =>
    (await get("/api/admin/report?month=" + month, cookie)).json();
  const r = await report(date.slice(0, 7));
  assert.deepEqual([r.visits, r.newClients, r.repeatClients], [2, 1, 1]);
  assert.equal((await report(localDay().slice(0, 7))).counts["выполнена"], 2);
  await status(id, "отменена");
  assert.equal((await get("/api/admin/clients", cookie)).json()[0].visits, 1);
  const msg = (text: string) =>
    hook({
      update_id: ++seq,
      message: { chat: { id: 99, type: "private" }, from: { id: 99 }, text },
    });
  await msg("/start");
  for (let i = 0; i < 4; i++) {
    const data =
      events.at(-1)!.body.reply_markup.inline_keyboard[0][0].callback_data;
    await click(data, 99);
  }
  await msg("Анна");
  await msg("9000000001");
  assert((await leads()).some((l: any) => l.source === "telegram"));
  assert.equal(
    (
      await server.inject({
        url: "/api/catalog",
        headers: { origin: "https://invalid" },
      })
    ).statusCode,
    403,
  );
  assert.equal(
    (await post("/api/leads", { ...lead, name: "a".repeat(18000) })).statusCode,
    413,
  );
  await post("/api/admin/logout", {}, cookie);
  assert.equal((await get("/api/admin/clients", cookie)).statusCode, 401);
  for (let i = 0; i < 7; i++) await post("/api/login", { password: random() });
  assert.equal(
    (await post("/api/login", { password: random() })).statusCode,
    429,
  );
});
test("demo mode rejects public leads", async (t) => {
  const web = app({ ...settings(), live: false });
  t.after(() => web.close());
  assert.equal(
    (await web.inject({ method: "POST", url: "/api/leads", payload: {} }))
      .statusCode,
    403,
  );
  assert.equal((await web.inject({ url: "/book" })).statusCode, 404);
});

test("weekly schedule retries and skips delivered periods", async (t) => {
  const store = new Store(":memory:");
  t.after(() => store.db.close());
  let calls = 0;
  const tg = new Telegram(store, settings(), async () => {
    if (++calls === 1) throw Error("offline");
    return {};
  });
  const monday = Date.UTC(2026, 11, 21, 6);
  await assert.rejects(tg.weekly(false, monday));
  const result = await tg.weekly(false, monday + 60000);
  assert.equal(result?.end, monday);
  await tg.weekly(false, monday + 7 * 86400000 - 1);
  assert.equal(calls, 2);
  await tg.weekly(false, monday + 7 * 86400000);
  assert.equal(calls, 3);
});

test("configured public catalog, duplicate across masters and IP limit", async (t) => {
  const web = app(config({
    CLIENT_CONFIG: "server/sever.json", DATABASE_PATH: ":memory:",
    ADMIN_PASSWORD: random(), SESSION_SECRET: random(),
    LIVE_BOOKING: "true", ALLOWED_ORIGINS: "http://localhost:3000",
  }));
  t.after(() => web.close());
  const data = (await web.inject("/api/catalog")).json();
  assert.equal(data.client.name, "Север");
  assert(!("ownerEnv" in data.client));
  const send = (index: number) => web.inject({
    method: "POST", url: "/api/leads",
    payload: {
      service: data.services[0].name, master: data.masters[index].name,
      date: localDay(Date.now() + 86400000), time: "15:00",
      phone: "9000000000", name: "Тест",
    },
  });
  const first = await send(0);
  assert.equal(first.statusCode, 201);
  for (let i = 1; i < 30; i++)
    assert.deepEqual((await send(1)).json(), { id: first.json().id, duplicate: true });
  assert.equal((await send(1)).statusCode, 429);
});
