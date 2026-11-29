import { connection } from "next/server";
import { aiEnabled } from "@/lib/ai";

export async function GET() {
  await connection();
  return Response.json({ ai: aiEnabled() });
}
