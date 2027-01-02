import type { E2EConfig } from "e2e";
import { web } from "@e2e-dev/web";
export default {
  assertionTimeout: 15_000,
  targets: [
    {
      name: "phone",
      engine: web({ viewport: { width: 390, height: 844 }, colorScheme: "dark" }),
      app: { url: "http://localhost:4173" },
    },
  ],
} satisfies E2EConfig;
