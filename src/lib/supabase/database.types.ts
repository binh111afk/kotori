export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      reading_words: {
        Row: { id: string; user_id: string; jp: string; reading: string; meaning: string; context: string; lesson_id: string; lesson_title: string; created_at: string };
        Insert: { id?: string; user_id: string; jp: string; reading?: string; meaning: string; context: string; lesson_id: string; lesson_title: string };
        Update: Record<string, never>;
        Relationships: [];
      };
      mock_exam_attempts: {
        Row: { id: string; user_id: string; completed_at: string; elapsed_seconds: number; correct_count: number; total_count: number; sections: Json; questions: Json };
        Insert: Record<string, never>;
        Update: Record<string, never>;
        Relationships: [];
      };
      user_achievements: {
        Row: { user_id: string; badge_id: string; earned_at: string };
        Insert: { user_id: string; badge_id: string; earned_at?: string };
        Update: Record<string, never>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_path: string | null;
          settings: Json;
          xp: number;
          streak_count: number;
          streak_freezes: number;
          last_study_date: string | null;
          daily_goal_xp: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string;
          avatar_path?: string | null;
          settings?: Json;
          xp?: number;
          streak_count?: number;
          streak_freezes?: number;
          last_study_date?: string | null;
          daily_goal_xp?: number;
        };
        Update: {
          display_name?: string;
          avatar_path?: string | null;
          settings?: Json;
          daily_goal_xp?: number;
        };
        Relationships: [];
      };
      study_events: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          item_type: string | null;
          correct_count: number;
          total_count: number;
          xp: number;
          study_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind: string;
          item_type?: string | null;
          correct_count?: number;
          total_count?: number;
          xp?: number;
          study_date?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      srs_cards: {
        Row: {
          id: string;
          user_id: string;
          item_type: string;
          item_id: string;
          ease: number;
          interval_days: number;
          repetitions: number;
          lapses: number;
          due_at: string;
          last_reviewed_at: string | null;
          last_practiced_at: string | null;
          last_practice_correct: boolean | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          item_type: string;
          item_id: string;
          ease?: number;
          interval_days?: number;
          repetitions?: number;
          lapses?: number;
          due_at?: string;
          last_reviewed_at?: string | null;
          last_practiced_at?: string | null;
          last_practice_correct?: boolean | null;
        };
        Update: {
          ease?: number;
          interval_days?: number;
          repetitions?: number;
          lapses?: number;
          due_at?: string;
          last_reviewed_at?: string | null;
          last_practiced_at?: string | null;
          last_practice_correct?: boolean | null;
        };
        Relationships: [];
      };
      kanji: {
        Row: {
          id: string;
          level: string;
          char: string;
          meaning_vi: string;
          on_reading: string[];
          kun_reading: string[];
          stroke_count: number;
          examples: Json;
          source: string;
          verified: boolean;
          order_index: number;
        };
        Insert: {
          id: string;
          level?: string;
          char: string;
          meaning_vi: string;
          on_reading?: string[];
          kun_reading?: string[];
          stroke_count: number;
          examples?: Json;
          source: string;
          verified?: boolean;
          order_index?: number;
        };
        Update: {
          level?: string;
          char?: string;
          meaning_vi?: string;
          on_reading?: string[];
          kun_reading?: string[];
          stroke_count?: number;
          examples?: Json;
          source?: string;
          verified?: boolean;
          order_index?: number;
        };
        Relationships: [];
      };
      listening_lessons: {
        Row: {
          id: string;
          unit_id: string;
          level: string;
          title: string;
          topic: string;
          theory: Json;
          dialogue: Json;
          source: string;
          verified: boolean;
          order_index: number;
        };
        Insert: {
          id: string;
          unit_id: string;
          level?: string;
          title: string;
          topic: string;
          theory: Json;
          dialogue: Json;
          source: string;
          verified?: boolean;
          order_index?: number;
        };
        Update: {
          unit_id?: string;
          level?: string;
          title?: string;
          topic?: string;
          theory?: Json;
          dialogue?: Json;
          source?: string;
          verified?: boolean;
          order_index?: number;
        };
        Relationships: [];
      };
      vocab: {
        Row: {
          id: string;
          unit_id: string;
          level: string;
          kana: string;
          kanji: string | null;
          romaji: string;
          meaning_vi: string;
          pos: string | null;
          example_jp: string | null;
          example_reading: string | null;
          example_vi: string | null;
          audio_text: string;
          source: string;
          verified: boolean;
          order_index: number;
        };
        Insert: {
          id: string;
          unit_id: string;
          level?: string;
          kana: string;
          kanji?: string | null;
          romaji: string;
          meaning_vi: string;
          pos?: string | null;
          example_jp?: string | null;
          example_reading?: string | null;
          example_vi?: string | null;
          audio_text: string;
          source: string;
          verified?: boolean;
          order_index?: number;
        };
        Update: {
          unit_id?: string;
          level?: string;
          kana?: string;
          kanji?: string | null;
          romaji?: string;
          meaning_vi?: string;
          pos?: string | null;
          example_jp?: string | null;
          example_reading?: string | null;
          example_vi?: string | null;
          audio_text?: string;
          source?: string;
          verified?: boolean;
          order_index?: number;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      save_reading_word: { Args: { p_jp: string; p_reading: string; p_meaning: string; p_context: string; p_lesson_id: string; p_lesson_title: string }; Returns: string };
      remove_reading_word: { Args: { p_id: string }; Returns: boolean };
      submit_mock_exam: { Args: { p_id: string; p_answers: Json; p_elapsed: number }; Returns: Json };
      sync_achievements: { Args: Record<string, never>; Returns: Json };
      record_study_with_achievements: {
        Args: { p_kind: string; p_item_type: string | null; p_correct: number; p_total: number };
        Returns: Json;
      };
      record_study_event: {
        Args: {
          p_kind: string;
          p_item_type: string | null;
          p_correct: number;
          p_total: number;
        };
        Returns: unknown;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
