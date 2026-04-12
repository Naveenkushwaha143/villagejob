import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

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
  description: "Connect with skilled rural workers and farmers across India. Find trusted masons, carpenters, plumbers, electricians, farm workers, and more in your village.",
  keywords: ["village jobs", "gaon rozgar", "rural employment", "find workers", "find farmers", "mason", "carpenter", "plumber", "electrician", "agriculture", "गाँव रोज़गार", "मजदूर", "किसान"],
  authors: [{ name: "Gaon Rozgar Team" }],
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-512.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "गाँव रोज़गार - Village Job Portal",
    description: "Connect with skilled rural workers and farmers across India",
    type: "website",
    siteName: "गाँव रोज़गार",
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
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
              }
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
