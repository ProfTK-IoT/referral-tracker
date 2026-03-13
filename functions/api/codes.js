/**
 * POST /api/codes      — create a new referral code
 * DELETE /api/codes    — delete a referral code (pass ?code=mycode)
 */

const ADMIN_SECRET = "REPLACE_WITH_A_SECRET_KEY"; // set as env var in Cloudflare dashboard

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function auth(request, env) {
  const secret = env.ADMIN_SECRET || ADMIN_SECRET;
  const provided = request.headers.get("X-Admin-Secret");
  return provided === secret;
}

export async function onRequestPost({ request, env }) {
  if (!auth(request, env)) {
    return json({ error: "Unauthorized" }, 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const { code, destination_url, name } = body;

  if (!code || !destination_url) {
    return json({ error: "code and destination_url are required" }, 400);
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(code)) {
    return json({ error: "code must be alphanumeric (a-z, 0-9, -, _)" }, 400);
  }

  try {
    new URL(destination_url);
  } catch {
    return json({ error: "destination_url must be a valid URL" }, 400);
  }

  const id = crypto.randomUUID();

  try {
    await env.DB.prepare(
      "INSERT INTO referral_codes (id, code, destination_url, name) VALUES (?, ?, ?, ?)"
    )
      .bind(id, code, destination_url, name || null)
      .run();
  } catch (e) {
    if (e.message.includes("UNIQUE")) {
      return json({ error: `Code "${code}" already exists` }, 409);
    }
    throw e;
  }

  return json({ id, code, destination_url, name }, 201);
}

export async function onRequestDelete({ request, env }) {
  if (!auth(request, env)) {
    return json({ error: "Unauthorized" }, 401);
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  if (!code) {
    return json({ error: "code query param is required" }, 400);
  }

  await env.DB.prepare("DELETE FROM clicks WHERE code = ?").bind(code).run();
  const result = await env.DB.prepare(
    "DELETE FROM referral_codes WHERE code = ?"
  )
    .bind(code)
    .run();

  if (result.meta.changes === 0) {
    return json({ error: "Code not found" }, 404);
  }

  return json({ deleted: code });
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Admin-Secret",
    },
  });
}
