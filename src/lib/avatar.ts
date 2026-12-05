export function avatarUrl(path: string | null | undefined): string | null {
  if (!path || !/^[a-f0-9-]{36}\/[a-f0-9-]{36}\.webp$/.test(path)) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${path}`;
}
