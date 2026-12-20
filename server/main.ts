import { app } from "./app.js";
import { config } from "./config.js";
process.umask(0o077);
const settings = config();
const server = app(settings);
await server.listen({ host: settings.host, port: settings.port });
console.log("Re Studio: сервер запущен");
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => {
    void server.close();
  });
