import { z } from "zod";
import Fastify, { type FastifyRequest } from "fastify";
import staticFiles from "@fastify/static";
import { createHmac, randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { equal, type Settings } from "./config.js";
import {
  Store,
  check,
  Invalid,
  statuses,
  validDate,
  type Kind,
} from "./store.js";
import { Telegram, transport, type Transport } from "./telegram.js";

const leadSchema = z.strictObject({
  service: z.string().max(64), master: z.string().max(64),
  date: z.iso.date(), time: z.iso.time({ precision: -1 }),
  name: z.string().max(80), phone: z.string().max(32),
  source: z.literal("site").default("site"), page: z.string().max(180).default("/book"),
  website: z.literal("").optional(),
});

export function app(
  cfg: Settings,
  send: Transport = transport(cfg.token || ""),
) {
  const web = Fastify({
    logger: false,
    bodyLimit: 16384,
    trustProxy: cfg.proxy,
  });
  const store = new Store(cfg.file),
    db = store.db,
    tg = new Telegram(store, cfg, send);
  const client = cfg.client;
  if (client && !db.prepare("SELECT id FROM services UNION ALL SELECT id FROM masters LIMIT 1").get()) {
    db.transaction(() => {
      for (const service of client.services) store.save("services", service);
      for (const master of client.masters) store.save("masters", master);
    })();
  }
  const sessions = new Map<string, number>(),
    rates = new Map<string, { n: number; end: number }>();
  const sign = (id: string) =>
    createHmac("sha256", cfg.key).update(id).digest("hex");
  const cookie = (id: string, maxAge: number) =>
    `studio=${id}.${sign(id)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${cfg.secure ? "; Secure" : ""}`;
  function session(req: FastifyRequest) {
    const m = req.headers.cookie?.match(
      /(?:^|;\s*)studio=([\da-f-]{36})\.([\da-f]{64})(?:;|$)/,
    );
    return m &&
      equal(sign(m[1]), m[2]) &&
      (sessions.get(m[1]) || 0) > Date.now()
      ? m[1]
      : "";
  }
  const work = setInterval(() => {
    if (cfg.token) void tg.flush().catch(() => {});
  }, 5000);
  work.unref();
  const sweep = setInterval(() => {
    const now = Date.now();
    if (cfg.live && cfg.token) void tg.weekly(false, now).catch(() => {});
    for (const [k, v] of rates) if (v.end <= now) rates.delete(k);
    for (const [k, t] of sessions) if (t <= now) sessions.delete(k);
    db.prepare("DELETE FROM conversations WHERE expires<=?").run(now);
    db.prepare("DELETE FROM updates WHERE created<?").run(now - 172800000);
  }, 60000);
  sweep.unref();
  web.addHook("onClose", async () => {
    clearInterval(work);
    clearInterval(sweep);
    await tg.idle();
    db.close();
  });
  web.setErrorHandler(
    (e: Error & { statusCode?: number; code?: string }, _, reply) => {
      const status =
        e instanceof Invalid || e.code === "SQLITE_CONSTRAINT_UNIQUE"
          ? 400
          : e.statusCode || 500;
      reply
        .code(status)
        .send({
          error:
            status === 400
              ? "Проверьте значения полей"
              : "Не удалось выполнить запрос",
        });
    },
  );
  web.addHook("onRequest", async (req, reply) => {
    reply
      .header("X-Content-Type-Options", "nosniff")
      .header("X-Frame-Options", "DENY")
      .header("Referrer-Policy", "no-referrer");
    const path = req.routeOptions.url || "",
      origin = req.headers.origin;
    if (!path.startsWith("/api/") && req.method !== "OPTIONS") return;
    reply.header("Cache-Control", "no-store").header("Vary", "Origin");
    if (origin) {
      if (!cfg.origins.includes(origin))
        return reply.code(403).send({ error: "Origin" });
      reply
        .header("Access-Control-Allow-Origin", origin)
        .header("Access-Control-Allow-Credentials", "true");
    }
    if (req.method === "OPTIONS")
      return reply
        .header("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS")
        .header("Access-Control-Allow-Headers", "Content-Type")
        .code(204)
        .send();
    if (path === "/api/login" || path === "/api/leads") {
      const key = path + req.ip,
        now = Date.now();
      let hit = rates.get(key);
      if (!hit || hit.end <= now) {
        hit = { n: 0, end: now + 600000 };
        rates.set(key, hit);
      }
      if (++hit.n > (path === "/api/login" ? 8 : 30))
        return reply
          .header("Retry-After", Math.ceil((hit.end - now) / 1000))
          .code(429)
          .send({ error: "Слишком много попыток" });
    }
    if (path.startsWith("/api/admin/") && !session(req))
      return reply.code(401).send({ error: "Войдите в систему" });
    if (
      ["POST", "PATCH"].includes(req.method) &&
      !/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")
    )
      return reply.code(415).send({ error: "JSON only" });
  });
  web.options("/api/*", async () => ({}));
  web.post<{ Body: { password: string } }>("/api/login", async (req, reply) => {
    if (
      typeof req.body?.password !== "string" ||
      !equal(req.body.password, cfg.password)
    )
      return reply.code(401).send({ error: "Неверный пароль" });
    const id = randomUUID();
    sessions.set(id, Date.now() + 28800000);
    return reply.header("Set-Cookie", cookie(id, 28800)).send({ ok: true });
  });
  web.post("/api/admin/logout", async (req, reply) => {
    sessions.delete(session(req));
    return reply.header("Set-Cookie", cookie("", 0)).send({ ok: true });
  });
  const catalog = () => ({
    client: client && {
      name: client.name, city: client.city, contacts: client.contacts, photos: client.photos,
    },
    services: store.items("services"),
    masters: store.items("masters"),
  });
  web.get("/api/catalog", async (_, reply) =>
    cfg.live ? catalog() : reply.code(404).send(),
  );
  web.post<{ Body: Record<string, unknown> }>(
    "/api/leads",
    async (req, reply) => {
      if (!cfg.live) return reply.code(403).send({ error: "Запись отключена" });
      const parsed = leadSchema.safeParse(req.body);
      check(parsed.success);
      const result = store.create(parsed.data, !!cfg.token);
      if (!result.duplicate && cfg.token) void tg.flush().catch(() => {});
      return reply.code(result.duplicate ? 200 : 201).send(result);
    },
  );
  web.post<{ Body: Parameters<Telegram["handle"]>[0] }>(
    "/api/telegram/webhook",
    async (req, reply) => {
      const secret = req.headers["x-telegram-bot-api-secret-token"];
      if (
        !cfg.token ||
        typeof secret !== "string" ||
        !equal(secret, cfg.webhookSecret)
      )
        return reply.code(403).send();
      await tg.handle(req.body);
      return { ok: true };
    },
  );
  web.get("/api/admin/catalog", async () => ({
    ...catalog(),
    statuses,
    live: cfg.live,
    notifications: !!cfg.token,
    pending: (
      db.prepare("SELECT count(*) n FROM outbox").get() as { n: number }
    ).n,
  }));
  web.post<{ Params: { kind: Kind }; Body: Record<string, unknown> }>(
    "/api/admin/catalog/:kind",
    async (req) => {
      check(req.body && typeof req.body === "object");
      return store.save(req.params.kind, req.body);
    },
  );
  web.get<{ Querystring: { status?: string; date?: string } }>(
    "/api/admin/leads",
    async (req) => {
      const { status = "", date = "" } = req.query;
      check(!status || statuses.includes(status));
      if (date) validDate(date);
      return db
        .prepare(
          `SELECT * FROM leads WHERE (?='' OR date=?) AND (?='' OR status=?) ORDER BY created DESC`,
        )
        .all(date, date, status, status);
    },
  );
  web.patch<{ Params: { id: string }; Body: { status: string } }>(
    "/api/admin/leads/:id",
    async (req) => {
      const row = store.status(req.params.id, req.body?.status, !!cfg.token);
      if (cfg.token) void tg.flush().catch(() => {});
      return row;
    },
  );
  web.get("/api/admin/clients", async () =>
    db.prepare("SELECT * FROM clients ORDER BY last_visit DESC,name").all(),
  );
  web.get<{ Querystring: { month: string } }>(
    "/api/admin/report",
    async (req) => store.report(req.query.month),
  );
  web.post("/api/admin/weekly", async () => tg.weekly(true));
  web.register(staticFiles, {
    root: resolve("dist"),
    index: "index.html",
    redirect: true,
  });
  web.get("/admin", async (req, reply) => {
    reply.header("Cache-Control", "no-store");
    if (!session(req)) return reply.redirect("/login");
    return reply.sendFile("index.html");
  });
  web.get("/login", async (_, reply) => reply.sendFile("index.html"));
  web.get("/book", async (_, reply) =>
    cfg.live ? reply.sendFile("index.html") : reply.code(404).send(),
  );
  return web;
}
