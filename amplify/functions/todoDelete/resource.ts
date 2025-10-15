import { defineFunction } from "@aws-amplify/backend";

export const todoDeleteHandler = defineFunction({
  name: "todoDeleteHandler",
  entry: "./handler.ts",
});
