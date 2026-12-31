import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { cases, type CaseDiagram, type CaseRow, type CaseStudy, type Kind } from "../data/cases";
import type { CaseChart, CaseMatrix } from "../data/cases/types";
import { getLanguage, type LangCode, type ProjectPageId } from "../i18n/config";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { ArrowIcon } from "./Icons";

const GITHUB = "https://github.com/AlexHilberer/";

type Tx = (key: string) => string;

/** Legend swatch: the same SVG classes as the diagram boxes, so the legend can never drift from the drawing. */
function Swatch({ kind }: { kind: Kind }) {
  return (
    <svg className="case-swatch" width="26" height="16" viewBox="0 0 26 16" aria-hidden="true">
      <rect className={`homelab-diagram__box homelab-diagram__box--${kind}`} x="1.5" y="1.5" width="23" height="13" rx="4" />
    </svg>
  );
}

function Legend({ kinds, tx }: { kinds: Kind[]; tx: Tx }) {
  return (
    <ul className="case-legend">
      {kinds.map((kind) => (
        <li key={kind}>
          <Swatch kind={kind} />
          {tx(`cases.common.kinds.${kind}`)}
        </li>
      ))}
    </ul>
  );
}

/** Narrow screens: the diagram as a vertical flow, one card per node with its outgoing connections. */
function FlowList({ diagram, base, tx }: { diagram: CaseDiagram; base: string; tx: Tx }) {
  const byId = Object.fromEntries(diagram.nodes.map((n) => [n.id, n]));
  return (
    <div className="arch-flow">
      {diagram.groups.map((group) => (
        <div key={group.id} className="arch-flow__group">
          <h4 className="arch-list__title">{tx(`${base}.groups.${group.id}`)}</h4>
          <ol>
            {group.nodes.map((id) => {
              const out = diagram.edges.filter((e) => e.from === id);
              return (
                <li key={id} className={`arch-flow__node arch-flow__node--${byId[id].kind}`}>
                  <span className="arch-list__name">{tx(`${base}.nodes.${id}`)}</span>
                  <span className="arch-list__tech">{byId[id].tech}</span>
                  {out.map((e) => (
                    <span key={e.to} className="arch-flow__out">
                      {e.label ? `${tx(`${base}.edges.${e.label}`)} ` : ""}
                      {"\u2192"} {tx(`${base}.nodes.${e.to}`)}
                    </span>
                  ))}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}

function Diagram({ study, diagram, tx }: { study: CaseStudy; diagram: CaseDiagram; tx: Tx }) {
  const base = `cases.${study.id}`;
  const nodes = diagram.nodes.map((n) => ({ id: n.id, x: n.x, y: n.y, tech: n.tech, tone: n.kind, name: tx(`${base}.nodes.${n.id}`) }));
  const edges = diagram.edges.map((e) => ({ from: e.from, to: e.to, path: e.path, label: e.label ? tx(`${base}.edges.${e.label}`) : undefined }));
  return (
    <div className="case-diagram">
      <h3 className="case-sub">{tx(`${base}.diagrams.${diagram.id}.title`)}</h3>
      <div className="homelab__diagram">
        <ArchitectureDiagram
          id={`${study.id}-${diagram.id}`}
          nodes={nodes}
          edges={edges}
          box={diagram.box}
          spread={1.15}
          label={tx(`${base}.diagrams.${diagram.id}.label`)}
          list={<FlowList diagram={diagram} base={base} tx={tx} />}
        />
      </div>
      <Legend kinds={diagram.legend} tx={tx} />
    </div>
  );
}

function Plot({ rows, ns, seriesA, seriesB, tx }: { rows: CaseRow[]; ns: string; seriesA: string; seriesB: string; tx: Tx }) {
  return (
    <div className="case-plot">
      <div className="case-plot__legend" aria-hidden="true">
        <span className="case-plot__key case-plot__key--a">{seriesA}</span>
        <span className="case-plot__key case-plot__key--b">{seriesB}</span>
      </div>
      <ul>
        {rows.map((row) => (
          <li key={row.id} className="case-plot__row">
            <span className="case-plot__label">{tx(`${ns}.${row.id}`)}</span>
            <span className="case-plot__bars">
              {([["a", row.a, seriesA], ["b", row.b, seriesB]] as const).map(([key, value, name]) => (
                <span key={key} className="case-plot__line">
                  <span className="case-plot__track" role="img" aria-label={`${name}: ${value.toFixed(2)}`}>
                    <span className={`case-plot__fill case-plot__fill--${key}`} style={{ width: `${Math.round(value * 100)}%` }} />
                  </span>
                  <span className="case-plot__value">{value.toFixed(2)}</span>
                </span>
              ))}
            </span>
            <span className={`case-verdict case-verdict--${row.verdict}`}>{tx(`cases.common.verdict.${row.verdict}`)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chart({ chart, base, tx }: { chart: CaseChart; base: string; tx: Tx }) {
  return (
    <div className="case-chart">
      <h3 className="case-sub">{tx(`${base}.charts.${chart.id}.title`)}</h3>
      <ul>
        {chart.rows.map((row) => {
          const max = row.max ?? Math.max(...chart.rows.map((r) => r.value));
          return (
            <li key={row.id} className="case-chart__row">
              <span className="case-chart__label">{tx(`${base}.charts.${chart.id}.rows.${row.id}`)}</span>
              <span className="case-chart__track">
                <span className="case-chart__fill" style={{ width: `${Math.round((row.value / max) * 100)}%` }} />
              </span>
              <span className="case-chart__value">{row.value.toLocaleString("en-US")}{chart.unit ?? ""}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Matrix({ matrix, base, tx }: { matrix: CaseMatrix; base: string; tx: Tx }) {
  return (
    <div className="case-chart">
      <h3 className="case-sub">{tx(`${base}.matrices.${matrix.id}.title`)}</h3>
      <table className="case-matrix">
        <thead>
          <tr>
            <th />
            {matrix.cols.map((col) => (
              <th key={col}>{tx(`${base}.matrices.${matrix.id}.cols.${col}`)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{tx(`${base}.matrices.${matrix.id}.rows.${row.id}`)}</th>
              {row.cells.map((cell, i) => (
                <td key={i}>
                  <span className={`case-cell case-cell--${cell}`}>{tx(`cases.common.cell.${cell}`)}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Case({ study, lang }: { study: CaseStudy; lang: LangCode }) {
  const { t } = useTranslation();
  const tx: Tx = (key) => t(key as never) as string;
  const base = `cases.${study.id}`;
  const evaluated = Boolean(study.results);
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

        <h2 className="homelab__heading">{tx("cases.common.architecture")}</h2>
        {study.diagrams.map((diagram) => (
          <Diagram key={diagram.id} study={study} diagram={diagram} tx={tx} />
        ))}

        {study.pipelines && (
          <>
            <h2 className="homelab__heading">{tx("cases.common.pipelines")}</h2>
            {study.pipelines.map((pipeline) => (
              <div key={pipeline.id} className="case-pipeline">
                <h3 className="case-sub">{tx(`${base}.pipelines.${pipeline.id}.title`)}</h3>
                <ol className="flow-steps" style={{ "--n": pipeline.steps.length } as CSSProperties}>
                  {pipeline.steps.map((step) => (
                    <li key={step.id}>
                      <div className="flow-steps__card">
                        <span className={`case-kind case-kind--${step.kind}`}>{tx(`cases.common.kinds.${step.kind}`)}</span>
                        <strong>{tx(`${base}.pipelines.${pipeline.id}.steps.${step.id}.title`)}</strong>
                        <span>{tx(`${base}.pipelines.${pipeline.id}.steps.${step.id}.text`)}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </>
        )}

        {(study.charts || study.matrices) && (
          <>
            <h2 className="homelab__heading">{tx("cases.common.insights")}</h2>
            <div className="case-charts">
              {study.matrices?.map((m) => <Matrix key={m.id} matrix={m} base={base} tx={tx} />)}
              {study.charts?.map((c) => <Chart key={c.id} chart={c} base={base} tx={tx} />)}
            </div>
          </>
        )}

        {evaluated && study.results && (
          <>
            <h2 className="homelab__heading">{tx("cases.common.evaluation")}</h2>
            <ul className="case-facts">
              {(["reference", "split", "band"] as const).map((key) => (
                <li key={key}>{tx(`${base}.eval.facts.${key}`)}</li>
              ))}
            </ul>
            <h3 className="case-sub">{tx(`${base}.eval.resultsHeading`)}</h3>
            <Plot rows={study.results} ns={`${base}.eval.results`} seriesA={tx(`${base}.eval.seriesBefore`)} seriesB={tx(`${base}.eval.seriesAfter`)} tx={tx} />
            {study.compare && (
              <>
                <h3 className="case-sub">{tx(`${base}.eval.compare.heading`)}</h3>
                <Plot rows={study.compare.rows} ns={`${base}.eval.compare.rows`} seriesA={tx(`${base}.eval.compare.seriesA`)} seriesB={tx(`${base}.eval.compare.seriesB`)} tx={tx} />
                <p className="case-callout">{tx(`${base}.eval.compare.verdict`)}</p>
              </>
            )}
          </>
        )}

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

/** Detail page of a project: how the application works as drawings, then data and results, with the evaluation as the smaller part. */
export function ProjectPage({ lang, page }: { lang: LangCode; page: ProjectPageId }) {
  return <Case study={cases[page]} lang={lang} />;
}
