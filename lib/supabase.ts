import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: { eventsPerSecond: 10 },
  },
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type TodoStatus = "pending" | "in_progress" | "completed" | "blocked";
export type TodoPriority = "low" | "medium" | "high" | "critical";

export interface Todo {
  id: string;
  title: string;
  status: TodoStatus;
  priority: TodoPriority;
  assigned_agent: string | null;
  updated_at: string;
}
