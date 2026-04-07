import { existsSync } from "node:fs";
import path from "node:path";

import dotenv from "dotenv";

const envLocalPath = path.join(process.cwd(), ".env.local");
const envPath = path.join(process.cwd(), ".env");

if (existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath, override: true });
} else if (existsSync(envPath)) {
  dotenv.config({ path: envPath, override: true });
}
