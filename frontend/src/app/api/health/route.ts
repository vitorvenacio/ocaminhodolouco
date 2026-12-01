export const dynamic = "force-dynamic";
export async function GET() {
  const apiUrl = process.env.API_INTERNAL_URL ?? "http://localhost:8081";
  try {
    const response = await fetch(`${apiUrl}/health`, { cache: "no-store", signal: AbortSignal.timeout(3000) });
    return Response.json({ status: response.ok ? "ok" : "unavailable" }, { status: response.ok ? 200 : 503 });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
