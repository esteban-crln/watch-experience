import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'secondary' | 'ghost';

interface BaseProps {
  children: ReactNode;
  variant?: Variant;
  size?: 'md' | 'sm';
  icon?: ReactNode;
  className?: string;
}

const cls = ({ variant = 'primary', size = 'md', className }: BaseProps) =>
  ['btn', `btn--${variant}`, size === 'sm' ? 'btn--sm' : '', className ?? ''].join(' ').trim();

/** Lien interne stylé en bouton (navigation du routeur). */
export function ButtonLink({ to, ...props }: BaseProps & { to: string }) {
  return (
    <Link to={to} className={cls(props)}>
      {props.icon}
      <span>{props.children}</span>
    </Link>
  );
}

/** Lien externe ou vers un fichier statique, ouvert dans un nouvel onglet. */
export function ButtonAnchor({ href, ...props }: BaseProps & { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={cls(props)}>
      {props.icon}
      <span>{props.children}</span>
    </a>
  );
}

export function Button({
  onClick,
  pressed,
  ...props
}: BaseProps & { onClick: () => void; pressed?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} className={cls(props)}>
      {props.icon}
      <span>{props.children}</span>
    </button>
  );
}
