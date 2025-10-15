import {
  BedrockAgentRuntimeClient,
  RetrieveAndGenerateCommand,
} from "@aws-sdk/client-bedrock-agent-runtime";
import type { AppSyncResolverEvent } from "aws-lambda";

const client = new BedrockAgentRuntimeClient({ region: "ap-northeast-1" });

// 環境変数のバリデーション
const KNOWLEDGE_BASE_ID = process.env.KNOWLEDGE_BASE_ID;
if (!KNOWLEDGE_BASE_ID) {
  throw new Error("KNOWLEDGE_BASE_ID environment variable is not set");
}

interface RAGQueryInput {
  query: string;
  sessionId?: string;
}

interface RAGQueryResult {
  answer: string;
  sessionId?: string;
}

/**
 * パターンA: シンプルRAG実装
 * - Knowledge Base検索のみ
 * - Guardrailなし
 * - 改善されたエラーハンドリング
 */
export const handler = async (
  event: AppSyncResolverEvent<RAGQueryInput>
): Promise<RAGQueryResult> => {
  try {
    console.log("受信したイベント:", JSON.stringify(event, null, 2));

    const { query, sessionId } = event.arguments;

    // sessionIdの正規化（空文字列をundefinedに変換）
    const normalizedSessionId =
      sessionId && sessionId.trim() !== "" ? sessionId : undefined;

    // retrieveAndGenerate APIを呼び出し
    const command = new RetrieveAndGenerateCommand({
      input: {
        text: query,
      },
      retrieveAndGenerateConfiguration: {
        type: "KNOWLEDGE_BASE",
        knowledgeBaseConfiguration: {
          knowledgeBaseId: KNOWLEDGE_BASE_ID,
          modelArn:
            "arn:aws:bedrock:ap-northeast-1::foundation-model/anthropic.claude-3-5-sonnet-20240620-v1:0",
        },
      },
      sessionId: normalizedSessionId,
    });

    const response = await client.send(command);

    console.log("Bedrock レスポンス:", JSON.stringify(response, null, 2));

    // レスポンスのバリデーション
    if (!response.output?.text) {
      console.error("Bedrockからの応答にテキストが含まれていません");
      return {
        answer: "申し訳ございません。回答を生成できませんでした。",
        sessionId: response.sessionId,
      };
    }

    // AI Conversationツールの戻り値として返却
    return {
      answer: response.output.text,
      sessionId: response.sessionId,
    };
  } catch (error) {
    console.error("RAG検索エラー:", error);

    // エラー時も統一された形式で返却
    return {
      answer: `エラーが発生しました: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
};