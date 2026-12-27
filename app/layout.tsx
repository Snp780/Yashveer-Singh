
import "./globals.css";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "SLEEK | Sports & Fitness",
    template: "%s | SLEEK",
  },
  description:
    "Explore sports equipment, fitness equipment and workout accessories from SLEEK.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await db.category.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return (
    <html lang="en">
      <body>
        <Header categories={categories} />
        {children}
        <Footer />

        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <script
              async
              src={
                "https://www.googletagmanager.com/gtag/js?id=" +
                encodeURIComponent(process.env.NEXT_PUBLIC_GA_ID)
              }
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(
                  process.env.NEXT_PUBLIC_GA_ID
                )});`,
              }}
            />
          </>
        )}
      </body>
    </html>
  );
}
