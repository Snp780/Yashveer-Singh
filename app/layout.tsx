import "./globals.css";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sleekcart.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SLEEK Sports & Fitness | Sports Equipment and Fitness Gear",
    template: "%s | SLEEK Sports & Fitness",
  },
  description:
    "Shop sports equipment, fitness equipment and workout accessories at SLEEK by SNP International. Explore sports and fitness gear for training and everyday workouts.",
  applicationName: "SLEEK",
  keywords: [
    "SLEEK sports and fitness",
    "sports equipment",
    "fitness equipment",
    "workout accessories",
    "sports gear India",
    "fitness accessories India",
    "SNP International",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "SLEEK Sports & Fitness",
    title: "SLEEK Sports & Fitness | Sports Equipment and Fitness Gear",
    description:
      "Explore sports equipment, fitness equipment and workout accessories from SLEEK by SNP International.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SLEEK Sports & Fitness",
    description:
      "Shop sports equipment, fitness equipment and workout accessories at SLEEK.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await db.category.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "SNP International – SLEEK",
      alternateName: "SLEEK Sports & Fitness",
      url: siteUrl,
      email: "sales.snpinternational@gmail.com",
      telephone: "+918130832225",
      address: {
        "@type": "PostalAddress",
        streetAddress: "D-65, Sector-63",
        addressLocality: "Noida",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "SLEEK Sports & Fitness",
      alternateName: "SLEEK",
      url: siteUrl,
      inLanguage: "en-IN",
    },
  ];

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Header categories={categories} />
        {children}
        <Footer />
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <script
              async
              src={"https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(process.env.NEXT_PUBLIC_GA_ID)}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(process.env.NEXT_PUBLIC_GA_ID)});`,
              }}
            />
          </>
        )}
      </body>
    </html>
  );
}
