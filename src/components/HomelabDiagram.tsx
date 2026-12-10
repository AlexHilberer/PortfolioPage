import { useTranslation } from "react-i18next";
import {
  NODE_HEIGHT,
  NODE_WIDTH,
  homelabEdges,
  homelabNodes,
  repoUrl,
  type HomelabNodeId
} from "../data/homelab";

const BOX = { width: 990, height: 460 };
const ARROW_GAP = 5;

const byId = Object.fromEntries(homelabNodes.map((node) => [node.id, node])) as Record<
  HomelabNodeId,
  (typeof homelabNodes)[number]
>;

/** Distance from a node centre to its border along the direction (dx, dy). */
function borderDistance(dx: number, dy: number): number {
  const tx = dx === 0 ? Infinity : NODE_WIDTH / 2 / Math.abs(dx);
  const ty = dy === 0 ? Infinity : NODE_HEIGHT / 2 / Math.abs(dy);
  return Math.min(tx, ty);
}

const round = (value: number) => Math.round(value * 10) / 10;

function edgeGeometry(from: HomelabNodeId, to: HomelabNodeId) {
  const a = byId[from];
  const b = byId[to];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const startT = borderDistance(dx, dy);
  const endT = borderDistance(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const x1 = a.x + dx * startT + ux * ARROW_GAP;
  const y1 = a.y + dy * startT + uy * ARROW_GAP;
  const x2 = b.x - dx * endT - ux * ARROW_GAP;
  const y2 = b.y - dy * endT - uy * ARROW_GAP;
  return {
    x1: round(x1),
    y1: round(y1),
    x2: round(x2),
    y2: round(y2),
    mx: round((x1 + x2) / 2),
    my: round((y1 + y2) / 2)
  };
}

/** Architecture overview as inline SVG. Generic on purpose: no addresses, ports or internal host names. */
export function HomelabDiagram() {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  return (
    <>
    <ul className="homelab-chain">
      {homelabNodes.map((node) => (
        <li key={node.id}>
          <strong>{tx(`homelab.nodes.${node.id}`)}</strong>
          <span>{node.tech}</span>
        </li>
      ))}
    </ul>
    <svg
      className="homelab-diagram"
      viewBox={`0 0 ${BOX.width} ${BOX.height}`}
      role="group"
      aria-label={t("homelab.diagram.label")}
    >
      <defs>
        <marker id="homelab-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.5L8.5 5L1 8.5z" className="homelab-diagram__arrow" />
        </marker>
      </defs>
      <g className="homelab-diagram__edges">
        {homelabEdges.map((edge) => {
          const g = edgeGeometry(edge.from, edge.to);
          return (
            <g key={edge.from + edge.to}>
              <line className="homelab-diagram__edge" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} markerEnd="url(#homelab-arrow)" />
              <text className="homelab-diagram__edge-label" x={g.mx} y={g.my} textAnchor="middle" dominantBaseline="middle">
                {tx(`homelab.edges.${edge.label}`)}
              </text>
            </g>
          );
        })}
      </g>
      {homelabNodes.map((node) => {
        const x = node.x - NODE_WIDTH / 2;
        const y = node.y - NODE_HEIGHT / 2;
        const body = (
          <>
            <rect className="homelab-diagram__box" x={x} y={y} width={NODE_WIDTH} height={NODE_HEIGHT} rx="14" />
            <text className="homelab-diagram__name" x={node.x} y={node.y - 4} textAnchor="middle">
              {tx(`homelab.nodes.${node.id}`)}
            </text>
            <text className="homelab-diagram__tech" x={node.x} y={node.y + 16} textAnchor="middle">
              {node.tech}
            </text>
          </>
        );
        return node.repo ? (
          <a
            key={node.id}
            className="homelab-diagram__node homelab-diagram__node--link"
            href={repoUrl(node.repo)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <title>{`${tx(`homelab.nodes.${node.id}`)}: ${t("homelab.diagram.openRepo")}`}</title>
            {body}
          </a>
        ) : (
          <g key={node.id} className="homelab-diagram__node">
            {body}
          </g>
        );
      })}
    </svg>
    </>
  );
}
