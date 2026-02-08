import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import { getTodayNEOS } from "./controllers/nasa.controller.js";

/* ---------- FIX __dirname ---------- */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ---------- LOAD ENV EXPLICITLY ---------- */
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

/* ---------- HARD DEBUG (TEMP) ---------- */
console.log("NASA_API_KEY:", process.env.NASA_API_KEY);

const app = express();

app.use(cors({ origin: "*", methods: ["GET"] }));

app.get("/api/neos", getTodayNEOS);

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
