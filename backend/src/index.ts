import "dotenv/config";
import express from "express";
import cors from "cors";
import { requireApiKey } from "./middleware/auth.js";
import { briefRouter } from "./routes/brief.js";

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({ origin: process.env.FRONTEND_URL ?? "http://localhost:3000" }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/brief", requireApiKey, briefRouter);

app.listen(PORT, () => {
  console.log(`SEO Brief API listening on port ${PORT}`);
});
