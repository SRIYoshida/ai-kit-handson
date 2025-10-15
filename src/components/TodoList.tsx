import { useEffect, useState } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../amplify/data/resource";

const client = generateClient<Schema>({ authMode: "userPool" });

type Todo = Schema["Todo"]["type"];

interface TodoListProps {
  refreshTrigger?: number;
}

export default function TodoList({ refreshTrigger }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("TodoList: observeQuery開始");
    // リアルタイムデータ監視
    const sub = client.models.Todo.observeQuery().subscribe({
      next: ({ items }) => {
        console.log("TodoList: データ取得成功", items);
        // 作成日時の降順でソート
        const sortedTodos = [...items].sort((a, b) => {
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
        setTodos(sortedTodos);
        setLoading(false);
      },
      error: (error) => {
        console.error("Todo取得エラー:", error);
        setLoading(false);
      },
    });

    return () => {
      console.log("TodoList: observeQuery停止");
      sub.unsubscribe();
    };
  }, [refreshTrigger]);

  const toggleComplete = async (todo: Todo) => {
    try {
      console.log("Todo更新:", todo.id, !todo.completed);
      await client.models.Todo.update({
        id: todo.id,
        completed: !todo.completed,
      });
    } catch (error) {
      console.error("Todo更新エラー:", error);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      console.log("Todo削除:", id);
      await client.models.Todo.delete({ id });
    } catch (error) {
      console.error("Todo削除エラー:", error);
    }
  };

  if (loading) {
    return <div className="loading">読み込み中...</div>;
  }

  return (
    <div className="todo-list">
      <h2>📝 Todoリスト ({todos.length}件)</h2>
      {todos.length === 0 ? (
        <p className="empty-message">Todoがありません。追加してみましょう!</p>
      ) : (
        <ul>
          {todos.map((todo) => (
            <li key={todo.id} className={todo.completed ? "completed" : ""}>
              <div className="todo-content">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleComplete(todo)}
                  aria-label={`${todo.title}を完了にする`}
                />
                <span className="todo-title">{todo.title}</span>
                <span className="todo-date">
                  {new Date(todo.createdAt).toLocaleDateString("ja-JP")}
                </span>
              </div>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="delete-btn"
                aria-label={`${todo.title}を削除`}
              >
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
