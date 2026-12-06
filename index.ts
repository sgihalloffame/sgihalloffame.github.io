import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: { user } } = await sb.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
  if (!user) return json({ error: "not signed in" }, 401);
  const { discord_token } = await req.json();
  const r = await fetch(`https://discord.com/api/v10/users/@me/guilds/${Deno.env.get("GUILD_ID")}/member`, { headers: { Authorization: `Bearer ${discord_token}` } });
  let level = "none", roles: string[] = [], m: any = null;
  if (r.ok) {
    m = await r.json();
    const did = user.user_metadata?.provider_id ?? user.user_metadata?.sub;
    if (m.user?.id !== did) return json({ error: "Discord account mismatch" }, 403);
    roles = m.roles ?? [];
  } else if (r.status !== 404) {
    return json({ error: "Discord check failed, nothing changed" }, 502); // never downgrade on a temporary error
  }
  const { data: rows } = await sb.from("role_access").select("role_id,level").in("role_id", roles.length ? roles : ["-"]);
  const rank: Record<string, number> = { editor: 1, admin: 2 };
  for (const x of rows ?? []) if ((rank[x.level] ?? 0) > (rank[level] ?? 0)) level = x.level;
  await sb.from("profiles").upsert({ id: user.id, discord_id: m?.user?.id ?? null, name: m?.nick ?? m?.user?.global_name ?? m?.user?.username ?? user.user_metadata?.full_name ?? null, level });
  return json({ level });
});
