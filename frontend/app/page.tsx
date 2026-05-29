import { BriefForm } from "@/components/BriefForm";

export default function HomePage() {
  const apiKey = process.env.NEXT_PUBLIC_secretAPI_KEY ?? "";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Generate a Content Brief</h2>
        <p className="text-gray-500 text-sm mt-1">
          Enter a keyword and industry. Three AI agents will research, strategise, and deliver
          a complete SEO brief in about 15 seconds.
        </p>
      </div>
      <BriefForm apiKey={apiKey} apiUrl={apiUrl} />
    </div>
  );
}
