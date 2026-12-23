import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-sans",
  display: "swap",
  weight: "100 900",
});

const display = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-display",
  display: "swap",
  weight: "100 900",
});

const mono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-mono",
  display: "swap",
  weight: "100 900",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.turismofm.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Turismo FM 90.3 | A Sua Rádio",
    template: "%s | Turismo FM 90.3",
  },
  description:
    "Turismo FM 90.3, de Goiatuba-GO. Todo mundo ouve, todo mundo gosta: notícias da região, programação ao vivo e a melhor música, 24 horas por dia.",
  applicationName: "Turismo FM 90.3",
  keywords: ["Turismo FM", "rádio Goiatuba", "90.3", "rádio ao vivo", "notícias Goiatuba"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "Turismo FM 90.3",
    title: "Turismo FM 90.3 | Todo mundo ouve, todo mundo gosta.",
    description:
      "A voz que move Goiatuba. Notícias da região, programação ao vivo e a melhor música, 24 horas por dia.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Turismo FM 90.3: todo mundo ouve, todo mundo gosta.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Turismo FM 90.3 | Todo mundo ouve, todo mundo gosta.",
    description:
      "A voz que move Goiatuba. Notícias da região, programação ao vivo e a melhor música, 24 horas por dia.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${sans.variable} ${display.variable} ${mono.variable} dark`} suppressHydrationWarning>
      <body className="bg-background text-foreground font-sans min-h-screen antialiased selection:bg-primary/30 selection:text-primary" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
