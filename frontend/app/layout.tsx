import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SEO Brief AI",
  description: "AI-powered SEO content brief generator",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <header className="border-b bg-white shadow-sm">
          <div className="mx-auto max-w-5xl px-4 py-4 flex items-center gap-3">
            <span className="text-xl font-bold tracking-tight">SEO Brief AI</span>
            <span className="text-sm text-gray-500">Powered by Claude</span>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
