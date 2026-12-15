import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
export default defineConfig([...nextVitals, globalIgnores([".next/**","out/**","build/**","next-env.d.ts","src/**","vite.config.ts","vitest.config.ts","eslint.config.mjs"])]);
