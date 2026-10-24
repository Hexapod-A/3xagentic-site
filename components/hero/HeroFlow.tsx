import type { CSSProperties } from "react";
import "./hero-flow.css";

/*
  Hero illustration: the 3x Agentic agent in the centre, orange dashed lines
  flowing out to the tools on both sides (desktop) or above and below (mobile).
  Pure SVG + CSS. The dashes move with stroke-dashoffset; prefers-reduced-motion
  stops them. Geometry lives in viewBox units, tiles are placed in % of the stage.
*/

type Tool = { id: string; name: string };

const LEFT: Tool[] = [
  { id: "gmail", name: "Gmail" },
  { id: "whatsapp", name: "WhatsApp" },
  { id: "hubspot", name: "HubSpot" },
  { id: "calendly", name: "Calendly" },
  { id: "airtable", name: "Airtable" }
];
const RIGHT: Tool[] = [
  { id: "slack", name: "Slack" },
  { id: "google-sheets", name: "Google Sheets" },
  { id: "notion", name: "Notion" },
  { id: "stripe", name: "Stripe" },
  { id: "n8n", name: "n8n" }
];

// Desktop stage: 640 x 520
const DW = 640, DH = 520, DT = 64, DY = [60, 160, 260, 360, 460];
const DLX = 48, DRX = 592; // tile centres
const DA = { x: 220, y: 196, w: 200, h: 128 }; // agent box

// Mobile stage: 340 x 430
const MW = 340, MH = 430, MT = 56, MX = [50, 130, 210, 290];
const MTY = 40, MBY = 390;
const MA = { x: 86, y: 165, w: 168, h: 100 };

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function Tile({ tool, cx, cy, size, w, h, i }: { tool: Tool; cx: number; cy: number; size: number; w: number; h: number; i: number }) {
  return (
    <span
      className={`hf-tile hf-tile--${tool.id}`}
      style={{ left: pct(cx - size / 2, w), top: pct(cy - size / 2, h), width: pct(size, w), height: pct(size, h), "--d": `${0.15 + i * 0.07}s` } as CSSProperties}
      title={tool.name}
    >
      <img src={`/img/tools/${tool.id}.svg`} alt="" width={40} height={40} decoding="async" />
    </span>
  );
}

function Agent({ box, w, h }: { box: { x: number; y: number; w: number; h: number }; w: number; h: number }) {
  return (
    <span className="hf-agent" style={{ left: pct(box.x, w), top: pct(box.y, h), width: pct(box.w, w), height: pct(box.h, h) }}>
      <img className="hf-agent__mark" src="/img/logo1s.webp" alt="" width={1500} height={235} decoding="async" />
      <span className="hf-agent__status"><i aria-hidden="true" />AI agent</span>
    </span>
  );
}

export default function HeroFlow() {
  const all = [...LEFT, ...RIGHT].map((t) => t.name).join(", ");
  const ly = DA.y + DA.h / 2;
  return (
    <div className="hf" role="img" aria-label={`The 3x Agentic AI agent connected to ${all}`}>
      {/* Desktop and tablet: tools on the left and right */}
      <div className="hf-stage hf-stage--h" aria-hidden="true">
        <svg className="hf-svg" viewBox={`0 0 ${DW} ${DH}`} preserveAspectRatio="xMidYMid meet">
          {DY.map((y, i) => (
            <path key={`l${i}`} className="hf-line" style={{ animationDelay: `${-i * 0.23}s` }}
              d={`M${DA.x} ${ly + (i - 2) * 14} C ${DA.x - 70} ${ly + (i - 2) * 14}, ${DLX + 108} ${y}, ${DLX + DT / 2 + 6} ${y}`} />
          ))}
          {DY.map((y, i) => (
            <path key={`r${i}`} className="hf-line" style={{ animationDelay: `${-i * 0.23 - 0.1}s` }}
              d={`M${DA.x + DA.w} ${ly + (i - 2) * 14} C ${DA.x + DA.w + 70} ${ly + (i - 2) * 14}, ${DRX - 108} ${y}, ${DRX - DT / 2 - 6} ${y}`} />
          ))}
          {DY.map((y, i) => (
            <g key={`e${i}`} className="hf-ends">
              <circle cx={DLX + DT / 2 + 6} cy={y} r="2.6" />
              <circle cx={DRX - DT / 2 - 6} cy={y} r="2.6" />
            </g>
          ))}
        </svg>
        {LEFT.map((t, i) => <Tile key={t.id} tool={t} cx={DLX} cy={DY[i]} size={DT} w={DW} h={DH} i={i} />)}
        {RIGHT.map((t, i) => <Tile key={t.id} tool={t} cx={DRX} cy={DY[i]} size={DT} w={DW} h={DH} i={i} />)}
        <Agent box={DA} w={DW} h={DH} />
      </div>

      {/* Mobile: four tools above, four below */}
      <div className="hf-stage hf-stage--v" aria-hidden="true">
        <svg className="hf-svg" viewBox={`0 0 ${MW} ${MH}`} preserveAspectRatio="xMidYMid meet">
          {MX.map((x, i) => (
            <path key={`t${i}`} className="hf-line" style={{ animationDelay: `${-i * 0.23}s` }}
              d={`M${MA.x + MA.w / 2 + (i - 1.5) * 18} ${MA.y} C ${MA.x + MA.w / 2 + (i - 1.5) * 18} ${MA.y - 45}, ${x} ${MTY + 80}, ${x} ${MTY + MT / 2 + 6}`} />
          ))}
          {MX.map((x, i) => (
            <path key={`b${i}`} className="hf-line" style={{ animationDelay: `${-i * 0.23 - 0.1}s` }}
              d={`M${MA.x + MA.w / 2 + (i - 1.5) * 18} ${MA.y + MA.h} C ${MA.x + MA.w / 2 + (i - 1.5) * 18} ${MA.y + MA.h + 45}, ${x} ${MBY - 80}, ${x} ${MBY - MT / 2 - 6}`} />
          ))}
          {MX.map((x, i) => (
            <g key={`m${i}`} className="hf-ends">
              <circle cx={x} cy={MTY + MT / 2 + 6} r="2.4" />
              <circle cx={x} cy={MBY - MT / 2 - 6} r="2.4" />
            </g>
          ))}
        </svg>
        {LEFT.slice(0, 4).map((t, i) => <Tile key={t.id} tool={t} cx={MX[i]} cy={MTY} size={MT} w={MW} h={MH} i={i} />)}
        {RIGHT.slice(0, 4).map((t, i) => <Tile key={t.id} tool={t} cx={MX[i]} cy={MBY} size={MT} w={MW} h={MH} i={i + 4} />)}
        <Agent box={MA} w={MW} h={MH} />
      </div>
    </div>
  );
}
