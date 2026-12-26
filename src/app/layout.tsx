import "@fontsource-variable/archivo/standard.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
export const metadata = {
  title: "Bruno Garcia — Game Developer & AI Orchestration Engineer",
  description:
    "Jogos, engines 3D e sistemas de automação por Bruno Rodrigues Garcia.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
