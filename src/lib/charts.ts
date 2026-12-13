import * as Plot from '@observablehq/plot';
import { feature } from 'topojson-client';
import states from 'us-atlas/states-albers-10m.json';
import {
  caseTypes, methods, causes, weapons, victimGender, suspectGender, decades,
  methodTrend, byState, TREND_METHODS, METHOD_LABELS,
} from './data';

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function theme() {
  return {
    s: [css('--series-1'), css('--series-2'), css('--series-3'), css('--series-4')],
    seq: [css('--seq-1'), css('--seq-2'), css('--seq-3'), css('--seq-4'), css('--seq-5')],
    ink: css('--text-primary'),
    ink2: css('--text-secondary'),
    grid: css('--grid'),
    surface: css('--surface-1'),
    empty: css('--empty'),
  };
}

function width(el: HTMLElement) {
  return Math.max(280, el.clientWidth);
}

function style(t: ReturnType<typeof theme>) {
  return { background: 'transparent', color: t.ink2, fontSize: '12px', fontFamily: css('--chart-font') || 'system-ui, sans-serif', overflow: 'visible' };
}

/** Ranked horizontal bars, single series. */
function rankedBars(id: string, data: { label: string; count: number }[], t: ReturnType<typeof theme>) {
  const el = document.getElementById(id);
  if (!el) return;
  const rowH = 30;
  el.replaceChildren(
    Plot.plot({
      width: width(el),
      height: data.length * rowH + 30,
      marginLeft: Math.min(width(el) * (width(el) < 500 ? 0.6 : 0.48), Math.max(...data.map((d) => d.label.length)) * 7.4 + 14),
      marginRight: 40,
      style: style(t),
      x: { axis: null },
      y: { label: null, domain: data.map((d) => d.label), tickSize: 0 },
      marks: [
        Plot.barX(data, { x: 'count', y: 'label', fill: t.s[0], rx2: 4, insetTop: (rowH - 18) / 2, insetBottom: (rowH - 18) / 2 }),
        Plot.text(data, { x: 'count', y: 'label', text: (d) => d.count.toLocaleString(), dx: 6, textAnchor: 'start', fill: t.ink }),
        Plot.ruleX([0], { stroke: t.ink2, strokeOpacity: 0.4 }),
        Plot.tip(data, Plot.pointerY({ x: 'count', y: 'label', title: (d) => `${d.count} episodes\n${d.label}` })),
      ],
    }),
  );
}

/** Two tall segmented bars (victims / suspects) sharing one legend. */
function genderBars(id: string, t: ReturnType<typeof theme>) {
  const el = document.getElementById(id);
  if (!el) return;
  const rows = [
    ...victimGender.map((d) => ({ ...d, who: 'Victims' })),
    ...suspectGender.map((d) => ({ ...d, who: 'Suspects' })),
  ].filter((d) => d.count > 0);
  const labels = ['Female', 'Male', 'Both', 'Unknown'];
  const inkOn = (label: string) => (label === 'Unknown' ? '#0b0b0b' : '#ffffff');
  el.replaceChildren(
    Plot.plot({
      width: width(el),
      height: 130,
      marginLeft: 80,
      style: style(t),
      x: { axis: null, domain: [0, 1] },
      y: { label: null, domain: ['Victims', 'Suspects'], tickSize: 0 },
      color: { domain: labels, range: t.s, legend: true },
      marks: [
        Plot.barX(rows, Plot.stackX({ x: 'share', y: 'who', fill: 'label', order: labels, rx: 4, insetLeft: 1, insetRight: 1, insetTop: 4, insetBottom: 4 })),
        Plot.text(rows, Plot.stackX({
          x: 'share', y: 'who', z: 'label', order: labels,
          text: (d) => (d.share * (width(el) - 100) >= 44 ? `${Math.round(d.share * 100)}%` : ''),
          fill: (d) => inkOn(d.label), fontWeight: 600,
        })),
        Plot.tip(rows, Plot.pointer(Plot.stackX({ x: 'share', y: 'who', z: 'label', order: labels, title: (d) => `${Math.round(d.share * 100)}% · ${d.count} episodes\n${d.who}: ${d.label}` }))),
      ],
    }),
  );
}

function decadeColumns(id: string, t: ReturnType<typeof theme>) {
  const el = document.getElementById(id);
  if (!el) return;
  const band = (width(el) - 60) / decades.length;
  const inset = Math.max(2, (band - 24) / 2);
  el.replaceChildren(
    Plot.plot({
      width: width(el),
      height: 260,
      marginLeft: 40,
      marginRight: 20,
      style: style(t),
      x: { label: null, tickSize: 0, domain: decades.map((d) => d.key), padding: 0, tickFormat: (d: string) => (width(el) < 520 ? `'${d.slice(2)}` : d) },
      y: { label: 'Episodes', grid: true, ticks: 5 },
      marks: [
        Plot.barY(decades, { x: 'key', y: 'count', fill: t.s[0], ry2: 4, insetLeft: inset, insetRight: inset }),
        Plot.ruleY([0], { stroke: t.ink2, strokeOpacity: 0.4 }),
        Plot.tip(decades, Plot.pointerX({ x: 'key', y: 'count', title: (d) => `${d.count} episodes\nCrimes in the ${d.key}` })),
      ],
    }),
  );
}

function methodLines(id: string, t: ReturnType<typeof theme>) {
  const el = document.getElementById(id);
  if (!el) return;
  const names = TREND_METHODS.map((m) => METHOD_LABELS[m]);
  const last = methodTrend.filter((d) => d.decade === methodTrend[methodTrend.length - 1].decade);
  el.replaceChildren(
    Plot.plot({
      width: width(el),
      height: 280,
      marginRight: 150,
      style: style(t),
      x: { label: null, type: 'point', tickSize: 0 },
      y: { label: 'Share of episodes', grid: true, tickFormat: '%', domain: [0, 0.4] },
      color: { domain: names, range: t.s.slice(0, 3), legend: true },
      marks: [
        Plot.line(methodTrend, { x: 'decade', y: 'share', stroke: 'method', strokeWidth: 2 }),
        Plot.dot(methodTrend, { x: 'decade', y: 'share', fill: 'method', r: 4, stroke: t.surface, strokeWidth: 2 }),
        Plot.text(last, { x: 'decade', y: 'share', text: (d) => `${d.method} ${Math.round(d.share * 100)}%`, dx: 10, textAnchor: 'start', fill: t.ink }),
        Plot.ruleX(methodTrend, Plot.pointerX({ x: 'decade', stroke: t.ink2, strokeOpacity: 0.5 })),
        Plot.tip(methodTrend, Plot.pointerX({ x: 'decade', y: 'share', title: (d) => `${Math.round(d.share * 100)}% · ${d.method}\nCrimes in the ${d.decade} (${d.n} episodes)` })),
      ],
    }),
  );
}

function stateMap(id: string, t: ReturnType<typeof theme>) {
  const el = document.getElementById(id);
  if (!el) return;
  const topo = states as any;
  const shapes = (feature(topo, topo.objects.states) as any).features;
  const counts = new Map(byState.map((d) => [d.name, d.count]));
  el.replaceChildren(
    Plot.plot({
      width: width(el),
      projection: { type: 'identity', domain: { type: 'MultiPolygon', coordinates: [[[[0, 0], [975, 0], [975, 610], [0, 610], [0, 0]]]] } as any },
      style: style(t),
      color: { type: 'threshold', domain: [3, 6, 10, 20], range: t.seq, label: 'Episodes per state', legend: true, tickFormat: (d: number) => String(d) },
      marks: [
        Plot.geo(shapes, { fill: t.empty, stroke: t.surface, strokeWidth: 1 }),
        Plot.geo(shapes.filter((f: any) => counts.has(f.properties.name)), {
          fill: (f: any) => counts.get(f.properties.name), stroke: t.surface, strokeWidth: 1,
        }),
        Plot.tip(shapes, Plot.pointer(Plot.centroid({ title: (f: any) => `${counts.get(f.properties.name) ?? 0} episodes\n${f.properties.name}` }))),
      ],
    }),
  );
}

function safe(fn: () => void) {
  try { fn(); } catch (e) { console.error(e); }
}

function renderAll() {
  const t = theme();
  safe(() => rankedBars('chart-cases', caseTypes, t));
  safe(() => rankedBars('chart-methods', methods.slice(0, 15), t));
  safe(() => rankedBars('chart-causes', causes, t));
  safe(() => rankedBars('chart-weapons', weapons, t));
  safe(() => genderBars('chart-gender', t));
  safe(() => decadeColumns('chart-decades', t));
  safe(() => methodLines('chart-trend', t));
  safe(() => stateMap('chart-map', t));
}

renderAll();
let raf = 0;
new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(renderAll); }).observe(document.body);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', renderAll);
document.addEventListener('themechange', renderAll);
