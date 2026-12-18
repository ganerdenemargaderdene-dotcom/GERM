export type Profile = {
  id: string;
  email: string;
  display_name: string;
  role: 'student' | 'admin';
  banned: boolean;
  onboarded: boolean;
  xp: number;
  today_xp: number;
  today: string | null;
  streak: number;
  best_streak: number;
  last_active: string | null;
  daily_goal: number;
  rank_floor: number;
  seen_update: number;
  created_at: string;
};

export type ItemProgress = { item_id: string; box: number; wrong: number; seen: number; updated_at: string };
export type LessonProgress = { lesson_id: string; best_pct: number; times: number };

export type PlanItem = { id: number; title: string; due: string | null; lesson_id: string | null; done: boolean; created_at: string };
export type Message = { id: number; user_id: string; kind: 'question' | 'trivia' | 'feedback'; body: string; reply: string | null; status: 'open' | 'answered' | 'closed'; created_at: string; replied_at: string | null };
export type Trivia = { id: number; question: string; options: string[]; answer: number; explanation: string; active: boolean; created_at: string };
