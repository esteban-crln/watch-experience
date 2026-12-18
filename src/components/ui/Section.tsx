import type { ReactNode } from 'react';

interface Props {
  eyebrow?: string;
  title?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  id?: string;
  className?: string;
}

/** Bloc de présentation : surtitre, titre, introduction et contenu. */
export function Section({ eyebrow, title, intro, children, id, className }: Props) {
  return (
    <section id={id} className={`section ${className ?? ''}`}>
      <div className="container">
        {(eyebrow || title || intro) && (
          <header className="section__head reveal">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {title && <h2 className="section__title">{title}</h2>}
            {intro && <p className="section__intro">{intro}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
