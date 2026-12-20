import { readFileSync } from "node:fs";
import { z } from "zod";
import { createHmac, timingSafeEqual } from "node:crypto";
import { resolve, sep } from "node:path";
export const equal = (a: string, b: string) => {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
const name = z.string().trim().min(1).max(64);
const profile = z.strictObject({
  name, city: name, contacts: z.string().max(300),
  photos: z.array(z.string().regex(/^\/[\w/-]+\.(webp|png|jpe?g)$/i)),
  ownerEnv: z.string().regex(/^[A-Z][A-Z0-9_]*$/),
  masters: z.array(z.strictObject({ name })).nonempty(),
  services: z.array(z.strictObject({
    name, price: z.int().min(0).max(9999999), minutes: z.int().min(1).max(1440),
  })).nonempty(),
});
function clientConfig(path: string) {
  try {
    return profile.parse(JSON.parse(readFileSync(path, "utf8")));
  } catch {
    throw Error("Check CLIENT_CONFIG");
  }
}
export function config(env: NodeJS.ProcessEnv = process.env) {
  const client = env.CLIENT_CONFIG ? clientConfig(env.CLIENT_CONFIG) : undefined;
  const password = env.ADMIN_PASSWORD,
    key = env.SESSION_SECRET,
    token = env.TELEGRAM_BOT_TOKEN,
    owner = env[client?.ownerEnv ?? "TELEGRAM_OWNER_CHAT_ID"];
  if (!password || password.length < 12 || !key || key.length < 32)
    throw Error("Set ADMIN_PASSWORD (12+) and SESSION_SECRET (32+)");
  const live = env.LIVE_BOOKING === "true",
    secure = env.NODE_ENV === "production";
  const origins = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  if (
    !origins.length ||
    origins.some(
      (o) =>
        new URL(o).origin !== o ||
        !(secure ? /^https:\/\// : /^https?:\/\//).test(o),
    )
  )
    throw Error("Check ALLOWED_ORIGINS");
  if (!!token !== !!owner || (owner && !/^[1-9]\d+$/.test(owner)))
    throw Error("Configure both bot and private owner chat");
  const webhookSecret =
    env.TELEGRAM_WEBHOOK_SECRET ||
    (token
      ? createHmac("sha256", token).update("re-studio-webhook").digest("hex")
      : "");
  if (webhookSecret && !/^[\w-]{1,256}$/.test(webhookSecret))
    throw Error("Invalid webhook secret");
  const file = env.DATABASE_PATH || "data/studio.sqlite";
  if (
    resolve(file)
      .toLowerCase()
      .startsWith(resolve("dist").toLowerCase() + sep)
  )
    throw Error("Database must be outside dist");
  return {
    client,
    password,
    key,
    token,
    owner,
    live,
    secure,
    origins,
    webhookSecret,
    file,
    host: env.HOST || "127.0.0.1",
    port: Number(env.PORT || 3000),
    proxy: env.TRUSTED_PROXY || (false as const),
  };
}
export type Settings = ReturnType<typeof config>;
