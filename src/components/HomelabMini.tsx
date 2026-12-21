import { useId } from "react";
import { useTranslation } from "react-i18next";
import { homelabMini, type HomelabNodeId } from "../data/homelab";

const WIDTH = 480;
const BOX_W = 148;
const BOX_H = 52;
const GAP = 12;
const CENTER_W = 136;
const CENTER_H = 64;
const MAX_CHARS = 18;

/** Greedy wrap into at most two lines, so labels stay inside their box. */
function wrap(text: string): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (line && (line + " " + word).length > MAX_CHARS) {
      lines.push(line);
      line = word;
    } else {
      line = line ? line + " " + word : word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function Label({ x, y, text, className }: { x: number; y: number; text: string; className: string }) {
  const lines = wrap(text);
  const first = y - (lines.length - 1) * 8 + 5;
  return (
    <text className={className} x={x} textAnchor="middle">
      {lines.map((line, index) => (
        <tspan key={index} x={x} y={first + index * 16}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** Small architecture sketch inside the component popup: callers on the left, the component in the middle, what it uses on the right. */
export function HomelabMini({ id, tech }: { id: HomelabNodeId; tech: string }) {
  const { t } = useTranslation();
  const tx = (key: string) => t(key as never) as string;
  const markerId = "mini-arrow-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const mini = homelabMini[id];
  if (!mini) return null;

  const rows = Math.max(mini.in.length, mini.out.length);
  const height = Math.max(rows * BOX_H + (rows - 1) * GAP, CENTER_H);
  const centerX = (WIDTH - CENTER_W) / 2;
  const centerY = (height - CENTER_H) / 2;
  const column = (count: number) => {
    const total = count * BOX_H + (count - 1) * GAP;
    const top = (height - total) / 2;
    return Array.from({ length: count }, (_, index) => top + index * (BOX_H + GAP));
  };
  const leftTops = column(mini.in.length);
  const rightTops = column(mini.out.length);
  const leftTexts = mini.in.map((key) => tx(`homelab.mini.${id}.in.${key}`));
  const rightTexts = mini.out.map((key) => tx(`homelab.mini.${id}.out.${key}`));
  const name = tx(`homelab.nodes.${id}`);
  const description = `${leftTexts.join(", ")} → ${name} → ${rightTexts.join(", ")}`;

  return (
    <svg className="homelab-mini" viewBox={`0 0 ${WIDTH} ${height}`} role="img" aria-label={description}>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.5L8.5 5L1 8.5z" className="homelab-diagram__arrow" />
        </marker>
      </defs>
      {leftTops.map((top, index) => (
        <line
          key={"l" + index}
          className="homelab-mini__edge"
          x1={BOX_W + 4}
          y1={top + BOX_H / 2}
          x2={centerX - 4}
          y2={centerY + CENTER_H / 2}
          markerEnd={`url(#${markerId})`}
        />
      ))}
      {rightTops.map((top, index) => (
        <line
          key={"r" + index}
          className="homelab-mini__edge"
          x1={centerX + CENTER_W + 4}
          y1={centerY + CENTER_H / 2}
          x2={WIDTH - BOX_W - 4}
          y2={top + BOX_H / 2}
          markerEnd={`url(#${markerId})`}
        />
      ))}
      {leftTops.map((top, index) => (
        <g key={"lb" + index}>
          <rect className="homelab-mini__box" x={0} y={top} width={BOX_W} height={BOX_H} rx="10" />
          <Label className="homelab-mini__label" x={BOX_W / 2} y={top + BOX_H / 2} text={leftTexts[index]} />
        </g>
      ))}
      {rightTops.map((top, index) => (
        <g key={"rb" + index}>
          <rect className="homelab-mini__box" x={WIDTH - BOX_W} y={top} width={BOX_W} height={BOX_H} rx="10" />
          <Label className="homelab-mini__label" x={WIDTH - BOX_W / 2} y={top + BOX_H / 2} text={rightTexts[index]} />
        </g>
      ))}
      <rect className="homelab-mini__box homelab-mini__box--center" x={centerX} y={centerY} width={CENTER_W} height={CENTER_H} rx="14" />
      <text className="homelab-mini__name" x={WIDTH / 2} y={centerY + CENTER_H / 2 - 3} textAnchor="middle">
        {name}
      </text>
      <text className="homelab-mini__tech" x={WIDTH / 2} y={centerY + CENTER_H / 2 + 16} textAnchor="middle">
        {tech}
      </text>
    </svg>
  );
}
