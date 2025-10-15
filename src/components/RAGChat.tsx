import { AIConversation } from "@aws-amplify/ui-react-ai";
import { useContext } from "react";
import { AIHooksContext } from "../App";

/**
 * パターンA: シンプルRAGチャット
 */
function RAGChat() {
  const { useAIConversation } = useContext(AIHooksContext);

  const [
    {
      data: { messages },
      isLoading,
    },
    handleSendMessage,
  ] = useAIConversation("ragAssistant");

  return (
    <div className="chat-container">
      <h2>🔍 RAGアシスタント</h2>
      <p className="chat-description">
        Knowledge Baseから情報を検索して回答します
      </p>
      <AIConversation
        messages={messages}
        isLoading={isLoading}
        handleSendMessage={handleSendMessage}
        welcomeMessage={
          <div
            style={{
              color: "#333",
              padding: "1rem",
              background: "#f0f0f0",
              borderRadius: "8px",
            }}
          >
            こんにちは！ナレッジベースを参照して質問にお答えします。
            何でもお聞きください。
          </div>
        }
      />
    </div>
  );
}

export default RAGChat;