import { I18nextProvider } from "react-i18next";
import { useReveal } from "./useReveal";
import { useSpine } from "./useSpine";
import { useIntro } from "./useIntro";
import { useUnderlines } from "./useUnderlines";
import type { i18n } from "i18next";
import { HOMELAB_PATHS, LEGAL_PATHS, PROJECT_PATHS, getLanguage, type LangCode, type LegalPage as LegalPageId, type ProjectPageId } from "./i18n/config";
import { Header } from "./components/Header";
import { NotFound } from "./components/NotFound";
import { LegalPage } from "./components/Legal";
import { HomelabPage } from "./components/HomelabPage";
import { ProjectPage } from "./components/ProjectPage";
import { About, Credentials, Footer, Hero, Projects, Work } from "./components/Sections";

export function App({ lang, i18n }: { lang: LangCode; i18n: i18n }) {
  useIntro();
  useReveal();
  useSpine();
  useUnderlines();
  return (
    <I18nextProvider i18n={i18n}>
      <Header lang={lang} />
      <main>
        {/* wave from the hero logo into the page spine; drawn by useSpine on wide screens */}
        <svg className="spine-link" aria-hidden="true" focusable="false">
          <path className="spine-link__track" />
          <path className="spine-link__fill" />
        </svg>
        <Hero lang={lang} />
        <About />
        <Work lang={lang} />
        <Projects lang={lang} />
        <Credentials />
      </main>
      <Footer spine />
    </I18nextProvider>
  );
}

/** Standalone 404 page: same header and footer as the site, language taken from the URL. */
export function NotFoundApp({ lang, i18n }: { lang: LangCode; i18n: i18n }) {
  useUnderlines();
  return (
    <I18nextProvider i18n={i18n}>
      <Header lang={lang} linkBase={getLanguage(lang).path} />
      <main>
        <NotFound lang={lang} />
      </main>
      <Footer />
    </I18nextProvider>
  );
}

/** Impressum / privacy page: site header and footer, language switch to the counterpart page. */
export function LegalApp({ lang, i18n, page }: { lang: LangCode; i18n: i18n; page: LegalPageId }) {
  useUnderlines();
  return (
    <I18nextProvider i18n={i18n}>
      <Header lang={lang} linkBase={getLanguage(lang).path} langPaths={LEGAL_PATHS[page]} />
      <main>
        <LegalPage lang={lang} page={page} />
      </main>
      <Footer spine />
    </I18nextProvider>
  );
}

/** Homelab detail page: site header and footer, language switch to the counterpart page. */
export function HomelabApp({ lang, i18n }: { lang: LangCode; i18n: i18n }) {
  useUnderlines();
  useSpine();
  useReveal();
  return (
    <I18nextProvider i18n={i18n}>
      <Header lang={lang} linkBase={getLanguage(lang).path} langPaths={HOMELAB_PATHS} current="projects" />
      <main>
        <HomelabPage lang={lang} />
      </main>
      <Footer spine />
    </I18nextProvider>
  );
}

/** Project detail page (case study): site header and footer, language switch to the counterpart page. */
export function ProjectApp({ lang, i18n, page }: { lang: LangCode; i18n: i18n; page: ProjectPageId }) {
  useUnderlines();
  useSpine();
  useReveal();
  return (
    <I18nextProvider i18n={i18n}>
      <Header lang={lang} linkBase={getLanguage(lang).path} langPaths={PROJECT_PATHS[page]} current="projects" />
      <main>
        <ProjectPage lang={lang} page={page} />
      </main>
      <Footer spine />
    </I18nextProvider>
  );
}
