import express, { Request, Response } from "express";
import { initRedis } from "./redisClient";
import { dailyPromptHandler } from "./routes/dailyPrompt";

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.get("/daily-prompt", dailyPromptHandler);

async function start() {
  try {
    await initRedis();

    app.listen(port, () => {
      console.log(`🚀 Server listening on http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
