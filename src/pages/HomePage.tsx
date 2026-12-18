import { Button, ButtonLink } from '../components/ui/Button';
import { IconArrowRight, IconCompare } from '../components/ui/Icons';
import { Section } from '../components/ui/Section';
import { WatchCard } from '../components/ui/WatchCard';
import { assetUrl, SIMULATORS } from '../simulators/registry';

const STEPS = [
  { n: '01', title: 'Explore', text: 'Parcours les cadrans, les widgets et les menus comme si tu tenais la montre au poignet.' },
  { n: '02', title: 'Test', text: 'Règle une alerte cardiaque, lance une course simulée, ajoute des tours et lis ton résumé.' },
  { n: '03', title: 'Compare', text: 'Manipule les deux montres côte à côte, chacune avec ses propres boutons et ses propres données.' },
];

export function HomePage() {
  const [g, c] = SIMULATORS;
  return (
    <>
      <section className="hero">
        <div className="hero__bg" aria-hidden="true" />
        <div className="container hero__inner">
          <div className="hero__copy reveal">
            <p className="eyebrow">Simulateurs interactifs de montres GPS</p>
            <h1 className="hero__title">
              WATCH<br />EXPERIENCE
            </h1>
            <p className="hero__slogan">Explore. Test. Compare. Before you buy.</p>
            <p className="hero__lead">
              Prends en main la {g.fullName} et la {c.fullName} directement dans ton navigateur, avant de choisir celle qui ira à ton poignet.
            </p>
            <div className="hero__actions">
              <ButtonLink to="/comparateur" icon={<IconCompare />}>Ouvrir le comparateur</ButtonLink>
              <Button variant="secondary" icon={<IconArrowRight />} onClick={() => document.getElementById('montres')?.scrollIntoView({ behavior: 'smooth' })}>
                Voir les montres
              </Button>
            </div>
          </div>
          <div className="hero__watches reveal" aria-hidden="true">
            <img className="hero__watch hero__watch--a" src={assetUrl(g.preview)} alt="" width={300} height={300} />
            <img className="hero__watch hero__watch--b" src={assetUrl(c.preview)} alt="" width={300} height={300} />
          </div>
        </div>
      </section>

      <Section eyebrow="Le concept" title="Essayer avant d’acheter" intro="Les fiches techniques ne disent pas si une montre est agréable à utiliser. Ici, tu manipules de vraies interfaces simulées : boutons, menus, alertes et séances.">
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.n} className="step reveal">
              <span className="step__n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="montres" eyebrow="Les montres" title="Deux philosophies, deux simulateurs" intro="Chaque simulateur garde son interface d’origine. Données fictives, aucune connexion à une vraie montre.">
        <div className="cards">
          {SIMULATORS.map((s) => (
            <WatchCard key={s.id} sim={s} />
          ))}
        </div>
      </Section>

      <Section className="section--cta">
        <div className="cta reveal">
          <div>
            <p className="eyebrow">Comparateur</p>
            <h2 className="section__title">Les deux montres, côte à côte</h2>
            <p className="section__intro">Lance une course sur la Garmin pendant que tu règles tes alertes sur la COROS. Chaque montre garde ses états, ses réglages et ses données.</p>
          </div>
          <ButtonLink to="/comparateur" icon={<IconCompare />}>Comparer maintenant</ButtonLink>
        </div>
      </Section>
    </>
  );
}
