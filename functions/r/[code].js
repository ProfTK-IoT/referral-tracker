/**
 * GET /r/:code
 * Logs the click and redirects to the destination URL.
 */
export async function onRequestGet({ params, request, env }) {
  const { code } = params;
  const db = env.DB;

  const row = await db
    .prepare("SELECT destination_url FROM referral_codes WHERE code = ?")
    .bind(code)
    .first();

  if (!row) {
    return new Response("Referral link not found.", { status: 404 });
  }

  const ip = request.headers.get("CF-Connecting-IP") || null;
  const userAgent = request.headers.get("User-Agent") || null;

  await db
    .prepare(
      "INSERT INTO clicks (code, ip, user_agent) VALUES (?, ?, ?)"
    )
    .bind(code, ip, userAgent)
    .run();

  return Response.redirect(row.destination_url, 302);
}
