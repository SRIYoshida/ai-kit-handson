import { AIConversation } from "@aws-amplify/ui-react-ai";
import { useContext } from "react";
import { AIHooksContext } from "../App";

function TodoAssistant() {
  // App.tsxから提供されるフックを使用
  const { useAIConversation } = useContext(AIHooksContext);

  const [
    {
      data: { messages },
      isLoading,
    },
    handleSendMessage,
  ] = useAIConversation("todoAssistant"); // resource.tsで定義したconversationの名前

  return (
    <div className="chat-container">
      <h2>Todoアシスタント</h2>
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
            こんにちは！タスク管理のお手伝いをします。「買い物に行く」というタスクを追加して、といった感じで話しかけてください。
          </div>
        }
      />
    </div>
  );
}

export default TodoAssistant;
