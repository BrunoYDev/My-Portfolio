import type { Metadata } from "next";
import { Chakra_Petch, IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { RetroNavbar } from "@/components/RetroNavbar/RetroNavbar";

const chakraPetch = Chakra_Petch({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bruno R. Garcia — AI Systems Orchestrator & Game Developer",
  description:
    "Retrofuturistic engineering deck of Bruno Rodrigues Garcia: AI Systems Orchestrator, Agentic Workflow Architect, and Game & Custom Engine Developer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${chakraPetch.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <LanguageProvider>
          <RetroNavbar />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
