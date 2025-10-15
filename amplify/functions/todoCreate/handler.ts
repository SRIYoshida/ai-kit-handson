import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../data/resource";
import type { AppSyncResolverEvent } from "aws-lambda";
import { Amplify } from "aws-amplify";
import { getAmplifyDataClientConfig } from "@aws-amplify/backend/function/runtime";
import { env } from "$amplify/env/todoCreateHandler";
const { resourceConfig, libraryOptions } = await getAmplifyDataClientConfig(env);
Amplify.configure(resourceConfig, libraryOptions);
const client = generateClient<Schema>();
export const handler = async (
  event: AppSyncResolverEvent<{ query: string }>
) => {
  try {
    console.log("受信したイベント:", JSON.stringify(event, null, 2));
    const { data: todo, errors } = await client.models.Todo.create({
      title: event.arguments.query,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    if (errors) {
      console.error("Todo作成エラー:", errors);
      return { success: false, error: JSON.stringify(errors) };
    }
    console.log("Todo作成成功:", todo);
    return { success: true, todo };
  } catch (error) {
    console.error("予期しないエラー:", error);
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
};
