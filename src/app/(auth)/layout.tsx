/**
 * Tránh prerender/cache GET cho /login, /owner-login, … — giảm lỗi Server Action id lệch deployment
 * và đảm bảo env server luôn dùng bản mới.
 */
export const dynamic = "force-dynamic";

export default function AuthRouteGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
