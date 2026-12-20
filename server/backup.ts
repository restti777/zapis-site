import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
process.umask(0o077);
const db = new Database(process.env.DATABASE_PATH || "data/studio.sqlite", {
  readonly: true,
  fileMustExist: true,
});
mkdirSync("backups", { recursive: true, mode: 0o700 });
const path = `backups/studio-${Date.now()}.sqlite`;
try {
  await db.backup(path);
  console.log(path);
} finally {
  db.close();
}
