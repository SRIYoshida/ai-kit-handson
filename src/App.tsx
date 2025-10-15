import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/api";
import { createAIHooks } from "@aws-amplify/ui-react-ai";
import { createContext, useState } from "react";
import type { Schema } from "../amplify/data/resource";
import outputs from "../amplify_outputs.json";
import TodoList from "./components/TodoList";
import TodoForm from "./components/TodoForm";
import AIChat from "./components/AIChat";
import RAGChat from "./components/RAGChat";
import "./App.css";

Amplify.configure(outputs);
const client = generateClient<Schema>({ authMode: "userPool" });
const { useAIConversation, useAIGeneration } = createAIHooks(client);

export const AIHooksContext = createContext({
  useAIConversation,
  useAIGeneration,
});

function App() {
  const [activeTab, setActiveTab] = useState<"todo" | "rag">("todo");

  return (
    <Authenticator
      loginMechanisms={["email"]}
      signUpAttributes={["email"]}
      formFields={{
        signUp: {
          email: {
            order: 1,
            placeholder: "メールアドレスを入力",
            label: "メールアドレス",
          },
          password: {
            order: 2,
            placeholder: "パスワードを入力（8文字以上）",
            label: "パスワード",
          },
          confirm_password: {
            order: 3,
            placeholder: "パスワードを再入力",
            label: "パスワード(確認)",
          },
        },
      }}
    >
      {({ signOut, user }) => (
        <AIHooksContext.Provider value={{ useAIConversation, useAIGeneration }}>
          <div className="app-container">
            <header className="app-header">
              <h1>📝 AI アプリケーション</h1>
              <div className="tab-buttons">
                <button
                  onClick={() => setActiveTab("todo")}
                  className={`tab-btn ${activeTab === "todo" ? "active" : ""}`}
                >
                  📋 TODO管理
                </button>
                <button
                  onClick={() => setActiveTab("rag")}
                  className={`tab-btn ${activeTab === "rag" ? "active" : ""}`}
                >
                  🔍 RAG検索
                </button>
              </div>
              <div className="user-info">
                <span>👤 {user?.signInDetails?.loginId}</span>
                <button onClick={signOut} className="signout-btn">
                  ログアウト
                </button>
              </div>
            </header>

            <main className="app-main">
              {activeTab === "todo" ? (
                <>
                  <section className="todo-section">
                    <TodoForm />
                    <TodoList />
                  </section>
                  <section className="ai-section">
                    <AIChat />
                  </section>
                </>
              ) : (
                <section className="rag-section">
                  <RAGChat />
                </section>
              )}
            </main>
          </div>
        </AIHooksContext.Provider>
      )}
    </Authenticator>
  );
}

export default App;
