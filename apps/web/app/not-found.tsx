import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <h1 className="text-6xl font-bold text-coran-dark mb-4">404</h1>
      <p className="text-lg text-coran-text/80 mb-8">
        Cette page n&apos;existe pas.
      </p>
      <Link
        href="/"
        className="inline-flex bg-coran-dark text-white px-6 py-3 rounded-lg font-medium hover:bg-coran-accent transition"
      >
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
