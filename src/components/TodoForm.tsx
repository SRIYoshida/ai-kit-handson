import { useState } from "react";
import type { FormEvent } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../amplify/data/resource";

const client = generateClient<Schema>({ authMode: "userPool" });

export default function TodoForm() {
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Todoの内容を入力してください");
      return;
    }

    setLoading(true);
    setError("");

    try {
      console.log("Todo作成開始:", title.trim());
      const result = await client.models.Todo.create({
        title: title.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
      });
      console.log("Todo作成成功:", result);
      setTitle("");
    } catch (err) {
      console.error("Todo作成エラー:", err);
      setError(`Todoの作成に失敗しました: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="todo-form">
      <h3>➕ 新しいTodoを追加</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例: 会議資料を準備する"
            disabled={loading}
            className="todo-input"
          />
          <button
            type="submit"
            disabled={loading || !title.trim()}
            className="add-btn"
          >
            {loading ? "追加中..." : "追加"}
          </button>
        </div>
        {error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
}
