import { useTranslation } from "react-i18next";
import { cases, type CaseRow, type CaseStudy, type Kind } from "../data/cases";
import { getLanguage, type LangCode, type ProjectPageId } from "../i18n/config";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { ArrowIcon } from "./Icons";

const GITHUB = "https://github.com/AlexHilberer/";
const KINDS: Kind[] = ["rule", "model", "check", "human", "data"];

function Bars({ rows, ns, seriesA, seriesB }: { rows: CaseRow[]; ns: string; seriesA: string; seriesB: string }) {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  return (
    <div className="case-bars">
      <div className="case-bars__legend" aria-hidden="true">
        <span className="case-bars__key case-bars__key--a">{seriesA}</span>
        <span className="case-bars__key case-bars__key--b">{seriesB}</span>
      </div>
      <ul>
        {rows.map((row) => (
          <li key={row.id} className="case-bars__row">
            <div className="case-bars__head">
              <strong>{tx(`${ns}.${row.id}.label`)}</strong>
              <span className={`case-verdict case-verdict--${row.verdict}`}>{t(`cases.common.verdict.${row.verdict}`)}</span>
            </div>
            {([["a", row.a, seriesA], ["b", row.b, seriesB]] as const).map(([key, value, name]) => (
              <div key={key} className="case-bars__line">
                <span className="case-bars__bar-label">{name}</span>
                <span className="case-bars__track" role="img" aria-label={`${name}: ${value.toFixed(2)}`}>
                  <span className={`case-bars__fill case-bars__fill--${key}`} style={{ width: `${Math.round(value * 100)}%` }} />
                </span>
                <span className="case-bars__value">{value.toFixed(2)}</span>
              </div>
            ))}
            <p className="case-bars__note">{tx(`${ns}.${row.id}.note`)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Case({ study, lang }: { study: CaseStudy; lang: LangCode }) {
  const { t, i18n } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  const base = `cases.${study.id}`;
  const nodes = study.nodes.map((n) => ({ id: n.id, x: n.x, y: n.y, tech: n.tech, tone: n.kind, name: tx(`${base}.nodes.${n.id}`) }));
  const edges = study.edges.map((e) => ({ from: e.from, to: e.to, path: e.path, label: e.label ? tx(`${base}.edges.${e.label}`) : undefined }));
  const byId = Object.fromEntries(study.nodes.map((n) => [n.id, n]));
  const list = (
    <div className="arch-list">
      {study.groups.map((group) => (
        <div key={group.id} className="arch-list__group">
          <h3 className="arch-list__title">{tx(`${base}.groups.${group.id}`)}</h3>
          <ul>
            {group.nodes.map((id) => (
              <li key={id}>
                <span className={`arch-list__item arch-list__item--${byId[id].kind}`}>
                  <span className="arch-list__name">{tx(`${base}.nodes.${id}`)}</span>
                  <span className="arch-list__tech">{byId[id].tech}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
  return (
    <section className="homelab case">
      <div className="container">
        <a className="homelab__back text-link" href={getLanguage(lang).path + "#projects"}>
          {t("homelab.back")}
        </a>
        <h1 className="section-heading">{tx(`${base}.title`)}</h1>
        <p className="section-intro">{tx(`${base}.intro`)}</p>
        <p>
          <a className="text-link" href={GITHUB + study.repo} target="_blank" rel="noopener noreferrer">
            {t("projects.linkLabel")}
            <ArrowIcon />
          </a>
        </p>

        <ul className="case-stats">
          {study.stats.map((stat) => (
            <li key={stat.id}>
              <strong>{stat.value}</strong>
              <span>{tx(`${base}.stats.${stat.id}`)}</span>
            </li>
          ))}
        </ul>

        <h2 className="homelab__heading">{t("cases.common.architecture")}</h2>
        <p className="homelab__lead">{tx(`${base}.diagram.intro`)}</p>
        <div className="homelab__diagram">
          <ArchitectureDiagram id={study.id} nodes={nodes} edges={edges} box={study.box} label={tx(`${base}.diagram.label`)} list={list} />
        </div>
        <ul className="case-legend">
          {KINDS.map((kind) => (
            <li key={kind}>
              <span className={`case-legend__swatch case-legend__swatch--${kind}`} />
              {t(`cases.common.kinds.${kind}`)}
            </li>
          ))}
        </ul>

        <h2 className="homelab__heading">{t("cases.common.pipelines")}</h2>
        {study.pipelines.map((pipeline) => (
          <div key={pipeline.id} className="case-pipeline">
            <h3>{tx(`${base}.pipelines.${pipeline.id}.title`)}</h3>
            <p className="homelab__lead">{tx(`${base}.pipelines.${pipeline.id}.text`)}</p>
            <ol className="flow-steps" style={{ "--n": pipeline.steps.length } as React.CSSProperties}>
              {pipeline.steps.map((step) => (
                <li key={step.id}>
                  <div className="flow-steps__card">
                    <span className={`case-kind case-kind--${step.kind}`}>{t(`cases.common.kinds.${step.kind}`)}</span>
                    <strong>{tx(`${base}.pipelines.${pipeline.id}.steps.${step.id}.title`)}</strong>
                    <span>{tx(`${base}.pipelines.${pipeline.id}.steps.${step.id}.text`)}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))}

        <h2 className="homelab__heading">{t("cases.common.evaluation")}</h2>
        <p className="homelab__lead">{tx(`${base}.eval.intro`)}</p>
        <ul className="project-entry__highlights homelab__decisions">
          {(["reference", "split", "band"] as const).map((key) => (
            <li key={key}>
              <strong>{tx(`${base}.eval.approach.${key}.title`)}</strong> {tx(`${base}.eval.approach.${key}.text`)}
            </li>
          ))}
        </ul>

        <h3 className="case-sub">{tx(`${base}.eval.resultsHeading`)}</h3>
        <Bars rows={study.results} ns={`${base}.eval.results`} seriesA={tx(`${base}.eval.seriesBefore`)} seriesB={tx(`${base}.eval.seriesAfter`)} />

        {study.compare && (
          <>
            <h3 className="case-sub">{tx(`${base}.eval.compare.heading`)}</h3>
            <p className="homelab__lead">{tx(`${base}.eval.compare.text`)}</p>
            <Bars rows={study.compare.rows} ns={`${base}.eval.compare.rows`} seriesA={tx(`${base}.eval.compare.seriesA`)} seriesB={tx(`${base}.eval.compare.seriesB`)} />
            <p className="case-callout">{tx(`${base}.eval.compare.verdict`)}</p>
          </>
        )}

        <h3 className="case-sub">{i18n.exists(`${base}.eval.rejectedHeading`) ? tx(`${base}.eval.rejectedHeading`) : t("cases.common.rejected")}</h3>
        <ul className="project-entry__highlights homelab__decisions">
          {study.rejected.map((id) => (
            <li key={id}>
              <strong>{tx(`${base}.eval.rejected.${id}.title`)}</strong> {tx(`${base}.eval.rejected.${id}.text`)}
            </li>
          ))}
        </ul>
        <h3 className="case-sub">{t("cases.common.limits")}</h3>
        <p className="homelab__lead">{tx(`${base}.eval.limits`)}</p>
        <p className="case-links">
          {study.docs.map((doc) => (
            <a key={doc.id} className="text-link" href={`${GITHUB}${study.repo}/blob/main/${doc.path}`} target="_blank" rel="noopener noreferrer">
              {tx(`cases.common.docs.${doc.id}`)}
              <ArrowIcon />
            </a>
          ))}
        </p>
      </div>
    </section>
  );
}

/** Detail page of a project: application architecture and data flow with the model steps marked, then the evaluation. */
export function ProjectPage({ lang, page }: { lang: LangCode; page: ProjectPageId }) {
  const study = cases[page];
  if (!study) return null;
  return <Case study={study} lang={lang} />;
}
