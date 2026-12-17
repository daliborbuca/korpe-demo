import "server-only";

export function getAnthropicModel(): string {
  const model = process.env.ANTHROPIC_MODEL?.trim();
  if (!model) {
    throw new Error("Missing ANTHROPIC_MODEL");
  }
  return model;
}

export function getAnthropicApiKey(): string {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY");
  }
  return apiKey;
}
