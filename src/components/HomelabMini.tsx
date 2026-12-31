import { useId, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { homelabMini, type HomelabNodeId } from "../data/homelab";

const MAX_CHARS = 18;

/** Greedy wrap into at most two lines, so labels stay inside their box. */
function wrap(text: string, max = MAX_CHARS): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? line + " " + word : word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

type Scene = { text: (key: string) => string; name: string; tech: string; arrow: string };

function Text({ x, y, text, className = "homelab-mini__label", anchor = "middle", max }: { x: number; y: number; text: string; className?: string; anchor?: "start" | "middle" | "end"; max?: number }) {
  const lines = wrap(text, max);
  const first = y - (lines.length - 1) * 8 + 5;
  return (
    <text className={className} x={x} textAnchor={anchor}>
      {lines.map((line, index) => (
        <tspan key={index} x={x} y={first + index * 16}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function Box({ x, y, w, h, text, icon, dashed, max }: { x: number; y: number; w: number; h: number; text: string; icon?: "lock" | "folder"; dashed?: boolean; max?: number }) {
  const cx = x + w / 2;
  const textY = icon ? y + 27 + (h - 27) / 2 - 3 : y + h / 2;
  return (
    <g>
      <rect className={`homelab-mini__box${dashed ? " homelab-mini__box--dashed" : ""}`} x={x} y={y} width={w} height={h} rx="10" />
      {icon === "lock" && <Lock x={cx - 7} y={y + 5} />}
      {icon === "folder" && <Folder x={cx - 10} y={y + 5} />}
      <Text x={cx} y={textY} text={text} max={max ?? MAX_CHARS} />
    </g>
  );
}

/** The component itself: highlighted, with its name and technology. */
function Center({ x, y, w, h, scene, round }: { x: number; y: number; w: number; h: number; scene: Scene; round?: boolean }) {
  return (
    <g>
      <rect className="homelab-mini__box homelab-mini__box--center" x={x} y={y} width={w} height={h} rx={round ? h / 2 : 14} />
      <text className="homelab-mini__name" x={x + w / 2} y={y + h / 2 - 2} textAnchor="middle">
        {scene.name}
      </text>
      <text className="homelab-mini__tech" x={x + w / 2} y={y + h / 2 + 17} textAnchor="middle">
        {scene.tech}
      </text>
    </g>
  );
}

function Arrow({ scene, x1, y1, x2, y2, dashed, both }: { scene: Scene; x1: number; y1: number; x2: number; y2: number; dashed?: boolean; both?: boolean }) {
  return (
    <line
      className={`homelab-mini__edge${dashed ? " homelab-mini__edge--dashed" : ""}`}
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      markerEnd={`url(#${scene.arrow})`}
      markerStart={both ? `url(#${scene.arrow})` : undefined}
    />
  );
}

function Elbow({ scene, d }: { scene: Scene; d: string }) {
  return <path className="homelab-mini__edge" d={d} fill="none" markerEnd={`url(#${scene.arrow})`} />;
}

/* Small icons, drawn at (x, y) as the top left corner. */
function Lock({ x, y }: { x: number; y: number }) {
  return (
    <g className="homelab-mini__icon" transform={`translate(${x} ${y})`}>
      <rect x="0" y="7" width="14" height="10" rx="2" />
      <path d="M3 7V5a4 4 0 0 1 8 0v2" fill="none" />
    </g>
  );
}

function Key({ x, y }: { x: number; y: number }) {
  return (
    <g className="homelab-mini__icon" transform={`translate(${x} ${y})`}>
      <circle cx="5" cy="9" r="4" fill="none" />
      <path d="M9 9h10M15 9v4M18 9v3" fill="none" />
    </g>
  );
}

function Clock({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g className="homelab-mini__icon">
      <circle cx={cx} cy={cy} r={r} fill="none" />
      <path d={`M${cx} ${cy - r * 0.6}V${cy}L${cx + r * 0.45} ${cy + r * 0.3}`} fill="none" />
    </g>
  );
}

function Folder({ x, y }: { x: number; y: number }) {
  return (
    <g className="homelab-mini__icon" transform={`translate(${x} ${y})`}>
      <path d="M0 4a2 2 0 0 1 2-2h5l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2z" fill="none" />
    </g>
  );
}

function Disc({ x, y, w, h, fill }: { x: number; y: number; w: number; h: number; fill?: boolean }) {
  const ry = 11;
  return (
    <g className={`homelab-mini__disc${fill ? " homelab-mini__disc--center" : ""}`}>
      <path d={`M${x} ${y + ry}V${y + h - ry}a${w / 2} ${ry} 0 0 0 ${w} 0V${y + ry}`} />
      <ellipse cx={x + w / 2} cy={y + ry} rx={w / 2} ry={ry} />
    </g>
  );
}

function DnsScene({ s }: { s: Scene }) {
  return (
    <>
      <Box x={4} y={82} w={118} h={56} text={s.text("devices")} max={14} />
      <Arrow scene={s} x1={124} y1={110} x2={168} y2={110} />
      <Center x={170} y={68} w={130} h={84} scene={s} />
      <Elbow scene={s} d="M302 96C330 96 332 44 356 44" />
      <Elbow scene={s} d="M302 124C330 124 332 176 356 176" />
      <Text x={336} y={52} text={s.text("local")} className="homelab-mini__note" anchor="end" max={14} />
      <Text x={336} y={168} text={s.text("other")} className="homelab-mini__note" anchor="end" max={14} />
      <Box x={358} y={10} w={118} h={68} text={s.text("hosts")} icon="folder" max={14} />
      <Box x={358} y={146} w={118} h={60} text={s.text("public")} />
    </>
  );
}

function ProxyScene({ s }: { s: Scene }) {
  return (
    <>
      <Box x={4} y={82} w={100} h={56} text={s.text("browsers")} />
      <Arrow scene={s} x1={106} y1={110} x2={160} y2={110} />
      <Text x={133} y={98} text={s.text("https")} className="homelab-mini__note" max={10} />
      <Center x={162} y={62} w={150} h={96} scene={s} />
      <Arrow scene={s} x1={314} y1={90} x2={352} y2={34} />
      <Arrow scene={s} x1={314} y1={110} x2={352} y2={110} both dashed />
      <Arrow scene={s} x1={314} y1={130} x2={352} y2={186} dashed />
      <Box x={354} y={6} w={122} h={56} text={s.text("services")} max={12} />
      <Box x={354} y={84} w={122} h={56} text={s.text("sso")} dashed max={12} />
      <Box x={354} y={154} w={122} h={62} text={s.text("certs")} icon="lock" dashed max={14} />
    </>
  );
}

function SsoScene({ s }: { s: Scene }) {
  return (
    <>
      <circle className="homelab-mini__ring" cx={240} cy={110} r={78} />
      <Box x={4} y={84} w={140} h={52} text={s.text("proxy")} />
      <Arrow scene={s} x1={146} y1={110} x2={174} y2={110} />
      <Box x={150} y={2} w={180} h={44} text={s.text("apps")} max={22} />
      <Arrow scene={s} x1={240} y1={48} x2={240} y2={72} />
      <Center x={176} y={72} w={128} h={76} scene={s} round />
      <Box x={338} y={84} w={138} h={52} text={s.text("db")} max={16} />
      <Arrow scene={s} x1={306} y1={110} x2={336} y2={110} />
      <Box x={170} y={174} w={140} h={44} text={s.text("blueprints")} dashed />
      <Arrow scene={s} x1={240} y1={172} x2={240} y2={150} dashed />
    </>
  );
}

function DbScene({ s }: { s: Scene }) {
  const slabs = [26, 80, 134];
  return (
    <>
      {(["apps", "gateway", "sso"] as const).map((key, index) => (
        <g key={key}>
          <Box x={4} y={slabs[index]} w={118} h={46} text={s.text(key)} />
          <Arrow scene={s} x1={124} y1={slabs[index] + 23} x2={180} y2={slabs[index] + 23} />
        </g>
      ))}
      <rect className="homelab-mini__group" x={180} y={14} width={140} height={178} rx="16" />
      {slabs.map((y, index) => (
        <Disc key={y} x={190} y={y} w={120} h={46} fill={index === 1} />
      ))}
      <text className="homelab-mini__name" x={250} y={slabs[1] + 33} textAnchor="middle">{s.name}</text>
      <Text x={250} y={210} text={s.text("stack")} className="homelab-mini__note" max={30} />
      <Arrow scene={s} x1={322} y1={110} x2={346} y2={110} />
      <Box x={348} y={80} w={130} h={60} text={s.text("backups")} max={12} />
    </>
  );
}

function GatewayScene({ s }: { s: Scene }) {
  return (
    <>
      {[28, 78, 128].map((y) => (
        <g key={y}>
          <rect className="homelab-mini__box" x={6} y={y - 19} width={92} height={38} rx="10" />
          <Key x={14} y={y - 9} />
          <rect className="homelab-mini__bar" x={42} y={y - 2} width={46} height={5} rx="2.5" />
          <Arrow scene={s} x1={100} y1={y} x2={168} y2={y} />
        </g>
      ))}
      <Text x={6} y={170} text={s.text("apps")} className="homelab-mini__note" anchor="start" max={20} />
      <Center x={170} y={20} w={150} h={116} scene={s} />
      <Text x={245} y={118} text={s.text("one")} className="homelab-mini__note" max={16} />
      <Arrow scene={s} x1={322} y1={64} x2={364} y2={64} />
      <Box x={366} y={36} w={110} h={56} text={s.text("providers")} max={12} />
      <Arrow scene={s} x1={364} y1={118} x2={322} y2={118} dashed />
      <Box x={366} y={104} w={110} h={62} text={s.text("admins")} icon="lock" dashed max={12} />
      <Arrow scene={s} x1={245} y1={138} x2={245} y2={154} />
      <Disc x={216} y={156} w={58} h={36} />
      <Text x={245} y={208} text={s.text("usage")} className="homelab-mini__note" max={30} />
    </>
  );
}

function MediaScene({ s }: { s: Scene }) {
  return (
    <>
      <Disc x={8} y={46} w={92} h={64} />
      <Text x={54} y={134} text={s.text("library")} className="homelab-mini__note" max={16} />
      <Arrow scene={s} x1={104} y1={78} x2={166} y2={78} />
      <Center x={168} y={20} w={140} h={116} scene={s} />
      {[28, 78, 128].map((y) => (
        <g key={y}>
          <Arrow scene={s} x1={310} y1={y} x2={382} y2={y} />
          <rect className="homelab-mini__box" x={384} y={y - 19} width={92} height={38} rx="10" />
          <path className="homelab-mini__play" d={`M${398} ${y - 8} L${412} ${y} L${398} ${y + 8} Z`} />
          <rect className="homelab-mini__bar" x={422} y={y - 2} width={44} height={5} rx="2.5" />
        </g>
      ))}
      <Text x={430} y={170} text={s.text("clients")} className="homelab-mini__note" max={20} />
      <Box x={168} y={152} w={140} h={66} text={s.text("sso")} icon="lock" dashed max={14} />
      <Arrow scene={s} x1={238} y1={152} x2={238} y2={138} dashed />
    </>
  );
}

function FilesScene({ s }: { s: Scene }) {
  return (
    <>
      <Box x={4} y={82} w={100} h={56} text={s.text("browsers")} />
      <Arrow scene={s} x1={106} y1={110} x2={150} y2={110} />
      <Center x={152} y={64} w={130} h={92} scene={s} />
      <path className="homelab-mini__edge" d="M284 110H306M306 38V182" fill="none" />
      <Elbow scene={s} d="M306 38H324" />
      <Elbow scene={s} d="M306 110H324" />
      <Elbow scene={s} d="M306 182H324" />
      <Box x={326} y={10} w={150} h={56} text={s.text("writable")} icon="folder" max={22} />
      <Box x={326} y={82} w={150} h={56} text={s.text("readonly")} icon="lock" max={22} />
      <Box x={326} y={154} w={150} h={56} text={s.text("sso")} icon="lock" dashed max={22} />
    </>
  );
}

function SchedulerScene({ s }: { s: Scene }) {
  const pills: [number, string][] = [[24, "backup"], [172, "cleanup"], [320, "imports"]];
  return (
    <>
      <Center x={4} y={10} w={150} h={70} scene={s} />
      <Clock cx={196} cy={44} r={20} />
      <Text x={228} y={44} text={s.text("schedule")} className="homelab-mini__note" anchor="start" max={16} />
      <line className="homelab-mini__edge" x1={10} y1={150} x2={466} y2={150} markerEnd={`url(#${s.arrow})`} />
      {pills.map(([x, key]) => (
        <g key={key}>
          <line className="homelab-mini__edge homelab-mini__edge--dashed" x1={x + 66} y1={118} x2={x + 66} y2={148} />
          <circle className="homelab-mini__dot" cx={x + 66} cy={150} r={5} />
          <Box x={x} y={92} w={132} h={30} text={s.text(key)} />
        </g>
      ))}
      <Box x={110} y={166} w={260} h={50} text={s.text("sso")} icon="lock" dashed max={40} />
    </>
  );
}

function PrometheusScene({ s }: { s: Scene }) {
  return (
    <>
      <Box x={4} y={34} w={130} h={52} text={s.text("hosts")} />
      <Arrow scene={s} x1={136} y1={60} x2={178} y2={84} dashed />
      <Box x={4} y={118} w={130} h={52} text={s.text("checks")} />
      <Arrow scene={s} x1={136} y1={144} x2={178} y2={120} dashed />
      <Center x={180} y={54} w={130} h={92} scene={s} />
      <Arrow scene={s} x1={312} y1={84} x2={366} y2={64} />
      <Disc x={368} y={30} w={100} h={52} />
      <Text x={418} y={104} text={s.text("store")} className="homelab-mini__note" max={16} />
      <Arrow scene={s} x1={366} y1={140} x2={312} y2={122} dashed />
      <Box x={368} y={120} w={100} h={60} text={s.text("grafana")} max={12} />
    </>
  );
}

function GrafanaScene({ s }: { s: Scene }) {
  return (
    <>
      <Box x={4} y={72} w={128} h={64} text={s.text("prometheus")} />
      <Arrow scene={s} x1={136} y1={104} x2={178} y2={104} dashed />
      <Center x={180} y={54} w={130} h={92} scene={s} />
      <Arrow scene={s} x1={312} y1={84} x2={346} y2={60} />
      <Box x={348} y={34} w={128} h={52} text={s.text("dashboards")} />
      <Arrow scene={s} x1={312} y1={118} x2={346} y2={134} />
      <Box x={348} y={110} w={128} h={52} text={s.text("alerts")} />
      <Box x={150} y={166} w={190} h={46} text={s.text("sso")} icon="lock" dashed max={24} />
      <Arrow scene={s} x1={245} y1={166} x2={245} y2={148} dashed />
    </>
  );
}

function MlflowScene({ s }: { s: Scene }) {
  return (
    <>
      <Box x={4} y={20} w={142} h={56} text={s.text("apps")} max={14} />
      <Arrow scene={s} x1={148} y1={50} x2={178} y2={80} />
      <Box x={4} y={120} w={142} h={56} text={s.text("client")} max={14} />
      <Arrow scene={s} x1={148} y1={148} x2={178} y2={122} />
      <Center x={180} y={50} w={130} h={100} scene={s} />
      <Arrow scene={s} x1={312} y1={100} x2={356} y2={100} />
      <Disc x={358} y={56} w={118} h={60} />
      <Text x={417} y={140} text={s.text("runs")} className="homelab-mini__note" max={18} />
      <Text x={417} y={176} text={s.text("store")} className="homelab-mini__note" max={18} />
    </>
  );
}

const SCENES: Record<string, (props: { s: Scene }) => ReactNode> = {
  dns: DnsScene,
  proxy: ProxyScene,
  sso: SsoScene,
  db: DbScene,
  gateway: GatewayScene,
  media: MediaScene,
  files: FilesScene,
  mlflow: MlflowScene,
  prometheus: PrometheusScene,
  grafana: GrafanaScene,
  scheduler: SchedulerScene
};

/** Small architecture sketch inside the component popup, one drawing per component. */
export function HomelabMini({ id, tech }: { id: HomelabNodeId; tech: string }) {
  const { t } = useTranslation();
  const arrow = "mini-arrow-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const keys = homelabMini[id];
  const Drawing = SCENES[id];
  if (!keys || !Drawing) return null;
  const text = (key: string) => t(`homelab.mini.${id}.${key}` as never) as string;
  const name = t(`homelab.nodes.${id}` as never) as string;
  const scene: Scene = { text, name, tech, arrow };
  const description = `${name}: ${keys.map(text).join(", ")}`;
  return (
    <svg className="homelab-mini" viewBox="0 0 480 220" role="img" aria-label={description}>
      <defs>
        <marker id={arrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.5L8.5 5L1 8.5z" className="homelab-diagram__arrow" />
        </marker>
      </defs>
      <Drawing s={scene} />
    </svg>
  );
}
