export const metadata = {
  title: "Politique de confidentialité",
};

export default function ConfidentialitePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 prose prose-coran">
      <h1 className="text-3xl font-bold text-coran-dark mb-6">
        Politique de confidentialité
      </h1>
      <p className="text-sm text-coran-text/60 mb-8">
        Dernière mise à jour : décembre 2026
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">1. Responsable</h2>
      <p>
        Le service « Coran Video Generator » traite les données strictement nécessaires
        au fonctionnement de la génération de vidéos.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">2. Données collectées</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Adresse IP (limitation de débit et sécurité)</li>
        <li>Paramètres de génération (sourate, versets, récitateur) – temporaires</li>
        <li>Fichiers vidéo générés – stockés temporairement puis supprimés automatiquement</li>
      </ul>
      <p className="mt-2">
        Aucun compte utilisateur n&apos;est requis. Aucune donnée sensible n&apos;est demandée.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">3. Finalités</h2>
      <p>
        Les données servent uniquement à : fournir le service de génération, prévenir les abus,
        et assurer la sécurité technique.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">4. Conservation</h2>
      <p>
        Les fichiers vidéo et les journaux de tâches sont supprimés automatiquement après
        expiration (24 h par défaut). Les logs IP sont conservés au maximum 30 jours.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">5. Cookies</h2>
      <p>
        Un bandeau de consentement est affiché. Seuls les cookies strictement nécessaires
        au fonctionnement technique sont déposés avant consentement. Aucun traceur publicitaire
        n&apos;est utilisé.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">6. Vos droits</h2>
      <p>
        Conformément au RGPD, vous disposez d&apos;un droit d&apos;accès, de rectification,
        d&apos;effacement et de limitation. Contactez-nous via le formulaire du site.
      </p>

      <h2 className="text-xl font-semibold text-coran-dark mt-8 mb-3">7. Sources externes</h2>
      <p>
        Les textes coraniques et les fichiers audio proviennent de sources publiques
        (AlQuran.cloud, EveryAyah). Nous ne redistribuons pas ces contenus hors du cadre
        de la génération de vidéos à usage personnel ou éducatif.
      </p>
    </div>
  );
}
