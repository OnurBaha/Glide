
export const aiConfig = {
  huggingFaceToken: "",
  models: [
    "google/gemma-4-31b-it:free",
    "google/gemma-4-26b-a4b-it:free",
    "openrouter/free",
    "meta-llama/llama-3.3-70b-instruct:free",
  ],
  timeout: 15000,
  apiUrl: "https://openrouter.ai/api/v1/chat/completions",
  siteUrl: "http://localhost:5173",
  siteName: "Glide AI Assistant"
};