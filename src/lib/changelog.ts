import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface PushPayload {
  ref: string;
  commits: Array<{
    id: string;
    message: string;
    author: { name: string };
    added: string[];
    modified: string[];
    removed: string[];
  }>;
  repository: { name: string; full_name: string };
  compare: string;
}

export async function generateChangelog(payload: PushPayload): Promise<{
  title: string;
  body: string;
  version: string | null;
}> {
  const branch = payload.ref.replace("refs/heads/", "");
  const commitSummary = payload.commits
    .map(
      (c) =>
        `- ${c.message.split("\n")[0]} (${c.author.name})\n  Files: ${[
          ...c.added.map((f) => `+${f}`),
          ...c.modified.map((f) => `~${f}`),
          ...c.removed.map((f) => `-${f}`),
        ]
          .slice(0, 8)
          .join(", ")}`
    )
    .join("\n");

  const versionMatch = branch.match(/v?(\d+\.\d+\.\d+)/);
  const version = versionMatch ? versionMatch[1] : null;

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are a changelog writer. Based on these git commits pushed to the "${branch}" branch of "${payload.repository.full_name}", write a clean, user-friendly changelog entry.

Commits:
${commitSummary}

Write a changelog in this exact JSON format (no markdown, pure JSON):
{
  "title": "Short descriptive title (max 60 chars)",
  "body": "Markdown-formatted changelog body with ## sections like 'New Features', 'Bug Fixes', 'Improvements'. Be specific but concise. Max 400 words."
}`,
      },
    ],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";

  try {
    const parsed = JSON.parse(text.trim());
    return { title: parsed.title, body: parsed.body, version };
  } catch {
    return {
      title: `Update on ${branch} — ${payload.commits.length} commit(s)`,
      body: `## Changes\n\n${payload.commits.map((c) => `- ${c.message.split("\n")[0]}`).join("\n")}`,
      version,
    };
  }
}
