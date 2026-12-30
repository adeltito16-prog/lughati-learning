/* LUGHATI - SUPABASE CONNECTION */

(() => {
  const SUPABASE_URL =
    "https://gqesqygkbtbvqhubqqsh.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_XoamdTPrb9JqWGlE1NmNzQ_hTHoi8c8";

  if (!window.supabase) {
    console.error("Supabase library not loaded.");
    return;
  }

  window.LughatiSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  console.log("Lughati Supabase connected.");
  window.LughatiSupabase
  .from("profiles")
  .select("id")
  .limit(1)
  .then(({ error }) => {
    if (error) {
      console.error("Lughati database test:", error.message);
    } else {
      console.log("Lughati database test successful.");
    }
  });
})();
