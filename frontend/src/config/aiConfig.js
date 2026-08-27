
export const aiConfig = {
  openRouterKey: "",
  models: [
    "nvidia/nemotron-nano-9b-v2:free", // Extremely fast
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", // Fast reasoning model (shows thought process)
    "poolside/laguna-xs-2.1:free", // Very fast
    "cohere/north-mini-code:free",
    "google/gemma-4-26b-a4b-it:free",
    "openrouter/free"
  ],

  timeout: 15000,
  apiUrl: "https://openrouter.ai/api/v1/chat/completions",
  siteUrl: "http://localhost:5173",
  siteName: "Glide AI Assistant"
};