export type Prompt = {
  id: string;
  text: string;
  tags?: string[];
};

export const PROMPTS: Prompt[] = [
  {
    id: "recreation-001",
    text: "Spend 10 minutes today doing something purely for fun.",
    tags: ["recreation", "short"],
  },
  {
    id: "social-001",
    text: "Send a quick message to someone you haven’t talked to in a while.",
    tags: ["social"],
  },
  {
    id: "mindfulness-001",
    text: "Take 3 slow breaths and notice 3 things you can see.",
    tags: ["mindfulness"],
  },
  {
    id: "productivity-001",
    text: "Choose one task you've been avoiding and work on it for 5 minutes.",
    tags: ["productivity"],
  },
  {
    id: "gratitude-001",
    text: "Write down one thing you’re grateful for today.",
    tags: ["gratitude"],
  },
  // add more over time…
];

export function getPromptById(id: string): Prompt | undefined {
  return PROMPTS.find((p) => p.id === id);
}
