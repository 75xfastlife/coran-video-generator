import Link from "next/link";

export default function HomePage() {
  return (
    <div className="bg-gradient-to-b from-coran-light to-white">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 pt-16 pb-20 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-coran-dark leading-tight mb-6">
          Créez des vidéos du Saint Coran
          <br />
          <span className="text-coran-accent">professionnelles et synchronisées</span>
        </h1>
        <p className="text-lg text-coran-text/80 max-w-2xl mx-auto mb-10">
          Choisissez une sourate, un récitateur authentique et une traduction française.
          Générez en un clic une vidéo prête pour YouTube, TikTok, Instagram Reels et Shorts.
        </p>
        <Link
          href="/generateur"
          className="inline-flex items-center gap-2 bg-coran-dark hover:bg-coran-accent text-white font-semibold px-8 py-4 rounded-xl shadow-lg transition text-lg"
        >
          Générer ma vidéo
          <span aria-hidden>→</span>
        </Link>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <Feature
          title="114 sourates"
          description="Sélectionnez une sourate entière, une plage de versets ou un seul verset. Recherche instantanée."
        />
        <Feature
          title="30+ récitateurs"
          description="Mishary Alafasy, Al-Sudais, Al-Husary, Minshawi et bien d'autres. Audio réel, jamais de synthèse vocale."
        />
        <Feature
          title="Synchronisation parfaite"
          description="Chaque verset apparaît exactement pendant sa récitation grâce aux durées audio réelles."
        />
        <Feature
          title="Traduction française"
          description="Traduction de Muhammad Hamidullah, fidèle et respectueuse du texte."
        />
        <Feature
          title="Rendu minimaliste"
          description="Fond noir, texte blanc centré, style cinématographique. Formats 16:9, 9:16 et 1:1."
        />
        <Feature
          title="Prêt à publier"
          description="MP4 H.264 + AAC, optimisé pour les plateformes sociales. Téléchargement immédiat."
        />
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-coran-mid rounded-2xl p-10 shadow-sm">
          <h2 className="text-2xl font-bold text-coran-dark mb-4">
            Commencez en moins d&apos;une minute
          </h2>
          <p className="text-coran-text/80 mb-6">
            Aucune inscription requise pour tester. Respect total du texte coranique et des récitations authentiques.
          </p>
          <Link
            href="/generateur"
            className="inline-flex bg-coran-accent hover:bg-coran-dark text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Ouvrir le générateur
          </Link>
        </div>
      </section>
    </div>
  );
}

function Feature({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white border border-coran-mid rounded-xl p-6 shadow-sm hover:shadow-md transition">
      <h3 className="font-semibold text-coran-dark text-lg mb-2">{title}</h3>
      <p className="text-coran-text/80 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
