import { notFound } from "next/navigation";
import { BriefResultView } from "@/components/BriefResult";
import type { BriefResult } from "@/src/types";

interface PageProps {
  params: { id: string };
}

async function fetchBrief(id: string): Promise<BriefResult | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
  const apiKey = process.env.NEXT_PUBLIC_secretAPI_KEY ?? "";

  const res = await fetch(`${apiUrl}/api/brief/${id}`, {
    headers: { "X-API-Key": apiKey },
    cache: "no-store",
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to fetch brief: ${res.status}`);
  return res.json() as Promise<BriefResult>;
}

export default async function BriefPage({ params }: PageProps) {
  const brief = await fetchBrief(params.id);
  if (!brief) notFound();
  return <BriefResultView brief={brief} />;
}
