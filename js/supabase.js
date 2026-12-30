َ
/* =========================================
   LUGHATI - SUPABASE CONNECTION
   AUTHENTICATION & ACCOUNT DISPLAY
========================================= */

(() => {
  "use strict";

  const SUPABASE_URL =
    "https://gqesqygkbtbvqhubqqsh.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_XoamdTPrb9JqWGlE1NmNzQ_hTHoi8c8";

  if (!window.supabase) {
    console.error("Supabase library not loaded.");
    return;
  }

  const client = window.LughatiSupabase;

if (!window.supabase) {
  showMessage("ERROR: Supabase library did not load.", "error");
} else if (!client) {
  showMessage("ERROR: Supabase client was not created.", "error");
} else {
  showMessage("SUCCESS: Supabase client is ready.", "success");
}
    SUPABASE_URL,
    SUPABASE_KEY
  );

  window.LughatiSupabase = client;

  console.log("Lughati Supabase connected.");

  async function updateAccountDisplay() {
    const button = document.getElementById("account-button");
    const nameElement = document.getElementById("account-name");

    if (!button || !nameElement) return;

    try {
      const { data, error } = await client.auth.getUser();

      if (error) throw error;

      const user = data.user;

      if (!user) {
        button.textContent = "تسجيل الدخول";
        button.href = "auth.html";
        nameElement.hidden = true;
        return;
      }

      const { data: profile, error: profileError } = await client
        .from("profiles")
        .select("username, full_name")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      const displayName =
        profile?.full_name ||
        profile?.username ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "عضو لغتي";

      button.textContent = "حسابي";
      button.href = "auth.html";

      nameElement.textContent = "مرحباً، " + displayName;
      nameElement.hidden = false;

    } catch (error) {
      console.error("Account display error:", error.message);
    }
  }

  window.LughatiAccount = {
    refresh: updateAccountDisplay
  };

  updateAccountDisplay();

  client.auth.onAuthStateChange(() => {
    updateAccountDisplay();
  });

})();
