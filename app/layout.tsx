// app/layout.tsx

import "./globals.css";
import { ReactNode } from "react";
import { SupabaseListener } from "../components/SupabaseListener";

export const metadata = {
  title: "Task Manager",
  description: "Simple Task Manager with Next.js and Supabase",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SupabaseListener />
        <div className="min-h-screen flex flex-col">
          <header className="bg-white shadow-sm">
            <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-sky-400 rounded-lg flex items-center justify-center text-white font-bold">
                  TM
                </div>
                <h1 className="text-lg font-semibold">Task Manager</h1>
              </div>
              <div className="text-sm text-slate-600">
                Built with Next.js + Supabase
              </div>
            </div>
          </header>

          <main className="flex-1">
            <div className="max-w-4xl mx-auto px-4 py-10">{children}</div>
          </main>

          <footer className="py-6 text-center text-sm text-slate-500">
            © {new Date().getFullYear()} Task Manager · Demo
          </footer>
        </div>
      </body>
    </html>
  );
}
