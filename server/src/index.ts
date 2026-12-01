import { createApp } from "./app.js";
import { config } from "./config/env.js";
import { store } from "./services/store.js";

const app = createApp();

app.listen(config.port, () => {
  console.log(
    `[JEEVSARTHI API] Server running on http://localhost:${config.port} (${config.nodeEnv})`,
  );
  console.log(
    `[DEMO DATA SEEDED] ${store.users.size} demo users | ${store.districts.length} MP districts | ${store.cases.length} cases | ${store.samples.length} lab samples`,
  );
});
