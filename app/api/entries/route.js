import { checkEntry } from "@/lib/entries";
import { getRedisClient } from "@/lib/redis";

const KEY = "community_entries";

export async function GET() {
  const redis = await getRedisClient();
  const raw = await redis.get(KEY);
  const entries = raw ? JSON.parse(raw) : [];
  return Response.json({ entries });
}

export async function POST(request) {
  const body = await request.json().catch(() => null);

  const { entry, error } = checkEntry(body);

  if (error) {
    return Response.json({ ok: false, error }, { status: 400 });
  }

  const redis = await getRedisClient();
  const raw = await redis.get(KEY);
  const existing = raw ? JSON.parse(raw) : [];
  const next = [entry, ...existing].slice(0, 5);

  await redis.set(KEY, JSON.stringify(next));

  return Response.json({ ok: true });
}
