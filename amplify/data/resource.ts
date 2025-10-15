import { a, defineData, type ClientSchema } from "@aws-amplify/backend";
import { todoCreateHandler } from "../functions/todoCreate/resource";
import { ragQueryHandler } from "../functions/ragQuery/resource";

// 既存のシステムプロンプト
const SYSTEM_PROMPT = `あなたはTodo管理をサポートするAIアシスタントです。

重要なルール:
1. ユーザーがタスクを追加したい場合は、必ずcreateTodoツールを使用してください
2. ユーザーが入力したタスク内容をそのままqueryパラメータに渡してください
3. タスク一覧を確認する場合は、listTodosツールを使用してください`;

// RAG用システムプロンプト
const RAG_SYSTEM_PROMPT = `あなたはナレッジベースを参照して質問に回答するAIアシスタントです。

重要なルール:
1. ユーザーが質問をした場合は、必ずsearchKnowledgeBaseツールを使用してください
2. ナレッジベースから得た情報のみを使用して回答してください
3. 情報源を明示することで、回答の信頼性を高めてください
4. 情報が見つからない場合は、正直に「ナレッジベースに該当する情報がありません」と伝えてください`;

const schema = a
  .schema({
    // 既存のTodoモデル
    Todo: a
      .model({
        title: a.string().required(),
        completed: a.boolean().required().default(false),
        createdAt: a.datetime().required(),
      })
      .authorization((allow) => allow.authenticated()),

    // 既存のCreateTodoクエリ
    CreateTodo: a
      .query()
      .arguments({
        query: a.string(),
      })
      .returns(a.json())
      .handler(a.handler.function(todoCreateHandler))
      .authorization((allow) => allow.authenticated()),

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 🔍 RAG検索用カスタムクエリ
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    RAGQuery: a
      .query()
      .arguments({
        query: a.string().required(),
        sessionId: a.string(),
      })
      .returns(a.json())
      .handler(a.handler.function(ragQueryHandler))
      .authorization((allow) => allow.authenticated()),

    // 既存のTodoアシスタント
    todoAssistant: a
      .conversation({
        aiModel: a.ai.model("Claude 3.5 Haiku"),
        systemPrompt: SYSTEM_PROMPT,
        tools: [
          {
            name: "createTodo",
            description:
              "ユーザーがタスクを追加したいときに使用する。タスクのタイトルをqueryパラメータに渡す。",
            query: a.ref("CreateTodo"),
          },
          a.ai.dataTool({
            name: "listTodos",
            description:
              "すべてのTodoリストを取得する。ユーザーがタスク一覧を確認したいときに使用。",
            model: a.ref("Todo"),
            modelOperation: "list",
          }),
        ],
      })
      .authorization((allow) => allow.owner()),

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 🤖 RAG専用AIConversation
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    ragAssistant: a
      .conversation({
        aiModel: a.ai.model("Claude 3.5 Sonnet"),
        systemPrompt: RAG_SYSTEM_PROMPT,
        tools: [
          {
            name: "searchKnowledgeBase",
            description:
              "Knowledge Baseから関連情報を検索して回答を生成する。ユーザーの質問に対して必ず使用すること。",
            query: a.ref("RAGQuery"),
          },
        ],
      })
      .authorization((allow) => allow.owner()),
  })
  .authorization((allow) => [
    allow.resource(todoCreateHandler).to(["mutate"]),
    allow.resource(ragQueryHandler).to(["query"]),
  ]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: "userPool",
  },
});