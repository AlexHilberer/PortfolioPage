import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  NODE_HEIGHT,
  NODE_WIDTH,
  PORTRAIT_NODE_HEIGHT,
  PORTRAIT_NODE_WIDTH,
  homelabComponents,
  homelabDuties,
  homelabEdges,
  homelabNodes,
  repoUrl,
  type HomelabNodeId
} from "../data/homelab";
import { ArrowIcon } from "./Icons";
import { HomelabMini } from "./HomelabMini";

const ARROW_GAP = 5;

type Layout = {
  name: "wide" | "portrait";
  box: { width: number; height: number };
  nodeWidth: number;
  nodeHeight: number;
  pos: (node: (typeof homelabNodes)[number]) => { x: number; y: number };
};

const LAYOUTS: Layout[] = [
  { name: "wide", box: { width: 990, height: 560 }, nodeWidth: NODE_WIDTH, nodeHeight: NODE_HEIGHT, pos: (n) => ({ x: n.x, y: n.y }) },
  {
    name: "portrait",
    box: { width: 360, height: 520 },
    nodeWidth: PORTRAIT_NODE_WIDTH,
    nodeHeight: PORTRAIT_NODE_HEIGHT,
    pos: (n) => ({ x: n.px, y: n.py })
  }
];

const byId = Object.fromEntries(homelabNodes.map((node) => [node.id, node])) as Record<
  HomelabNodeId,
  (typeof homelabNodes)[number]
>;

/** Distance from a node centre to its border along the direction (dx, dy). */
function borderDistance(layout: Layout, dx: number, dy: number): number {
  const tx = dx === 0 ? Infinity : layout.nodeWidth / 2 / Math.abs(dx);
  const ty = dy === 0 ? Infinity : layout.nodeHeight / 2 / Math.abs(dy);
  return Math.min(tx, ty);
}

const round = (value: number) => Math.round(value * 10) / 10;

function edgeGeometry(layout: Layout, from: HomelabNodeId, to: HomelabNodeId) {
  const a = layout.pos(byId[from]);
  const b = layout.pos(byId[to]);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const t = borderDistance(layout, dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const x1 = a.x + dx * t + ux * ARROW_GAP;
  const y1 = a.y + dy * t + uy * ARROW_GAP;
  const x2 = b.x - dx * t - ux * ARROW_GAP;
  const y2 = b.y - dy * t - uy * ARROW_GAP;
  return {
    x1: round(x1),
    y1: round(y1),
    x2: round(x2),
    y2: round(y2),
    mx: round((x1 + x2) / 2),
    my: round((y1 + y2) / 2)
  };
}

const isComponent = (id: string): id is HomelabNodeId => homelabComponents.includes(id as HomelabNodeId);

function DiagramSvg({ layout, onOpen }: { layout: Layout; onOpen: (id: HomelabNodeId) => void }) {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  const arrowId = `homelab-arrow-${layout.name}`;
  return (
    <svg
      className={`homelab-diagram homelab-diagram--${layout.name}`}
      viewBox={`0 0 ${layout.box.width} ${layout.box.height}`}
      role="group"
      aria-label={t("homelab.diagram.label")}
    >
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.5L8.5 5L1 8.5z" className="homelab-diagram__arrow" />
        </marker>
      </defs>
      <g className="homelab-diagram__edges">
        {homelabEdges.map((edge) => {
          const g = edgeGeometry(layout, edge.from, edge.to);
          return (
            <g key={edge.from + edge.to}>
              <line className="homelab-diagram__edge" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} markerEnd={`url(#${arrowId})`} />
              {edge.label && (
                <text className="homelab-diagram__edge-label" x={g.mx} y={g.my} textAnchor="middle" dominantBaseline="middle">
                  {tx(`homelab.edges.${edge.label}`)}
                </text>
              )}
            </g>
          );
        })}
      </g>
      {homelabNodes.map((node) => {
        const { x: cx, y: cy } = layout.pos(node);
        const x = cx - layout.nodeWidth / 2;
        const y = cy - layout.nodeHeight / 2;
        const body = (
          <>
            <rect className="homelab-diagram__box" x={x} y={y} width={layout.nodeWidth} height={layout.nodeHeight} rx="14" />
            <text className="homelab-diagram__name" x={cx} y={cy - 4} textAnchor="middle">
              {tx(`homelab.nodes.${node.id}`)}
            </text>
            <text className="homelab-diagram__tech" x={cx} y={cy + 15} textAnchor="middle">
              {node.tech}
            </text>
          </>
        );
        if (!isComponent(node.id)) {
          return (
            <g key={node.id} className="homelab-diagram__node">
              {body}
            </g>
          );
        }
        const label = `${tx(`homelab.nodes.${node.id}`)}: ${t("homelab.diagram.showDetails")}`;
        const open = () => onOpen(node.id);
        // With a public repository the node stays a real link, so it also works without JavaScript.
        return node.repo ? (
          <a
            key={node.id}
            className="homelab-diagram__node homelab-diagram__node--link"
            href={repoUrl(node.repo)}
            target="_blank"
            rel="noopener noreferrer"
            aria-haspopup="dialog"
            onClick={(event) => {
              event.preventDefault();
              open();
            }}
          >
            <title>{label}</title>
            {body}
          </a>
        ) : (
          <g
            key={node.id}
            className="homelab-diagram__node homelab-diagram__node--link"
            role="button"
            tabIndex={0}
            aria-haspopup="dialog"
            onClick={open}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                open();
              }
            }}
          >
            <title>{label}</title>
            {body}
          </g>
        );
      })}
    </svg>
  );
}

/** Architecture overview as inline SVG, in a wide and a portrait layout (CSS shows one), with a popup per component. Generic on purpose: no addresses, ports or internal host names. */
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

  return (
    <>
      {LAYOUTS.map((layout) => (
        <DiagramSvg key={layout.name} layout={layout} onOpen={open} />
      ))}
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
