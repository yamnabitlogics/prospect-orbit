export const config = {
  port: Number(process.env.PORT || 4000),
  host: process.env.HOST || "0.0.0.0",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:4200",
  jwtSecret: process.env.JWT_SECRET || "dev-secret",
  openAiKey: process.env.OPENAI_API_KEY || "",
  openAiBaseUrl: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
  openAiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  browserProfileDir: process.env.BROWSER_PROFILE_DIR || "./data/browser-profiles",
  headless: process.env.BROWSER_HEADLESS === "true",
  redisUrl: process.env.REDIS_URL || "",
  sessionTimeoutMs: Number(process.env.SESSION_TIMEOUT_MS || 1000 * 60 * 60 * 12),
};
