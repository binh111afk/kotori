import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";
import type { Database } from "./database.types";

export async function createClient() {
  // Partial prefetch can resolve cookies before a real request. Supabase auth
  // reads the clock during initialization, so initialize only at request time.
  await io();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Được gọi từ Server Component — middleware sẽ làm mới phiên.
          }
        },
      },
    },
  );
}

export interface AuthUser {
  id: string;
  email?: string;
}

/**
 * Đọc thông tin người dùng từ JWT đã ký bằng getClaims() (cache trong phạm vi request)
 * để tránh gọi mạng HTTPS lặp lại mỗi lần render Server Component.
 */
export const getAuthUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : undefined,
  };
});
