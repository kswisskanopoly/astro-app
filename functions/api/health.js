export async function onRequestGet({ env }) {
  return Response.json(
    {
      app: "ASTRO: YAHAYA ABDULLAHI",
      status: "ok",
      database_configured: Boolean(env.DB)
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "Pragma": "no-cache",
        "X-Content-Type-Options": "nosniff"
      }
    }
  );
}
