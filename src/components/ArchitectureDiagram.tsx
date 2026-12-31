import type { ReactNode } from "react";

export type Side = "t" | "b" | "l" | "r";

export type DiagramNode = {
  id: string;
  x: number;
  y: number;
  name: string;
  tech: string;
  /** Small pill under the node, for a short remark. */
  badge?: string;
  /** Colours the node by its role in a pipeline. */
  tone?: string;
};

/** `path` is [side of `from`, side of `to`, optional x (horizontal ends) or y (vertical ends) of the bend]. */
export type DiagramEdge = { from: string; to: string; label?: string; path: [Side, Side] | [Side, Side, number] };

/** What a node does when it is clicked: a link that also works without JavaScript, or just a handler. */
export type NodeAction = { href?: string; onOpen: () => void; label: string };

type Point = { x: number; y: number };

const RADIUS = 10;
const END_GAP = 3;

function anchor(node: DiagramNode, side: Side, w: number, h: number): Point {
  if (side === "t") return { x: node.x, y: node.y - h / 2 };
  if (side === "b") return { x: node.x, y: node.y + h / 2 };
  if (side === "l") return { x: node.x - w / 2, y: node.y };
  return { x: node.x + w / 2, y: node.y };
}

const horizontal = (side: Side) => side === "l" || side === "r";

/** Orthogonal route between two anchors: straight, one bend or two bends. */
function route(a: Point, b: Point, from: Side, to: Side, bend?: number): Point[] {
  if (horizontal(from) && horizontal(to)) {
    if (a.y === b.y) return [a, b];
    const mx = bend ?? (a.x + b.x) / 2;
    return [a, { x: mx, y: a.y }, { x: mx, y: b.y }, b];
  }
  if (!horizontal(from) && !horizontal(to)) {
    if (a.x === b.x) return [a, b];
    const my = bend ?? (a.y + b.y) / 2;
    return [a, { x: a.x, y: my }, { x: b.x, y: my }, b];
  }
  return horizontal(from) ? [a, { x: b.x, y: a.y }, b] : [a, { x: a.x, y: b.y }, b];
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Path with rounded corners, the last point pulled back a little so the arrow tip does not touch the box. */
function toPath(points: Point[]): string {
  const pts = points.map((p) => ({ ...p }));
  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const length = Math.hypot(last.x - prev.x, last.y - prev.y) || 1;
  last.x -= ((last.x - prev.x) / length) * END_GAP;
  last.y -= ((last.y - prev.y) / length) * END_GAP;
  let d = `M${round(pts[0].x)} ${round(pts[0].y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const inLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
    const outLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const r = Math.min(RADIUS, inLen / 2, outLen / 2);
    const ax = p1.x - ((p1.x - p0.x) / inLen) * r;
    const ay = p1.y - ((p1.y - p0.y) / inLen) * r;
    const bx = p1.x + ((p2.x - p1.x) / outLen) * r;
    const by = p1.y + ((p2.y - p1.y) / outLen) * r;
    d += `L${round(ax)} ${round(ay)}Q${round(p1.x)} ${round(p1.y)} ${round(bx)} ${round(by)}`;
  }
  d += `L${round(pts[pts.length - 1].x)} ${round(pts[pts.length - 1].y)}`;
  return d;
}

/** Midpoint of the longest segment: the label sits there, on a pill that hides the line behind it. */
function labelPoint(points: Point[]): Point {
  let best = { length: -1, x: 0, y: 0 };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length > best.length) best = { length, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  return { x: best.x, y: best.y };
}

const textWidth = (text: string, size: number) => Math.round(text.length * size * 0.56 + 14);

type Props = {
  id: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  box: { width: number; height: number };
  nodeWidth?: number;
  nodeHeight?: number;
  /** Horizontal stretch of the node positions, 1 keeps the layout as given. */
  spread?: number;
  label: string;
  /** Clickable nodes, by id. */
  action?: (id: string) => NodeAction | null;
  /** Rendered below the drawing on narrow screens, where it takes the diagram's place. */
  list?: ReactNode;
};

/** Inline-SVG architecture diagram with orthogonal edges and labels on pills. Wide screens only: narrow screens show `list`. */
export function ArchitectureDiagram({ id, nodes: laidOut, edges: laidOutEdges, box: laidOutBox, nodeWidth = 150, nodeHeight = 58, spread = 1, label, action, list }: Props) {
  // `spread` stretches the layout sideways, so edge labels fit between the boxes without hiding the arrows.
  const nodes = laidOut.map((n) => ({ ...n, x: Math.round(n.x * spread) }));
  const edges = laidOutEdges.map((e): DiagramEdge => {
    const [from, to, bend] = e.path;
    return bend !== undefined && horizontal(from) && horizontal(to) ? { ...e, path: [from, to, Math.round(bend * spread)] } : e;
  });
  const box = { ...laidOutBox, width: Math.round(laidOutBox.width * spread) };
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<string, DiagramNode>;
  const arrowId = `arch-arrow-${id}`;
  return (
    <>
      <svg className="homelab-diagram homelab-diagram--wide" viewBox={`0 0 ${box.width} ${box.height}`} role="group" aria-label={label}>
        <defs>
          <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M1 1.5L8.5 5L1 8.5z" className="homelab-diagram__arrow" />
          </marker>
        </defs>
        <g>
          {edges.map((edge) => {
            const from = byId[edge.from];
            const to = byId[edge.to];
            const [fs, ts, bend] = edge.path;
            const points = route(anchor(from, fs, nodeWidth, nodeHeight), anchor(to, ts, nodeWidth, nodeHeight), fs, ts, bend);
            return <path key={edge.from + edge.to} className="homelab-diagram__edge" d={toPath(points)} fill="none" markerEnd={`url(#${arrowId})`} />;
          })}
        </g>
        <g>
          {edges.map((edge) => {
            if (!edge.label) return null;
            const [fs, ts, bend] = edge.path;
            const points = route(anchor(byId[edge.from], fs, nodeWidth, nodeHeight), anchor(byId[edge.to], ts, nodeWidth, nodeHeight), fs, ts, bend);
            const p = labelPoint(points);
            const width = textWidth(edge.label, 12);
            return (
              <g key={edge.from + edge.to + "label"}>
                <rect className="homelab-diagram__pill" x={round(p.x - width / 2)} y={round(p.y - 10)} width={width} height={20} rx="10" />
                <text className="homelab-diagram__edge-label" x={round(p.x)} y={round(p.y)} textAnchor="middle" dominantBaseline="central">
                  {edge.label}
                </text>
              </g>
            );
          })}
        </g>
        {nodes.map((node) => {
          const x = node.x - nodeWidth / 2;
          const y = node.y - nodeHeight / 2;
          const body = (
            <>
              <rect className={`homelab-diagram__box${node.tone ? ` homelab-diagram__box--${node.tone}` : ""}`} x={x} y={y} width={nodeWidth} height={nodeHeight} rx="14" />
              <text className="homelab-diagram__name" x={node.x} y={node.y - 3} textAnchor="middle">
                {node.name}
              </text>
              <text className="homelab-diagram__tech" x={node.x} y={node.y + 15} textAnchor="middle">
                {node.tech}
              </text>
              {node.badge && (
                <g>
                  <rect className="homelab-diagram__badge" x={round(node.x - textWidth(node.badge, 11) / 2)} y={y + nodeHeight + 6} width={textWidth(node.badge, 11)} height={18} rx="9" />
                  <text className="homelab-diagram__badge-text" x={node.x} y={y + nodeHeight + 15} textAnchor="middle" dominantBaseline="central">
                    {node.badge}
                  </text>
                </g>
              )}
            </>
          );
          const act = action?.(node.id);
          if (!act) {
            return (
              <g key={node.id} className="homelab-diagram__node">
                {body}
              </g>
            );
          }
          const open = act.onOpen;
          return act.href ? (
            <a
              key={node.id}
              className="homelab-diagram__node homelab-diagram__node--link"
              href={act.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-haspopup="dialog"
              onClick={(event) => {
                event.preventDefault();
                open();
              }}
            >
              <title>{act.label}</title>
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
              <title>{act.label}</title>
              {body}
            </g>
          );
        })}
      </svg>
      {list}
    </>
  );
}
