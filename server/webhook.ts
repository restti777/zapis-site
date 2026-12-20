import { config } from "./config.js";
import { transport } from "./telegram.js";
const cfg = config(),
  origin = process.env.PUBLIC_ORIGIN;
if (
  !cfg.token ||
  !origin?.startsWith("https://") ||
  !cfg.origins.includes(origin)
)
  throw Error("Check PUBLIC_ORIGIN and Telegram settings");
await transport(cfg.token)("setWebhook", {
  url: origin + "/api/telegram/webhook",
  secret_token: cfg.webhookSecret,
  allowed_updates: ["message", "callback_query"],
});
console.log("Webhook зарегистрирован");
