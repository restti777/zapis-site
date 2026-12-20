import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const statuses = ["новая", "подтверждена", "отменена", "выполнена"];
export class Invalid extends Error {}
export function check(ok: unknown): asserts ok {
  if (!ok) throw new Invalid();
}
export function text(v: unknown, max = 80) {
  check(
    typeof v === "string" &&
      v.trim().length &&
      v.length <= max &&
      !/[\p{Cc}\p{Cf}]/u.test(v),
  );
  return v.trim().replace(/\s+/gu, " ");
}
export function phone(v: unknown) {
  const raw = text(v, 32);
  check(/^\+?[\d ()-]+$/.test(raw));
  const digits = raw.replace(/\D/g, "");
  check(/^(?:7|8)?[1-9]\d{9}$/.test(digits));
  return "+7" + digits.slice(-10);
}
export function validDate(v: unknown): asserts v is string {
  check(
    typeof v === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(v) &&
      Number.isFinite(Date.parse(v)) &&
      new Date(v).toISOString().slice(0, 10) === v,
  );
}
export function localDay(timestamp = Date.now()) {
  return new Date(timestamp + 3 * 3600000).toISOString().slice(0, 10);
}
export type Lead = {
  id: string;
  name: string;
  phone: string;
  service: string;
  master: string;
  date: string;
  time: string;
  status: string;
  source: string;
  page: string;
  created: number;
  updated: number;
  message: number | null;
};
export type Item = {
  id: number;
  name: string;
  price?: number;
  minutes?: number;
};
export type Kind = "services" | "masters";
export class Store {
  db: Database.Database;
  constructor(file: string) {
    if (file !== ":memory:")
      mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    this.db = new Database(file);
    this.db.pragma("journal_mode=WAL");
    this.db.pragma("foreign_keys=ON");
    this.db.exec(`
 CREATE TABLE IF NOT EXISTS services(id INTEGER PRIMARY KEY,name TEXT UNIQUE NOT NULL,price INTEGER NOT NULL,minutes INTEGER NOT NULL,active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS masters(id INTEGER PRIMARY KEY,name TEXT UNIQUE NOT NULL,active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE IF NOT EXISTS clients(phone TEXT PRIMARY KEY,name TEXT NOT NULL,visits INTEGER NOT NULL DEFAULT 0,last_visit TEXT);
 CREATE TABLE IF NOT EXISTS leads(id TEXT PRIMARY KEY,service TEXT NOT NULL,master TEXT NOT NULL,date TEXT NOT NULL,time TEXT NOT NULL,name TEXT NOT NULL,phone TEXT NOT NULL REFERENCES clients(phone),source TEXT NOT NULL,page TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'новая',created INTEGER NOT NULL,updated INTEGER NOT NULL,message INTEGER);
 CREATE INDEX IF NOT EXISTS lookup ON leads(phone,created);
 CREATE INDEX IF NOT EXISTS appointments ON leads(date,status);
 CREATE TABLE IF NOT EXISTS outbox(id TEXT PRIMARY KEY REFERENCES leads(id),version INTEGER NOT NULL DEFAULT 1,attempts INTEGER NOT NULL DEFAULT 0,due INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS weekly_reports(period_end INTEGER PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS updates(id INTEGER PRIMARY KEY,created INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS conversations(chat TEXT PRIMARY KEY,state TEXT NOT NULL,expires INTEGER NOT NULL);
 `);
  }
  items(kind: Kind) {
    check(kind === "masters" || kind === "services");
    return this.db
      .prepare(`SELECT * FROM ${kind} WHERE active=1 ORDER BY id`)
      .all() as Item[];
  }
  save(kind: Kind, v: Record<string, unknown>) {
    check(kind === "masters" || kind === "services");
    const name = text(v.name, 64);
    const price = Number(v.price),
      minutes = Number(v.minutes);
    const service = kind === "services";
    if (service)
      check(
        Number.isInteger(price) &&
          price >= 0 &&
          price < 10000000 &&
          Number.isInteger(minutes) &&
          minutes > 0 &&
          minutes <= 1440,
      );
    const values = service ? [name, price, minutes] : [name];
    if (v.id !== undefined) {
      check(Number.isSafeInteger(v.id));
      check(
        this.db
          .prepare(
            `UPDATE ${kind} SET name=?${service ? ",price=?,minutes=?" : ""},active=? WHERE id=?`,
          )
          .run(...values, v.active === false ? 0 : 1, v.id).changes,
      );
    } else
      this.db
        .prepare(
          `INSERT INTO ${kind}(name${service ? ",price,minutes" : ""}) VALUES(${values.map(() => "?")})`,
        )
        .run(...values);
    return this.items(kind);
  }
  lead(id: string) {
    return this.db.prepare("SELECT * FROM leads WHERE id=?").get(id) as
      | Lead
      | undefined;
  }
  enqueue(id: string) {
    this.db
      .prepare(
        `INSERT INTO outbox(id) VALUES(?) ON CONFLICT(id) DO UPDATE SET version=version+1,due=0,attempts=0`,
      )
      .run(id);
  }
  create(input: Record<string, unknown>, notify: boolean, now = Date.now()) {
    check(input && (!("website" in input) || input.website === ""));
    const name = text(input.name, 80),
      tel = phone(input.phone),
      date = input.date,
      time = text(input.time, 5),
      service = text(input.service, 64),
      master = text(input.master, 64),
      source = text(input.source, 16),
      page = text(input.page, 180);
    validDate(date);
    check(
      /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) &&
        ["site", "demo", "telegram"].includes(source) &&
        /^\/(?!\/)[\w./-]*$/.test(page),
    );
    return this.db
      .transaction(() => {
        const previous = this.db
          .prepare(
            "SELECT id FROM leads WHERE phone=? AND service=? AND date=? AND time=? AND created>? ORDER BY created DESC LIMIT 1",
          )
          .get(tel, service, date, time, now - 600000) as
          | { id: string }
          | undefined;
        if (previous) return { id: previous.id, duplicate: true };
        check(
          Date.parse(`${date}T${time}:00+03:00`) > now &&
            date <= localDay(now + 366 * 86400000),
        );
        check(
          this.items("services").some((i) => i.name === service) &&
            this.items("masters").some((i) => i.name === master),
        );
        const id = randomUUID();
        this.db
          .prepare(
            "INSERT INTO clients(phone,name) VALUES(?,?) ON CONFLICT(phone) DO UPDATE SET name=excluded.name",
          )
          .run(tel, name);
        this.db
          .prepare(
            "INSERT INTO leads(id,service,master,date,time,name,phone,source,page,created,updated) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
          )
          .run(
            id,
            service,
            master,
            date,
            time,
            name,
            tel,
            source,
            page,
            now,
            now,
          );
        if (notify) this.enqueue(id);
        return { id, duplicate: false };
      })
      .immediate();
  }
  status(id: string, status: string, notify: boolean, ownerButton = false) {
    check(statuses.includes(status));
    return this.db
      .transaction(() => {
        const row = this.lead(id);
        check(row);
        if (row.status === status || (ownerButton && row.status !== "новая"))
          return row;
        this.db
          .prepare("UPDATE leads SET status=?,updated=? WHERE id=?")
          .run(status, Date.now(), id);
        this.db
          .prepare(
            `UPDATE clients SET (visits,last_visit)=(SELECT count(*),max(date) FROM leads WHERE phone=? AND status='выполнена') WHERE phone=?`,
          )
          .run(row.phone, row.phone);
        if (notify) this.enqueue(id);
        return this.lead(id)!;
      })
      .immediate();
  }
  report(month: string) {
    check(/^\d{4}-(0[1-9]|1[0-2])$/.test(month));
    const counts: Record<string, number> = Object.fromEntries(
      statuses.map((s) => [s, 0]),
    );
    for (const r of this.db
      .prepare(
        `SELECT status,count(*) AS n FROM leads WHERE strftime('%Y-%m',created/1000,'unixepoch','+3 hours')=? GROUP BY status`,
      )
      .all(month) as { status: string; n: number }[])
      counts[r.status] = r.n;
    const visits = this.db
      .prepare(
        `WITH ranked AS (SELECT phone,date,row_number() OVER(PARTITION BY phone ORDER BY date,time,id) AS pos FROM leads WHERE status='выполнена') SELECT count(*) visits,count(DISTINCT CASE WHEN pos=1 THEN phone END) newClients,count(DISTINCT CASE WHEN pos>1 THEN phone END) repeatClients FROM ranked WHERE substr(date,1,7)=?`,
      )
      .get(month) as Record<string, number>;
    return { month, counts, ...visits };
  }
}
