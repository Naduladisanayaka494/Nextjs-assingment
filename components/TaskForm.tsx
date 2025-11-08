"use client";

import { useForm } from "react-hook-form";

type FormValues = {
  title: string;
  description?: string;
};

export function TaskForm({
  onSubmit,
  loading = false,
}: {
  onSubmit: (values: FormValues) => Promise<void> | void;
  loading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>();

  async function submit(values: FormValues) {
    await onSubmit(values);
    reset();
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <input
          {...register("title", {
            required: "Title is required",
            maxLength: { value: 200, message: "Max 200 characters" },
          })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 ${
            errors.title ? "border-red-400" : "border-gray-300"
          }`}
          placeholder="Eg. Buy groceries"
        />
        {errors.title && (
          <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Description (optional)
        </label>
        <textarea
          {...register("description")}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
          rows={3}
          placeholder="Eg. Buy milk, bread, and eggs"
        />
      </div>

      <div>
        <button
          type="submit"
          disabled={isSubmitting || loading}
          className="w-full flex justify-center items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-sky-500 text-white font-semibold rounded-lg shadow hover:brightness-105 transition"
        >
          {(isSubmitting || loading) && (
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
          Add Task
        </button>
      </div>
    </form>
  );
}
