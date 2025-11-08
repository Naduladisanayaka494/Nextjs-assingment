"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useRouter } from "next/navigation";
import { TaskForm } from "../../components/TaskForm";
import { TaskList } from "../../components/TaskList";

type Task = {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  is_complete: boolean;
  created_at: string;
};

export default function TasksPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  // Auto fade alerts
  useEffect(() => {
    if (msg) {
      const timer = setTimeout(() => setMsg(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [msg]);

  useEffect(() => {
    const getUserAndTasks = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setUser(user);
      await fetchTasks();
      setLoading(false);
    };
    getUserAndTasks();

    // Realtime subscription
    const subscription = supabase
      .channel("public:tasks")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tasks" },
        () => fetchTasks()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  async function fetchTasks() {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error(error);
      setMsg(error.message);
      setIsError(true);
      return;
    }
    setTasks(data as Task[]);
  }

  async function handleAddTask(values: {
    title: string;
    description?: string;
  }) {
    setActionLoading(true);
    setMsg(null);
    setIsError(false);
    try {
      const { error } = await supabase
        .from("tasks")
        .insert([{ ...values, user_id: user.id }]);
      if (error) {
        setMsg(error.message);
        setIsError(true);
      } else {
        setMsg("Task added successfully!");
        setIsError(false);
      }
      await fetchTasks();
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDeleteTask(id: string) {
    setActionLoading(true);
    setMsg(null);
    setIsError(false);
    try {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) {
        setMsg(error.message);
        setIsError(true);
      } else {
        setMsg("Task deleted successfully!");
        setIsError(false);
      }
      await fetchTasks();
    } finally {
      setActionLoading(false);
    }
  }

  async function handleToggleComplete(id: string, current: boolean) {
    setActionLoading(true);
    setMsg(null);
    setIsError(false);
    try {
      const { error } = await supabase
        .from("tasks")
        .update({ is_complete: !current })
        .eq("id", id);
      if (error) {
        setMsg(error.message);
        setIsError(true);
      } else {
        setMsg("Task updated successfully!");
        setIsError(false);
      }
      await fetchTasks();
    } finally {
      setActionLoading(false);
    }
  }

  // ✅ NEW: Handle update task
  async function handleUpdateTask(
    id: string,
    title: string,
    description?: string
  ) {
    setActionLoading(true);
    setMsg(null);
    setIsError(false);
    try {
      const { error } = await supabase
        .from("tasks")
        .update({ title, description })
        .eq("id", id);
      if (error) {
        setMsg(error.message);
        setIsError(true);
      } else {
        setMsg("Task updated successfully!");
        setIsError(false);
      }
      await fetchTasks();
    } finally {
      setActionLoading(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <svg
          className="animate-spin h-12 w-12 text-indigo-600"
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
        <p className="mt-2 text-gray-500">Loading your tasks...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 md:px-10 py-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Your Tasks</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage your personal tasks efficiently
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-sm text-slate-600">{user?.email}</div>
          <button
            onClick={signOut}
            className="px-3 py-2 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Alerts */}
      {msg && (
        <div
          className={`p-3 rounded-md text-sm transition-opacity duration-500 ${
            isError
              ? "bg-red-100 text-red-700 border border-red-200"
              : "bg-green-100 text-green-700 border border-green-200"
          }`}
        >
          {msg}
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Add Task Form */}
        <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
          <h3 className="font-semibold text-lg mb-3">Add a New Task</h3>
          <TaskForm onSubmit={handleAddTask} loading={actionLoading} />
        </div>

        {/* Task List */}
        <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition">
          <h3 className="font-semibold text-lg mb-3">Task List</h3>
          <TaskList
            tasks={tasks}
            onDelete={handleDeleteTask}
            onToggleComplete={handleToggleComplete}
            onUpdate={handleUpdateTask} // ✅ Pass update function
            actionLoading={actionLoading}
          />
        </div>
      </div>
    </div>
  );
}
