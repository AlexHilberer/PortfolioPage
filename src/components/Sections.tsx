import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { categories } from "../data/categories";
import { certifications, type Certification } from "../data/certifications";
import { exploring } from "../data/exploring";
import { currentRole, profile } from "../data/profile";
import { projects } from "../data/projects";
import { LEGAL_PATHS, PAGE_PATHS, type LangCode, type PageId } from "../i18n/config";
import {
  ArrowIcon,
  DownloadIcon,
  GithubIcon,
  IssuerIcon,
  LinkedinIcon,
  MailIcon,
  PinIcon
} from "./Icons";
import { LogoMark } from "./LogoMark";

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export function Hero({ lang }: { lang: LangCode }) {
  const { t } = useTranslation();
  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__role">{t("hero.role")}</p>
          <h1 className="hero__name">{profile.name}</h1>
          <p className="hero__location">
            <PinIcon />
            <span>{t("hero.location")}</span>
          </p>
          <p className="hero__tagline">{t("hero.tagline")}</p>
          <div className="hero__actions">
            <a className="button button--primary" href="#projects">{t("hero.ctaProjects")}</a>
            <a className="button button--secondary" href="#contact">{t("hero.ctaContact")}</a>
          </div>
          <a className="text-link hero__resume" href={profile.resume[lang]} download target="_blank" rel="noopener">
            <DownloadIcon />
            {t("hero.ctaResume")}
          </a>
        </div>
        <div className="hero__art">
          <LogoMark uid="hero" animated glow decor label={profile.name} />
        </div>
      </div>
    </section>
  );
}

export function About() {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  return (
    <section id="about">
      <div className="container">
        <h2 className="section-heading">{t("about.heading")}</h2>
        <div className="about-grid">
          <div>
            <p className="about__intro">{t("about.intro")}</p>
            <p className="about__personal">{t("about.personal")}</p>
            <ul className="principles-list">
              <li>{t("about.principleOne")}</li>
              <li>{t("about.principleTwo")}</li>
              <li>{t("about.principleThree")}</li>
              <li>{t("about.principleFour")}</li>
            </ul>
          </div>
          <div className="exploring">
            <h3 className="exploring__heading">{t("about.exploring.heading")}</h3>
            <ul className="exploring-list">
              {[...exploring].sort(byOrder).map((item) => (
                <li className="exploring-item" key={item.id}>
                  <span className="exploring-item__icon">
                    <IssuerIcon name={item.icon} bare />
                  </span>
                  <span className="exploring-item__text">
                    <span className="exploring-item__title">{tx(`about.exploring.${item.id}.title`)}</span>
                    <span className="exploring-item__description">{tx(`about.exploring.${item.id}.description`)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const STORY = ["story1", "story2", "story3", "story4"] as const;

function formatMonth(value: string, lang: LangCode): string {
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(lang, { month: "2-digit", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 1))
  );
}

export function Work({ lang }: { lang: LangCode }) {
  const { t } = useTranslation();
  return (
    <section id="work">
      <div className="container">
        <h2 className="section-heading">{t("work.heading")}</h2>
        <div className="work-layout">
          <div className="work-steps">
            {STORY.map((key) => (
              <p className="work-step" key={key}>{t(`work.${key}`)}</p>
            ))}
            <p className="work-step work-step--last">{t("work.outro")}</p>
          </div>
          <aside className="work-now">
            <div className="work-now__head">
              <LogoMark uid="work" className="work-now__logo" />
              <div>
                <p className="work-now__label">
                  {t("work.now.label")}
                  <span> · {t("work.now.since", { date: formatMonth(currentRole.since, lang) })}</span>
                </p>
                <h3 className="work-now__role">{currentRole.role}</h3>
                <p className="work-now__place">{currentRole.company} · {currentRole.city}</p>
              </div>
            </div>
            <p className="work-now__heading">{t("work.now.focusHeading")}</p>
            <ul className="work-now__focus">
              {currentRole.focus.map((key) => (
                <li key={key}>{t(`work.now.focus.${key}`)}</li>
              ))}
            </ul>
            <a className="text-link" href={profile.resume[lang]} download target="_blank" rel="noopener">
              {t("work.resumeLinkLabel")}
              <ArrowIcon />
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, lang }: { project: (typeof projects)[number]; lang: LangCode }) {
  const { t } = useTranslation();
  // Keys combine a project id with its own highlight ids, so they are validated
  // at runtime by scripts/check-build.ts rather than by the compiler.
  const tx = (key: string) => t(key as never) as string;
  return (
    <article className={"featured" in project ? "project-entry project-entry--featured" : "project-entry"}>
      <span className="project-entry__environment">
        <IssuerIcon name={project.environment} />
        <span>{t(`projects.environments.${project.environment}`)}</span>
      </span>
      <h3 className="project-entry__title">{project.title}</h3>
      <p className="project-entry__description">{tx(`projects.${project.id}.description`)}</p>
      <ul className="project-entry__highlights">
        {project.highlights.map((highlight) => (
          <li key={highlight}>{tx(`projects.${project.id}.highlights.${highlight}`)}</li>
        ))}
      </ul>
      <ul className="tag-list">
        {project.tech.map((tech) => (
          <li className="tag" key={tech}>{tech}</li>
        ))}
      </ul>
      {"page" in project ? (
        <a className="text-link project-entry__link" href={PAGE_PATHS[project.page as PageId][lang]}>
          {t("projects.detailsLabel")}
          <ArrowIcon />
        </a>
      ) : (
        <a className="text-link project-entry__link" href={(project as { link: string }).link} target="_blank" rel="noopener noreferrer">
          {t("projects.linkLabel")}
          <ArrowIcon />
        </a>
      )}
    </article>
  );
}

export function Projects({ lang }: { lang: LangCode }) {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  const sorted = [...projects].sort(byOrder);
  const featured = sorted.filter((project) => "featured" in project);
  const groups = [...categories]
    .sort(byOrder)
    .map((category) => ({
      category,
      items: sorted.filter((project) => "category" in project && project.category === category.id)
    }))
    .filter((group) => group.items.length > 0);

  // /#cat-data opens that category (the shared name closes the others).
  useEffect(() => {
    const fromHash = () => {
      const element = document.getElementById(window.location.hash.slice(1));
      if (element instanceof HTMLDetailsElement && element.classList.contains("project-cat")) {
        element.open = true;
        element.scrollIntoView({ block: "center" });
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  return (
    <section id="projects">
      <div className="container">
        <h2 className="section-heading">{t("projects.heading")}</h2>
        <p className="section-intro">{t("projects.intro")}</p>
        <div className="projects-featured">
          {featured.map((project) => (
            <ProjectCard project={project} lang={lang} key={project.id} />
          ))}
        </div>
        <div className="project-cats">
          {groups.map(({ category, items }) => (
            <details className="project-cat" name="projects" id={`cat-${category.id}`} key={category.id}>
              <summary className="project-cat__summary">
                <span className="project-cat__icon">
                  <IssuerIcon name={category.icon} bare />
                </span>
                <span className="project-cat__head">
                  <span className="project-cat__title">{tx(`projects.categories.${category.id}.title`)}</span>
                  <span className="project-cat__count">{t("projects.count" as never, { count: items.length })}</span>
                </span>
                <svg className="project-cat__chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="project-cat__panel projects-grid">
                {items.map((project) => (
                  <ProjectCard project={project} lang={lang} key={project.id} />
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function CertGrid({ items, modifier }: { items: Certification[]; modifier?: string }) {
  const { t } = useTranslation();
  return (
    <div className={"certifications-grid" + (modifier ? " certifications-grid--" + modifier : "")}>
      {items.map((cert) => (
        <div className="card cert-card" key={cert.id}>
          <div className="cert-card__head">
            <span className="cert-issuer">
              <IssuerIcon name={cert.issuerIcon} />
              <span>{cert.issuer}</span>
            </span>
            <span className="cert-card__dot" aria-hidden="true" />
          </div>
          <span className="cert-card__name">{cert.name}</span>
          <span className="cert-card__code">{cert.code}</span>
          <div className="cert-card__footer">
            <a className="text-link cert-card__verify-link" href={cert.verifyUrl} target="_blank" rel="noopener noreferrer">
              {t("certifications.verifyLabel")}
              <ArrowIcon />
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Credentials() {
  const { t } = useTranslation();
  const sorted = [...certifications].sort(byOrder);
  const active = sorted.filter((cert) => cert.status === "active");
  const primary = active.filter((cert) => cert.group !== "supporting");
  const supporting = active.filter((cert) => cert.group === "supporting");
  const retired = sorted.filter((cert) => cert.status === "retired");
  return (
    <section id="credentials">
      <div className="container">
        <h2 className="section-heading">{t("certifications.heading")}</h2>
        <p className="section-intro">{t("certifications.intro")}</p>
        <CertGrid items={primary} />
        {supporting.length > 0 && (
          <details className="credentials-more">
            <summary>{t("certifications.supportingHeading")}</summary>
            <CertGrid items={supporting} modifier="supporting" />
          </details>
        )}
        {retired.length > 0 && (
          <details className="credentials-more">
            <summary>{t("certifications.retiredHeading")}</summary>
            <CertGrid items={retired} modifier="retired" />
          </details>
        )}
      </div>
    </section>
  );
}

/**
 * The footer doubles as the contact section (#contact) and is the last node on
 * the page spine. `spine` draws the line into it (main page only, not the 404).
 */
export function Footer({ spine = false }: { spine?: boolean }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as LangCode;
  return (
    <footer id="contact" className={"footer" + (spine ? " footer--spine" : "")}>
      <div className="container">
        <h2 className="section-heading">{t("contact.heading")}</h2>
        <div className="footer__contact">
          <p className="contact__intro">{t("contact.intro")}</p>
          <div className="contact__links">
            <a className="contact__link" href={"mailto:" + profile.email}>
              <span className="contact__link-icon"><MailIcon /></span>
              <span>{profile.email}</span>
            </a>
            <a className="contact__link" href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">
              <span className="contact__link-icon"><LinkedinIcon /></span>
              <span>{t("contact.linkedin")}</span>
            </a>
            <a className="contact__link" href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
              <span className="contact__link-icon"><GithubIcon /></span>
              <span>{t("contact.github")}</span>
            </a>
          </div>
        </div>
        <div className="footer__bottom">
          <div className="footer__brand">
            <LogoMark uid="foot" className="footer__logo" />
            <div>
              <strong>{profile.name}</strong>
              <span>{t("hero.role")}</span>
            </div>
          </div>
          <p className="footer__copy">
            <span>
              © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {profile.name}
            </span>
            <span className="footer__legal">
              <a href={LEGAL_PATHS.impressum[lang]}>{t("legal.impressum")}</a>
              <a href={LEGAL_PATHS.datenschutz[lang]}>{t("legal.datenschutz")}</a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
