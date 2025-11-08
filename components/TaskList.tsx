"use client";

import clsx from "clsx";
import { useState } from "react";

type Task = {
  id: string;
  title: string;
  description?: string;
  is_complete: boolean;
  created_at: string;
};

export function TaskList({
  tasks,
  onDelete,
  onToggleComplete,
  onUpdate,
  actionLoading = false,
}: {
  tasks: Task[];
  onDelete: (id: string) => Promise<void>;
  onToggleComplete: (id: string, current: boolean) => Promise<void>;
  onUpdate: (id: string, title: string, description?: string) => Promise<void>;
  actionLoading?: boolean;
}) {
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
  };

  const handleUpdate = async () => {
    if (!editingTask) return;
    setLoading(true);
    setMsg(null);
    setIsError(false);
    try {
      await onUpdate(editingTask.id, editTitle, editDescription);
      setMsg("Task updated successfully!");
      setIsError(false);
      setEditingTask(null);
    } catch (err: any) {
      setMsg(err.message || "Error updating task");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  if (!tasks?.length) {
    return <div className="text-sm text-slate-500">No tasks yet. Add one!</div>;
  }

  return (
    <div>
      {msg && (
        <div
          className={clsx(
            "p-3 rounded-md text-sm mb-3",
            isError
              ? "bg-red-100 text-red-700 border border-red-200"
              : "bg-green-100 text-green-700 border border-green-200"
          )}
        >
          {msg}
        </div>
      )}

      <ul className="space-y-3">
        {tasks.map((t) => (
          <li
            key={t.id}
            className="flex items-start gap-3 p-4 rounded-lg border hover:shadow-md transition cursor-pointer bg-white"
          >
            <input
              type="checkbox"
              checked={t.is_complete}
              onChange={() => onToggleComplete(t.id, t.is_complete)}
              disabled={actionLoading}
              className="mt-1"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4
                  className={clsx("font-medium text-base", {
                    "line-through text-slate-400": t.is_complete,
                    "text-slate-900": !t.is_complete,
                  })}
                >
                  {t.title}
                </h4>
                <div className="text-xs text-slate-400">
                  {t.created_at
                    ? new Date(t.created_at).toLocaleString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "No date"}
                </div>
              </div>
              {t.description && (
                <p className="text-sm text-slate-500 mt-1">{t.description}</p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => openEditModal(t)}
                className="text-blue-600 text-sm px-2 py-1 hover:bg-blue-50 rounded transition"
              >
                Edit
              </button>

              <button
                onClick={() => onDelete(t.id)}
                disabled={actionLoading}
                className="text-red-500 text-sm px-2 py-1 hover:bg-red-50 rounded transition"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {/* Edit Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Update Task</h3>

            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Title"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 mb-3"
            />

            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Description (optional)"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 mb-4"
              rows={3}
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingTask(null)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-sky-500 text-white rounded-lg shadow hover:brightness-105 flex items-center gap-2 transition"
              >
                {loading && (
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    ></path>
                  </svg>
                )}
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
