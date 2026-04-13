import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f0d" },
  ],
};

export const metadata: Metadata = {
  title: "गाँव रोज़गार - Village Job Portal | Find Local Workers & Farmers",
  applicationName: "गाँव रोज़गार",
  description: "Connect with skilled rural workers and farmers across India. Find trusted masons, carpenters, plumbers, electricians, farm workers, and more in your village.",
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
    languages: {
      'hi-IN': '/',
      'en-IN': '/',
    },
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  keywords: ["village jobs", "gaon rozgar", "rural employment", "find workers", "find farmers", "mason", "carpenter", "plumber", "electrician", "agriculture", "गाँव रोज़गार", "मजदूर", "किसान"],
  authors: [{ name: "Gaon Rozgar Team" }],
  creator: "Gaon Rozgar Team",
  publisher: "Gaon Rozgar",
  category: "employment",
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-512.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "गाँव रोज़गार - Village Job Portal",
    description: "Connect with skilled rural workers and farmers across India",
    url: siteUrl,
    type: "website",
    siteName: "गाँव रोज़गार",
    locale: "hi_IN",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "गाँव रोज़गार लोगो",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "गाँव रोज़गार - Village Job Portal",
    description: "Connect with skilled rural workers and farmers across India",
    images: ["/icon-512.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "गाँव रोज़गार",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-512.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ServiceWorkerRegister />
        <ThemeProvider
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
