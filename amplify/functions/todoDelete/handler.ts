import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../data/resource";
import type { AppSyncResolverEvent } from "aws-lambda";
import { Amplify } from "aws-amplify";
import { getAmplifyDataClientConfig } from "@aws-amplify/backend/function/runtime";
import { env } from "$amplify/env/todoDeleteHandler";

const { resourceConfig, libraryOptions } = await getAmplifyDataClientConfig(env);
Amplify.configure(resourceConfig, libraryOptions);
const client = generateClient<Schema>();

export const handler = async (
  event: AppSyncResolverEvent<{ todoId: string }>
) => {
  console.log("🚀 ========== Todo削除ハンドラー開始 ==========");
  console.log("⏰ タイムスタンプ:", new Date().toISOString());
  
  try {
    console.log("📨 受信したイベント:", JSON.stringify(event, null, 2));
    
    const { todoId } = event.arguments;

    if (!todoId) {
      console.error("❌ エラー: todoIdが指定されていません");
      throw new Error("todoIdパラメータが必要です");
    }

    console.log("🔍 削除対象のTodoID:", todoId);
    console.log("📡 削除リクエスト送信中...");

    // Todoを削除
    const result = await client.models.Todo.delete({ id: todoId });
    
    console.log("📥 削除APIのレスポンス:", JSON.stringify(result, null, 2));
    
    const { data: deletedTodo, errors } = result;

    if (errors) {
      console.error("❌ Todo削除エラー:", JSON.stringify(errors, null, 2));
      return { success: false, error: JSON.stringify(errors) };
    }

    if (!deletedTodo) {
      console.error("❌ 削除結果がnull/undefined です");
      console.error("   レスポンス全体:", JSON.stringify(result, null, 2));
      return { success: false, error: "削除対象のTodoが見つかりませんでした" };
    }

    console.log("✅ Todo削除成功!");
    console.log("   削除されたTodo:", JSON.stringify(deletedTodo, null, 2));
    console.log("   タイトル:", deletedTodo.title);
    console.log("   ID:", deletedTodo.id);
    
    const response = { 
      success: true, 
      message: `「${deletedTodo.title}」を削除しました`, 
      deletedTodo 
    };
    console.log("📤 返却するレスポンス:", JSON.stringify(response, null, 2));
    
    return response;
  } catch (error) {
    console.error("💥 ========== 予期しないエラーが発生 ==========");
    console.error("❌ エラー詳細:", error);
    console.error("❌ エラー型:", typeof error);
    console.error("❌ エラーメッセージ:", error instanceof Error ? error.message : String(error));
    console.error("❌ スタックトレース:", error instanceof Error ? error.stack : "N/A");
    
    const errorResponse = { 
      success: false, 
      error: error instanceof Error ? error.message : String(error) 
    };
    console.error("📤 エラーレスポンス:", JSON.stringify(errorResponse, null, 2));
    
    return errorResponse;
  } finally {
    console.log("🏁 ========== Todo削除ハンドラー終了 ==========");
  }
};
