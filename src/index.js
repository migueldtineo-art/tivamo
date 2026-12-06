const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers }
  });

const encoder = new TextEncoder();

async function makeToken(secret) {
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode("tivamo-admin"));
  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function authorized(request, env) {
  if (!env.SESSION_SECRET) return false;
  const match = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)tivamo_session=([^;]+)/);
  if (!match) return false;
  return match[1] === await makeToken(env.SESSION_SECRET);
}

function sessionCookie(token, age) {
  return `tivamo_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${age}`;
}

function dateToday() {
  return new Intl.DateTimeFormat("es-DO", {
    day: "2-digit", month: "2-digit", year: "numeric",
    timeZone: "America/Santo_Domingo"
  }).format(new Date());
}

async function api(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/login" && method === "POST") {
    if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
      return json({ error: "El administrador aún no está configurado." }, 503);
    }
    const body = await request.json().catch(() => ({}));
    if (body.password !== env.ADMIN_PASSWORD) {
      return json({ error: "Contraseña incorrecta." }, 401);
    }
    const token = await makeToken(env.SESSION_SECRET);
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(token, 604800) });
  }

  if (path === "/api/logout" && method === "POST") {
    return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0) });
  }

  if (path === "/api/posts" && method === "GET") {
    const result = await env.DB.prepare(
      "SELECT id, title, body, created_at FROM posts ORDER BY id DESC"
    ).all();
    return json(result.results || []);
  }

  if (!(await authorized(request, env))) return json({ error: "No autorizado." }, 401);

  if (path === "/api/posts" && method === "POST") {
    const body = await request.json().catch(() => ({}));
    const title = String(body.title || "").trim().slice(0, 160);
    const content = String(body.body || "").trim();
    if (!title || !content) return json({ error: "Título y contenido son obligatorios." }, 400);
    const result = await env.DB.prepare(
      "INSERT INTO posts (title, body, created_at) VALUES (?, ?, ?)"
    ).bind(title, content, dateToday()).run();
    return json({ ok: true, id: result.meta.last_row_id }, 201);
  }

  const match = path.match(/^\/api\/posts\/(\d+)$/);
  if (match && method === "PUT") {
    const body = await request.json().catch(() => ({}));
    const title = String(body.title || "").trim().slice(0, 160);
    const content = String(body.body || "").trim();
    if (!title || !content) return json({ error: "Título y contenido son obligatorios." }, 400);
    await env.DB.prepare("UPDATE posts SET title = ?, body = ? WHERE id = ?")
      .bind(title, content, Number(match[1])).run();
    return json({ ok: true });
  }

  if (match && method === "DELETE") {
    await env.DB.prepare("DELETE FROM posts WHERE id = ?").bind(Number(match[1])).run();
    return json({ ok: true });
  }

  return json({ error: "Ruta no encontrada." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(request, env);
      return env.ASSETS.fetch(request);
    } catch {
      return json({ error: "Error interno del servidor." }, 500);
    }
  }
};
