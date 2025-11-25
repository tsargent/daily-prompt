import { Request, Response } from "express";
import { redisClient } from "../redisClient";
import { PROMPTS, getPromptById, Prompt } from "../prompts";

const DAILY_TTL_SECONDS = 60 * 60 * 24; // 1 day
const SEEN_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function pickRandomPrompt(excludeIds: Set<string>): Prompt {
  const candidates = PROMPTS.filter((p) => !excludeIds.has(p.id));
  const pool = candidates.length > 0 ? candidates : PROMPTS;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

export async function dailyPromptHandler(req: Request, res: Response) {
  const userId = req.query.userId as string | undefined;

  if (!userId) {
    return res.status(400).json({ error: "userId is required" });
  }

  const dailyKey = `daily-prompt:user:${userId}`;
  const seenKey = `seen-prompts:user:${userId}`;

  try {
    // 1. If user already has today's prompt, return it.
    const existingPromptId = await redisClient.get(dailyKey);
    if (existingPromptId) {
      const prompt = getPromptById(existingPromptId);
      if (prompt) {
        return res.json({ prompt, reused: true });
      }
      // If somehow missing in library, fall through to pick a new one.
    }

    // 2. Get seen prompts to avoid repeats.
    const seenIdsArr = await redisClient.sMembers(seenKey);
    const seenIds = new Set(seenIdsArr);

    // 3. Pick a new prompt.
    const chosenPrompt = pickRandomPrompt(seenIds);

    // 4. Store today's prompt with TTL.
    await redisClient.set(dailyKey, chosenPrompt.id, {
      EX: DAILY_TTL_SECONDS,
    });

    // 5. Track as seen, with a long TTL (30 days).
    await redisClient.sAdd(seenKey, chosenPrompt.id);
    await redisClient.expire(seenKey, SEEN_TTL_SECONDS);

    return res.json({ prompt: chosenPrompt, reused: false });
  } catch (err) {
    console.error("Error in /daily-prompt:", err);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
