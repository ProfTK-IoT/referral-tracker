/**
 * GET /api/stats
 * Returns all referral codes with their total click counts.
 *
 * GET /api/stats?code=mycode
 * Returns click-by-click history for a specific code.
 */
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const db = env.DB;

  if (code) {
    const info = await db
      .prepare("SELECT * FROM referral_codes WHERE code = ?")
      .bind(code)
      .first();

    if (!info) {
      return json({ error: "Code not found" }, 404);
    }

    const clicks = await db
      .prepare(
        "SELECT id, ip, user_agent, clicked_at FROM clicks WHERE code = ? ORDER BY clicked_at DESC"
      )
      .bind(code)
      .all();

    return json({ ...info, clicks: clicks.results });
  }

  const rows = await db
    .prepare(`
      SELECT
        r.id,
        r.code,
        r.name,
        r.destination_url,
        r.created_at,
        COUNT(c.id) AS total_clicks
      FROM referral_codes r
      LEFT JOIN clicks c ON c.code = r.code
      GROUP BY r.code
      ORDER BY total_clicks DESC
    `)
    .all();

  return json({ codes: rows.results });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
