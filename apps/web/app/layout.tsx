import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Coran Video Generator – Créateur de vidéos coraniques",
    template: "%s | Coran Video Generator",
  },
  description:
    "Créez des vidéos professionnelles du Saint Coran avec récitation audio, texte arabe et traduction française parfaitement synchronisés. Prêt pour YouTube, TikTok et Instagram Reels.",
  keywords: [
    "Coran",
    "vidéo coranique",
    "récitation",
    "traduction française",
    "YouTube Shorts",
    "TikTok",
    "générateur vidéo",
  ],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Coran Video Generator",
    title: "Coran Video Generator",
    description:
      "Studio de création de vidéos coraniques professionnelles.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Coran Video Generator",
    description:
      "Créez des vidéos du Saint Coran prêtes à publier.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#0B5FA5" />
      </head>
      <body className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

function Header() {
  return (
    <header className="border-b border-coran-mid bg-white/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2 font-semibold text-coran-dark text-lg">
          <span className="text-2xl" aria-hidden>📖</span>
          <span>Coran Video Generator</span>
        </a>
        <nav className="flex gap-6 text-sm font-medium">
          <a href="/generateur" className="text-coran-dark hover:text-coran-accent transition">
            Générateur
          </a>
          <a href="/historique" className="text-coran-text/70 hover:text-coran-dark transition">
            Historique
          </a>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-coran-mid bg-coran-light mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-8 grid gap-6 sm:grid-cols-3 text-sm">
        <div>
          <p className="font-semibold text-coran-dark mb-2">Coran Video Generator</p>
          <p className="text-coran-text/80">
            Créez des vidéos coraniques respectueuses, synchronisées et prêtes à publier.
          </p>
        </div>
        <div>
          <p className="font-semibold text-coran-dark mb-2">Légal</p>
          <ul className="space-y-1 text-coran-text/80">
            <li><a href="/confidentialite" className="hover:underline">Politique de confidentialité</a></li>
            <li><a href="/cgu" className="hover:underline">Conditions générales</a></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-coran-dark mb-2">Sources</p>
          <p className="text-coran-text/80">
            Texte : AlQuran.cloud · Audio : EveryAyah · Traduction : Muhammad Hamidullah
          </p>
        </div>
      </div>
      <div className="border-t border-coran-mid text-center py-3 text-xs text-coran-text/60">
        © {new Date().getFullYear()} Coran Video Generator – Respect du texte sacré
      </div>
    </footer>
  );
}
