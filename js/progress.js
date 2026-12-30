
/* =========================================
   LUGHATI - LEARNING PROGRESS ENGINE
   Version 1.0
========================================= */

(() => {
  "use strict";

  const db = window.LughatiSupabase;

  const Progress = {

    async getUser() {
      if (!db) throw new Error("Supabase unavailable.");

      const { data, error } = await db.auth.getUser();

      if (error) throw error;
      if (!data.user) throw new Error("User not logged in.");

      return data.user;
    },

    async load(languageCode = "en") {
      const user = await this.getUser();

      const { data, error } = await db
        .from("learning_progress")
        .select("*")
        .eq("user_id", user.id)
        .eq("language_code", languageCode)
        .maybeSingle();

      if (error) throw error;

      return data;
    },

    async save(progress, languageCode = "en") {
      const user = await this.getUser();

      const record = {
        user_id: user.id,
        language_code: languageCode,
        current_level: progress.current_level || "A1",
        total_xp: Math.max(0, Number(progress.total_xp) || 0),
        completed_lessons: Math.max(
          0,
          Number(progress.completed_lessons) || 0
        ),
        streak_days: Math.max(
          0,
          Number(progress.streak_days) || 0
        ),
        last_activity: new Date().toISOString().slice(0, 10),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await db
        .from("learning_progress")
        .upsert(record, {
          onConflict: "user_id,language_code"
        })
        .select()
        .single();

      if (error) throw error;

      return data;
    },

    async addXP(amount, languageCode = "en") {
      const current = await this.load(languageCode);

      const nextXP = (current?.total_xp || 0) +
        Math.max(0, Number(amount) || 0);

      return this.save({
        current_level: current?.current_level || "A1",
        total_xp: nextXP,
        completed_lessons: current?.completed_lessons || 0,
        streak_days: current?.streak_days || 0
      }, languageCode);
    }

  };

  window.LughatiProgress = Progress;

  console.log("Lughati Progress Engine loaded.");

})();
