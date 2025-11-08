// components/SupabaseListener.tsx
"use client";

import { useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { useRouter } from "next/navigation";

export function SupabaseListener() {
  const router = useRouter();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // For simplicity, refresh the page on sign in/out
      // so App Router components can re-run server-side code if any.
      router.refresh();
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [router]);

  return null;
}
