import supabaseCa from "./supabase-ca.json";

export function postgresOptions(url: string) {
  const host = new URL(url).hostname;
  const supabase = host.endsWith(".supabase.co") || host.endsWith(".pooler.supabase.com");
  return {
    prepare: false,
    connect_timeout: 8,
    ...(supabase && { ssl: { ca: supabaseCa.pem, rejectUnauthorized: true } })
  };
}
