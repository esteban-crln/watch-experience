import { ButtonLink } from '../components/ui/Button';
import { IconArrowLeft } from '../components/ui/Icons';

export function NotFoundPage() {
  return (
    <div className="container notfound">
      <p className="eyebrow">Erreur 404</p>
      <h1 className="section__title">Cette page n’existe pas</h1>
      <p className="section__intro">Le lien est peut-être incomplet. Reviens à l’accueil pour choisir une montre.</p>
      <ButtonLink to="/" icon={<IconArrowLeft />}>Retour à l’accueil</ButtonLink>
    </div>
  );
}
