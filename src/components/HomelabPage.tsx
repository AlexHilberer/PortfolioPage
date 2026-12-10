import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { getLanguage, type LangCode } from "../i18n/config";
import {
  homelabCertSteps,
  homelabComponents,
  homelabDecisions,
  homelabDeploySteps,
  homelabNodes,
  homelabRequestSteps,
  repoUrl
} from "../data/homelab";
import { ArrowIcon } from "./Icons";
import { HomelabDiagram } from "./HomelabDiagram";

function Steps({ group, steps }: { group: string; steps: readonly string[] }) {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  return (
    <ol className="flow-steps" style={{ "--n": steps.length } as CSSProperties}>
      {steps.map((step) => (
        <li key={step}>
          <strong>{tx(`homelab.${group}.steps.${step}.title`)}</strong>
          <span>{tx(`homelab.${group}.steps.${step}.text`)}</span>
        </li>
      ))}
    </ol>
  );
}

/** Detail page of the homelab project: diagram, components, request, certificate and deploy flows. */
export function HomelabPage({ lang }: { lang: LangCode }) {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  const repos = new Map(homelabNodes.map((node) => [node.id, node.repo]));
  return (
    <section className="homelab">
      <div className="container">
        <a className="homelab__back text-link" href={getLanguage(lang).path + "#projects"}>
          {t("homelab.back")}
        </a>
        <h1 className="section-heading">{t("homelab.title")}</h1>
        <p className="section-intro">{t("homelab.intro")}</p>
        <p className="homelab__scope">{t("homelab.scope")}</p>

        <h2 className="homelab__heading">{t("homelab.diagram.heading")}</h2>
        <p className="homelab__lead">{t("homelab.diagram.intro")}</p>
        <div className="homelab__diagram">
          <HomelabDiagram />
        </div>

        <h2 className="homelab__heading">{t("homelab.components.heading")}</h2>
        <div className="homelab-tiles">
          {homelabComponents.map((id) => {
            const repo = repos.get(id);
            return (
              <article className="project-entry homelab-tile" key={id}>
                <h3 className="project-entry__title">{tx(`homelab.nodes.${id}`)}</h3>
                <p className="project-entry__description">{tx(`homelab.components.${id}`)}</p>
                {repo ? (
                  <a className="text-link project-entry__link" href={repoUrl(repo)} target="_blank" rel="noopener noreferrer">
                    {t("projects.linkLabel")}
                    <ArrowIcon />
                  </a>
                ) : (
                  <span className="homelab-tile__private">{t("homelab.components.notPublic")}</span>
                )}
              </article>
            );
          })}
        </div>

        <h2 className="homelab__heading">{t("homelab.request.heading")}</h2>
        <Steps group="request" steps={homelabRequestSteps} />

        <h2 className="homelab__heading">{t("homelab.certs.heading")}</h2>
        <p className="homelab__lead">{t("homelab.certs.intro")}</p>
        <Steps group="certs" steps={homelabCertSteps} />
        <p className="homelab__note">{t("homelab.certs.note")}</p>

        <h2 className="homelab__heading">{t("homelab.deploy.heading")}</h2>
        <Steps group="deploy" steps={homelabDeploySteps} />

        <h2 className="homelab__heading">{t("homelab.decisions.heading")}</h2>
        <ul className="project-entry__highlights homelab__decisions">
          {homelabDecisions.map((id) => (
            <li key={id}>
              <strong>{tx(`homelab.decisions.items.${id}.title`)}</strong> {tx(`homelab.decisions.items.${id}.text`)}
            </li>
          ))}
        </ul>

        <h2 className="homelab__heading">{t("homelab.limits.heading")}</h2>
        <p className="homelab__lead">{t("homelab.limits.text")}</p>
      </div>
    </section>
  );
}
