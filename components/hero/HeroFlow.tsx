"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import "./hero-flow.css";

/*
  Hero illustration: the 3x Agentic agent in the centre, orange dashed lines
  flowing out to 3D water-glass tool tiles on both sides (desktop) or above and below
  (mobile). Each tile drifts slowly on its own path; the line ends are
  recomputed every frame so the dashes stay attached to the tiles.
  prefers-reduced-motion: no drift and no dash flow.
*/

type Tool = { id: string; name: string };
type Pt = [number, number];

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

type Box = { x: number; y: number; w: number; h: number };
type FlowNode = { tool: Tool; c: Pt; tilt?: [number, number] };
type Line = { tile: number; d0: Pt; c1: Pt; c2: Pt; end: Pt };
type Layout = { w: number; h: number; size: number; agent: Box; nodes: FlowNode[]; lines: Line[] };

/* Base 3D tilt per tile: each glass cuboid leans toward the agent so its side and
   top/bottom faces show (rotateX, rotateY in degrees). */
function withTilt(l: Layout, kx: number, ky: number): Layout {
  const cx = l.w / 2, cy = l.agent.y + l.agent.h / 2;
  l.nodes.forEach((n) => {
    n.tilt = [((cy - n.c[1]) / (l.h / 2)) * kx, ((cx - n.c[0]) / (l.w / 2)) * ky];
  });
  return l;
}

/* Desktop stage 960 x 440: tiles on two gentle arcs, agent in the middle. */
function desktop(): Layout {
  const w = 960, h = 440, size = 64;
  const agent: Box = { x: 358, y: 128, w: 244, h: 184 };
  const ys = [44, 132, 220, 308, 396];
  const xs = [160, 98, 76, 98, 160];
  const nodes: FlowNode[] = [];
  const lines: Line[] = [];
  const cy = agent.y + agent.h / 2;
  LEFT.forEach((tool, i) => {
    const c: Pt = [xs[i], ys[i]];
    nodes.push({ tool, c });
    const sy = cy + (i - 2) * 16;
    const end: Pt = [c[0] + size / 2 + 7, c[1]];
    lines.push({ tile: nodes.length - 1, d0: [agent.x, sy], c1: [agent.x - 80, sy], c2: [end[0] + 90, end[1]], end });
  });
  RIGHT.forEach((tool, i) => {
    const c: Pt = [w - xs[i], ys[i]];
    nodes.push({ tool, c });
    const sy = cy + (i - 2) * 16;
    const end: Pt = [c[0] - size / 2 - 7, c[1]];
    lines.push({ tile: nodes.length - 1, d0: [agent.x + agent.w, sy], c1: [agent.x + agent.w + 80, sy], c2: [end[0] - 90, end[1]], end });
  });
  return { w, h, size, agent, nodes, lines };
}

/* Mobile stage 340 x 440: four tools above the agent, four below. */
function mobile(): Layout {
  const w = 340, h = 440, size = 58;
  const agent: Box = { x: 78, y: 152, w: 184, h: 136 };
  const xs = [46, 128, 212, 294];
  const top = [56, 44, 44, 56];
  const bottom = [384, 396, 396, 384];
  const nodes: FlowNode[] = [];
  const lines: Line[] = [];
  const cx = agent.x + agent.w / 2;
  LEFT.slice(0, 4).forEach((tool, i) => {
    const c: Pt = [xs[i], top[i]];
    nodes.push({ tool, c });
    const sx = cx + (i - 1.5) * 20;
    const end: Pt = [c[0], c[1] + size / 2 + 7];
    lines.push({ tile: nodes.length - 1, d0: [sx, agent.y], c1: [sx, agent.y - 48], c2: [end[0], end[1] + 52], end });
  });
  RIGHT.slice(0, 4).forEach((tool, i) => {
    const c: Pt = [xs[i], bottom[i]];
    nodes.push({ tool, c });
    const sx = cx + (i - 1.5) * 20;
    const end: Pt = [c[0], c[1] - size / 2 - 7];
    lines.push({ tile: nodes.length - 1, d0: [sx, agent.y + agent.h], c1: [sx, agent.y + agent.h + 48], c2: [end[0], end[1] - 52], end });
  });
  return { w, h, size, agent, nodes, lines };
}

const D = withTilt(desktop(), 18, 30);
const M = withTilt(mobile(), 20, 26);

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const f = (n: number) => Math.round(n * 10) / 10;
const tileTf = (n: FlowNode, x: number, y: number, r: number, rx: number, ry: number) => {
  const [bx, by] = n.tilt || [0, 0];
  return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateX(${(bx + rx).toFixed(2)}deg) rotateY(${(by + ry).toFixed(2)}deg) rotateZ(${r.toFixed(2)}deg)`;
};
const DEPTH = 13; // glass thickness in px (stacked edge layers)
const ADEPTH = 18; // the agent centrepiece is a thicker slab of glass
/* The agent cuboid stays put (the lines start on its edges) and only sways in 3D,
   so its side and bottom faces show and the light moves across the front. */
const AGENT_TILT: [number, number] = [9, -11];
const agentTf = (t: number) => {
  const TAU = Math.PI * 2;
  const rx = AGENT_TILT[0] + 3 * Math.sin((TAU * t) / 11 + 0.6);
  const ry = AGENT_TILT[1] + 9 * Math.sin((TAU * t) / 14.5);
  return `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
};
const pathD = (l: Line, dx: number, dy: number) =>
  `M${l.d0[0]} ${l.d0[1]} C ${l.c1[0]} ${l.c1[1]}, ${f(l.c2[0] + dx)} ${f(l.c2[1] + dy)}, ${f(l.end[0] + dx)} ${f(l.end[1] + dy)}`;

/* Per-tile drift: own periods (6–12 s), amplitudes and phases, from a fixed seed. */
type Drift = { px: number; py: number; pr: number; ax: number; ay: number; ar: number; p1: number; p2: number; p3: number; p4: number };
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const DRIFT: Drift[] = Array.from({ length: 10 }, (_, i) => {
  const r = seeded(17 + i * 101);
  const TAU = Math.PI * 2;
  return {
    px: 6 + r() * 6, py: 6 + r() * 6, pr: 7 + r() * 5,
    ax: 3 + r() * 3.5, ay: 3.5 + r() * 3, ar: 1.5 + r() * 2.5,
    p1: r() * TAU, p2: r() * TAU, p3: r() * TAU, p4: r() * TAU
  };
});
function drift(i: number, t: number): [number, number, number, number, number] {
  const k = DRIFT[i % DRIFT.length];
  const TAU = Math.PI * 2;
  const x = k.ax * Math.sin((TAU * t) / k.px + k.p1) + 0.35 * k.ax * Math.sin((TAU * t) / (k.px * 0.57) + k.p4);
  const y = k.ay * Math.sin((TAU * t) / k.py + k.p2) + 0.3 * k.ay * Math.sin((TAU * t) / (k.py * 0.63) + k.p1);
  const r = k.ar * 0.6 * Math.sin((TAU * t) / k.pr + k.p3);
  // gentle 3D sway so the light and the side faces shift as the tile floats
  const rx = 4 * Math.sin((TAU * t) / (k.py * 1.3) + k.p4);
  const ry = 5 * Math.sin((TAU * t) / (k.px * 1.2) + k.p3);
  return [x, y, r, rx, ry];
}

function Stage({ layout, kind }: { layout: Layout; kind: "h" | "v" }) {
  const { w, h, size, agent, nodes, lines } = layout;
  return (
    <div className={`hf-stage hf-stage--${kind}`} data-w={w} aria-hidden="true">
      <svg className="hf-svg" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet">
        {lines.map((l, i) => (
          <path key={`p${i}`} className="hf-line" data-tile={l.tile} data-line={i} d={pathD(l, 0, 0)} style={{ animationDelay: `${-(i % 5) * 0.23 - (i >= 5 ? 0.1 : 0)}s` }} />
        ))}
        {lines.map((l, i) => (
          <circle key={`c${i}`} className="hf-end" data-tile={l.tile} data-line={i} cx={l.end[0]} cy={l.end[1]} r="2.6" />
        ))}
      </svg>
      {nodes.map((n, i) => (
        <span
          key={n.tool.id}
          className={`hf-tile hf-tile--${n.tool.id}`}
          data-i={i}
          style={{ left: pct(n.c[0] - size / 2, w), top: pct(n.c[1] - size / 2, h), width: pct(size, w), height: pct(size, h), "--d": `${0.15 + i * 0.07}s` } as CSSProperties}
          title={n.tool.name}
        >
          <span className="hf-tile__body" style={{ transform: tileTf(n, 0, 0, 0, 0, 0) }}>
            <span className="hf-glass hf-glass--back" style={{ transform: `translateZ(-${DEPTH}px)` }} />
            {Array.from({ length: DEPTH - 1 }, (_, k) => (
              <span key={k} className="hf-glass hf-glass--edge" style={{ transform: `translateZ(-${k + 1}px)` }} />
            ))}
            <span className="hf-glass hf-glass--front">
              <img src={`/img/tools/${n.tool.id}.svg`} alt="" width={40} height={40} decoding="async" />
            </span>
          </span>
        </span>
      ))}
      <span className="hf-agent" style={{ left: pct(agent.x, w), top: pct(agent.y, h), width: pct(agent.w, w), height: pct(agent.h, h) }}>
        <span className="hf-agent__body" style={{ transform: agentTf(0) }}>
          <span className="hf-glass hf-glass--back" style={{ transform: `translateZ(-${ADEPTH}px)` }} />
          {Array.from({ length: ADEPTH - 1 }, (_, k) => (
            <span key={k} className="hf-glass hf-glass--edge" style={{ transform: `translateZ(-${k + 1}px)` }} />
          ))}
          <span className="hf-glass hf-glass--front hf-agent__front">
            <img className="hf-agent__mark" src="/img/3x-mark.svg" alt="3x Agentic" width={149} height={142} decoding="async" />
            <span className="hf-agent__status"><i aria-hidden="true" />AI agent</span>
          </span>
        </span>
      </span>
    </div>
  );
}

export default function HeroFlow() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stages = [
      { node: el.querySelector<HTMLElement>(".hf-stage--h"), layout: D },
      { node: el.querySelector<HTMLElement>(".hf-stage--v"), layout: M }
    ];
    let raf = 0;
    let visible = true;
    const t0 = performance.now() - 4000;

    const paint = (now: number) => {
      const t = (now - t0) / 1000;
      for (const s of stages) {
        if (!s.node) continue;
        const pxW = s.node.clientWidth;
        if (!pxW) continue; // hidden at this breakpoint
        const scale = pxW / s.layout.w; // px per stage unit
        const ab = s.node.querySelector<HTMLElement>(".hf-agent__body");
        if (ab) ab.style.transform = agentTf(t);
        const tiles = s.node.querySelectorAll<HTMLElement>(".hf-tile__body");
        const offs: [number, number][] = [];
        tiles.forEach((body, i) => {
          const [x, y, r, rx, ry] = drift(i, t);
          offs[i] = [x, y];
          body.style.transform = tileTf(s.layout.nodes[i], x * scale, y * scale, r, rx, ry);
        });
        s.node.querySelectorAll<SVGPathElement>("path.hf-line").forEach((p) => {
          const li = Number(p.dataset.line);
          const l = s.layout.lines[li];
          const o = offs[l.tile] || [0, 0];
          p.setAttribute("d", pathD(l, o[0], o[1]));
        });
        s.node.querySelectorAll<SVGCircleElement>("circle.hf-end").forEach((c) => {
          const l = s.layout.lines[Number(c.dataset.line)];
          const o = offs[l.tile] || [0, 0];
          c.setAttribute("cx", String(f(l.end[0] + o[0])));
          c.setAttribute("cy", String(f(l.end[1] + o[1])));
        });
      }
    };

    const loop = (now: number) => {
      paint(now);
      raf = requestAnimationFrame(loop);
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const start = () => {
      if (raf || mq.matches || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
    };
    const reset = () => {
      stop();
      for (const s of stages) {
        if (!s.node) continue;
        s.node.querySelectorAll<HTMLElement>(".hf-tile__body").forEach((b, i) => { b.style.transform = tileTf(s.layout.nodes[i], 0, 0, 0, 0, 0); });
        const ab = s.node.querySelector<HTMLElement>(".hf-agent__body");
        if (ab) ab.style.transform = agentTf(0);
        s.node.querySelectorAll<SVGPathElement>("path.hf-line").forEach((p) => p.setAttribute("d", pathD(s.layout.lines[Number(p.dataset.line)], 0, 0)));
        s.node.querySelectorAll<SVGCircleElement>("circle.hf-end").forEach((c) => {
          const l = s.layout.lines[Number(c.dataset.line)];
          c.setAttribute("cx", String(l.end[0]));
          c.setAttribute("cy", String(l.end[1]));
        });
      }
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) start(); else stop();
    });
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : start());
    const onMq = () => (mq.matches ? reset() : start());
    document.addEventListener("visibilitychange", onVis);
    mq.addEventListener("change", onMq);
    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  const all = [...LEFT, ...RIGHT].map((t) => t.name).join(", ");
  return (
    <div className="hf" ref={root} role="img" aria-label={`The 3x Agentic AI agent connected to ${all}`}>
      <Stage layout={D} kind="h" />
      <Stage layout={M} kind="v" />
    </div>
  );
}
