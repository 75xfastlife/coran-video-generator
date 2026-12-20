export const metadata = {
  title: "Conditions générales d'utilisation",
};

export default function CGUPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-coran-dark mb-6">
        Conditions générales d&apos;utilisation
      </h1>
      <p className="text-sm text-coran-text/60 mb-8">
        Dernière mise à jour : décembre 2026
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">1. Objet</h2>
      <p className="mb-4">
        Coran Video Generator permet de créer des vidéos du Saint Coran associant
        récitation audio authentique, texte arabe et traduction française synchronisés.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">2. Respect du texte sacré</h2>
      <p className="mb-4">
        L&apos;utilisateur s&apos;engage à utiliser le service de manière respectueuse.
        Toute modification, altération ou usage irrespectueux du texte coranique ou des
        récitations est strictement interdit.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">3. Propriété intellectuelle</h2>
      <p className="mb-4">
        Le texte coranique est un bien commun. Les traductions et récitations restent
        la propriété de leurs auteurs et ayants droit. L&apos;utilisateur est responsable
        de l&apos;usage qu&apos;il fait des vidéos générées (notamment en cas de diffusion
        publique).
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">4. Limitation de responsabilité</h2>
      <p className="mb-4">
        Le service est fourni « en l&apos;état ». Nous ne garantissons pas une disponibilité
        continue ni l&apos;absence d&apos;erreurs de synchronisation mineures. Les vidéos
        générées sont destinées à un usage personnel, éducatif ou de partage respectueux.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">5. Abus</h2>
      <p className="mb-4">
        Toute tentative de surcharge, de scraping massif ou d&apos;utilisation automatisée
        abusive peut entraîner un blocage d&apos;IP.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">6. Modifications</h2>
      <p>
        Nous nous réservons le droit de modifier ces conditions. La version en vigueur
        est toujours celle publiée sur cette page.
      </p>
    </div>
  );
}
