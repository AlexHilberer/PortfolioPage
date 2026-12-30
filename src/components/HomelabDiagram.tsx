import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  BOX,
  NODE_HEIGHT,
  NODE_WIDTH,
  homelabComponents,
  homelabDuties,
  homelabEdges,
  homelabGroups,
  homelabNodes,
  repoUrl,
  type HomelabNodeId
} from "../data/homelab";
import { ArchitectureDiagram, type NodeAction } from "./ArchitectureDiagram";
import { ArrowIcon } from "./Icons";
import { HomelabMini } from "./HomelabMini";

const byId = Object.fromEntries(homelabNodes.map((node) => [node.id, node])) as Record<HomelabNodeId, (typeof homelabNodes)[number]>;

const isComponent = (id: string): id is HomelabNodeId => homelabComponents.includes(id as HomelabNodeId);

/** Architecture overview as inline SVG, (a list by group on narrow screens), with a popup per component. Generic on purpose: no addresses, ports or internal host names. */
export function HomelabDiagram() {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  const [openId, setOpenId] = useState<HomelabNodeId | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const node = openId ? byId[openId] : null;

  const open = useCallback((id: HomelabNodeId) => {
    setOpenId(id);
    window.history.replaceState(null, "", "#" + id);
  }, []);
  const close = useCallback(() => {
    setOpenId(null);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  // /homelab/#proxy opens the popup of that component.
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (isComponent(id)) setOpenId(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (openId && !element.open) element.showModal();
    if (!openId && element.open) element.close();
  }, [openId]);

  const nodes = homelabNodes.map((n) => ({
    id: n.id,
    x: n.x,
    y: n.y,
    name: tx(`homelab.nodes.${n.id}`),
    tech: n.tech,
    badge: n.clientUse ? t("homelab.diagram.clientUse") : undefined
  }));
  const edges = homelabEdges.map((e) => ({ from: e.from, to: e.to, path: e.path, label: e.label ? tx(`homelab.edges.${e.label}`) : undefined }));
  const action = (id: string): NodeAction | null => {
    if (!isComponent(id)) return null;
    const repo = byId[id].repo;
    return { href: repo ? repoUrl(repo) : undefined, onOpen: () => open(id), label: `${tx(`homelab.nodes.${id}`)}: ${t("homelab.diagram.showDetails")}` };
  };
  const list = (
    <div className="arch-list">
      {homelabGroups.map((group) => (
        <div key={group.id} className="arch-list__group">
          <h3 className="arch-list__title">{tx(`homelab.diagram.groups.${group.id}`)}</h3>
          <ul>
            {group.nodes.map((id) => {
              const inner = (
                <>
                  <span className="arch-list__name">{tx(`homelab.nodes.${id}`)}</span>
                  <span className="arch-list__tech">{byId[id].tech}</span>
                </>
              );
              return (
                <li key={id}>
                  {isComponent(id) ? (
                    <button type="button" className="arch-list__item arch-list__item--link" onClick={() => open(id)}>
                      {inner}
                    </button>
                  ) : (
                    <span className="arch-list__item">{inner}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <ArchitectureDiagram
        id="homelab"
        nodes={nodes}
        edges={edges}
        box={BOX}
        nodeWidth={NODE_WIDTH}
        nodeHeight={NODE_HEIGHT}
        label={t("homelab.diagram.label")}
        action={action}
        list={list}
      />
      <dialog
        ref={dialog}
        className="homelab-popup"
        aria-labelledby="homelab-popup-title"
        onClose={close}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {node && (
          <div className="homelab-popup__card">
            <button className="homelab-popup__close" type="button" aria-label={t("homelab.diagram.close")} onClick={close}>
              <svg viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 2L12 12M12 2L2 12" fill="none" />
              </svg>
            </button>
            <h3 className="homelab-popup__title" id="homelab-popup-title">
              {tx(`homelab.nodes.${node.id}`)}
            </h3>
            <p className="homelab-popup__tech">{node.tech}</p>
            <HomelabMini id={node.id} tech={node.tech} />
            <p className="homelab-popup__text">{tx(`homelab.components.${node.id}`)}</p>
            <h4 className="homelab-popup__duties-title">{t("homelab.duties.label")}</h4>
            <ul className="homelab-popup__duties">
              {homelabDuties.map((key) => (
                <li key={key}>{tx(`homelab.duties.${node.id}.${key}`)}</li>
              ))}
            </ul>
            {node.repo ? (
              <a className="text-link" href={repoUrl(node.repo)} target="_blank" rel="noopener noreferrer">
                {t("projects.linkLabel")}
                <ArrowIcon />
              </a>
            ) : (
              <span className="homelab-popup__private">{t("homelab.components.notPublic")}</span>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
