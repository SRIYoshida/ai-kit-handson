import { defineFunction } from "@aws-amplify/backend";

export const ragQueryHandler = defineFunction({
  name: "ragQueryHandler",
  entry: "./handler.ts",
  timeoutSeconds: 60,
  memoryMB: 512,
  environment: {
    // ⚠️ 以下の値を実際のリソースIDに置き換えてください
    KNOWLEDGE_BASE_ID: "JPREF6DQZQ",
    GUARDRAIL_ID: "your-guardrail-id",
    GUARDRAIL_VERSION: "DRAFT",
  },
});