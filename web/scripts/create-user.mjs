import { createClient } from "@supabase/supabase-js";

const EMAIL = "dalibor.stanojlovic@outlook.com";

function safeError(error) {
  const code = error?.code ?? "unknown";
  const message = String(error?.message ?? "request failed")
    .replace(/sb_secret_[A-Za-z0-9_-]+/g, "[redacted]")
    .replace(/sb_publishable_[A-Za-z0-9_-]+/g, "[redacted]")
    .replace(/https?:\/\/\S+/g, "[url]");
  return `${code}: ${message}`;
}

async function findUserByEmail(supabase, email) {
  const perPage = 200;
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) throw new Error(`list users: ${safeError(error)}`);
    const found = data.users.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase(),
    );
    if (found) return found;
    if (data.users.length < perPage) return null;
    page += 1;
  }
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
    );
  }

  const supabase = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const existing = await findUserByEmail(supabase, EMAIL);
  if (existing) {
    console.log("User already exists");
    return;
  }

  const { error } = await supabase.auth.admin.createUser({
    email: EMAIL,
    email_confirm: true,
  });

  if (error) {
    if (error.code === "email_exists") {
      console.log("User already exists");
      return;
    }
    throw new Error(`create user: ${safeError(error)}`);
  }

  console.log("User created");
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "create-user failed";
  console.error(
    message
      .replace(/sb_secret_[A-Za-z0-9_-]+/g, "[redacted]")
      .replace(/https?:\/\/\S+/g, "[url]"),
  );
  process.exit(1);
});
