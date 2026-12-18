import type { ReactNode } from 'react';
import { ButtonLink } from '../ui/Button';
import { IconArrowLeft } from '../ui/Icons';

interface Props {
  eyebrow?: string;
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
}

/** En-tête des pages intérieures, avec retour à l'accueil. */
export function PageHeader({ eyebrow, title, children, actions }: Props) {
  return (
    <div className="page-head">
      <div className="page-head__main">
        <ButtonLink to="/" variant="ghost" size="sm" icon={<IconArrowLeft />} className="page-head__back">
          Accueil
        </ButtonLink>
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="page-head__title">{title}</h1>
          {children && <div className="page-head__text">{children}</div>}
        </div>
      </div>
      {actions && <div className="page-head__actions">{actions}</div>}
    </div>
  );
}
