
export const aiConfig = {
  openRouterKey: "",
  models: [
  "google/gemini-2.0-flash-exp:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen-2.5-72b-instruct:free",
  "openrouter/auto"],

  timeout: 15000,
  apiUrl: "https://openrouter.ai/api/v1/chat/completions",
  siteUrl: "http://localhost:5173",
  siteName: "Glide AI Assistant"
};