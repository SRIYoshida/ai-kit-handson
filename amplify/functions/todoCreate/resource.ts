import { defineFunction } from "@aws-amplify/backend";
export const todoCreateHandler = defineFunction({
  name: "todoCreateHandler",
  entry: "./handler.ts",
  timeoutSeconds: 30,
  memoryMB: 512,
});
