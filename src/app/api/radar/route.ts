import { connection } from "next/server";
import { checkHandle } from "@/lib/radar";

export async function GET(req: Request) {
  await connection();
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 80) ?? "";
  return Response.json(checkHandle(q));
}
