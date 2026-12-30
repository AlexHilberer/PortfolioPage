import { renderToString } from "react-dom/server";
import { App, HomelabApp, ProjectApp, LegalApp, NotFoundApp } from "./App";
import { createI18n, locales } from "./i18n";
import type { LangCode, LegalPage, ProjectPageId } from "./i18n/config";
import { profile } from "./data/profile";

export function render(lang: LangCode): string {
  return renderToString(<App lang={lang} i18n={createI18n(lang)} />);
}

export function renderNotFound(lang: LangCode): string {
  return renderToString(<NotFoundApp lang={lang} i18n={createI18n(lang)} />);
}

export function renderLegal(lang: LangCode, page: LegalPage): string {
  return renderToString(<LegalApp lang={lang} i18n={createI18n(lang)} page={page} />);
}

export function renderHomelab(lang: LangCode): string {
  return renderToString(<HomelabApp lang={lang} i18n={createI18n(lang)} />);
}

export function renderProject(lang: LangCode, page: ProjectPageId): string {
  return renderToString(<ProjectApp lang={lang} i18n={createI18n(lang)} page={page} />);
}

export { legalContent } from "./content/legal";
export { locales, profile };
