import { useMemo, useState, type ReactNode } from 'react';
import { Badge, Button, Callout, Panel, Readout, Slider } from '../../components/ui';
import { RichText, Tex } from '../../components/Tex';
import { Dot, Label, Seg } from '../../visualizations/Plane';
import { fmt } from '../../math/core';
import { CurvePoint, GraphCanvas, PlotFn, Points, VLine, useViewport, type ViewSpec } from '../graph/Graph';
import { ValueTable, xsFrom, type ExtraCol } from '../graph/ValueTable';
import { affineRoot, lineIntersection, linTex, n, polyTex, quadInfo, trend } from '../math';
import { MissionList, type Mission } from '../components/LessonParts';

export type Family = 'lineal' | 'afin' | 'cuadratica';
export interface LabParams { m: number; b: number; a: number; bq: number; c: number; m2: number; b2: number }
export interface LabState extends LabParams { x: number; tableStart: number; tableStep: number }

export interface Overlays {
  slopeTriangle?: boolean;
  intercepts?: boolean;
  originRef?: boolean;
  vertex?: boolean;
  axis?: boolean;
  roots?: boolean;
  mirror?: boolean;
  compare?: boolean;
  ratioCol?: boolean;
  deltaCol?: boolean;
}

const DEFAULTS: LabParams = { m: 2, b: 1, a: 1, bq: 0, c: 0, m2: -1, b2: 4 };

/**
 * Laboratorio de funciones: parámetros con deslizadores, gráfico en tiempo real,
 * punto que recorre la curva, tabla sincronizada, lecturas y misiones.
 */
export function FunctionLab({ lesson, family, init, show = {}, toggles = [], missions, view, presets = [], aside }: {
  lesson: string; family: Family; init?: Partial<LabParams>; show?: Overlays; toggles?: (keyof Overlays)[];
  missions: (s: LabState) => Mission[]; view: ViewSpec; presets?: { label: string; p: Partial<LabParams> }[]; aside?: ReactNode;
}) {
  const [p, setP] = useState<LabParams>({ ...DEFAULTS, ...(family === 'lineal' ? { b: 0 } : {}), ...init });
  const [x, setX] = useState(1);
  const [ov, setOv] = useState<Overlays>(show);
  const [tableStart, setTableStart] = useState(-3);
  const [tableStep, setTableStep] = useState(1);
  const vp = useViewport(view);
  const set = (k: keyof LabParams) => (v: number) => setP((q) => ({ ...q, [k]: v }));

  const isQuad = family === 'cuadratica';
  const b = family === 'lineal' ? 0 : p.b;
  const f = useMemo(() => (isQuad ? (t: number) => p.a * t * t + p.bq * t + p.c : (t: number) => p.m * t + b), [isQuad, p.a, p.bq, p.c, p.m, b]);
  const f2 = useMemo(() => (t: number) => p.m2 * t + p.b2, [p.m2, p.b2]);
  const formula = isQuad ? polyTex(p.a, p.bq, p.c) : linTex(p.m, b);
  const qi = isQuad && p.a !== 0 ? quadInfo(p.a, p.bq, p.c) : null;
  const root = !isQuad ? affineRoot(p.m, b) : null;
  const inter = ov.compare && !isQuad ? lineIntersection(p.m, b, p.m2, p.b2) : null;
  const y = f(x);
  const state: LabState = { ...p, b, x, tableStart, tableStep };
  const xs = xsFrom(tableStart, tableStep, 7);

  const extra: ExtraCol[] = [];
  if (ov.ratioCol) extra.push({ head: <Tex>{'y \\div x'}</Tex>, value: (xx, yy) => (Math.abs(xx) < 1e-12 ? '—' : fmt(yy / xx, 3)) });
  if (ov.deltaCol) extra.push({ head: <Tex>{'\\Delta y'}</Tex>, value: (_x, yy, i, ys) => (i === 0 ? '—' : fmt(yy - ys[i - 1], 3)) });

  const TOGGLE_NAMES: Record<keyof Overlays, string> = {
    slopeTriangle: 'Triángulo de pendiente', intercepts: 'Cortes con los ejes', originRef: 'Comparar con y = mx', vertex: 'Vértice', axis: 'Eje de simetría',
    roots: 'Raíces', mirror: 'Punto simétrico', compare: 'Segunda recta', ratioCol: 'Columna y ÷ x', deltaCol: 'Columna Δy',
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel pad={false} eyebrow="Laboratorio" title={<span className="flex flex-wrap items-center gap-2"><Tex>{`f(x) = ${formula}`}</Tex>{ov.compare && <span className="text-hyp"><Tex>{`g(x) = ${linTex(p.m2, p.b2)}`}</Tex></span>}</span>}>
          <GraphCanvas vp={vp} ariaLabel={`Gráfico de f(x) = ${formula}`}>
            {ov.originRef && family === 'afin' && <PlotFn f={(t) => p.m * t} tone="muted" width={1.6} dash={6} />}
            {ov.axis && qi && <VLine x={qi.axis} tone="ang" label={`x = ${fmt(qi.axis)}`} />}
            {ov.compare && <PlotFn f={f2} tone="hyp" />}
            <PlotFn f={f} glow />
            {ov.slopeTriangle && !isQuad && (
              <>
                <Seg a={{ x, y }} b={{ x: x + 1, y }} tone="adj" width={2.4} />
                <Seg a={{ x: x + 1, y }} b={{ x: x + 1, y: f(x + 1) }} tone="opp" width={2.4} />
                <Label at={{ x: x + 0.5, y }} dy={p.m >= 0 ? 13 : -13} tone="adj" bg size={12}>Δx = 1</Label>
                <Label at={{ x: x + 1, y: y + p.m / 2 }} dx={8} anchor="start" tone="opp" bg size={12}>Δy = {fmt(p.m)}</Label>
              </>
            )}
            {ov.intercepts && !isQuad && (
              <>
                <Dot at={{ x: 0, y: b }} tone="ang" r={5.5} />
                <Label at={{ x: 0, y: b }} dx={-9} anchor="end" tone="ang" bg size={12}>(0; {fmt(b)})</Label>
                {root !== null && <><Dot at={{ x: root, y: 0 }} tone="ok" r={5.5} /><Label at={{ x: root, y: 0 }} dy={p.m > 0 ? 16 : -16} tone="ok" bg size={12}>({fmt(root)}; 0)</Label></>}
              </>
            )}
            {qi && ov.roots && qi.roots.map((r) => <g key={r}><Dot at={{ x: r, y: 0 }} tone="ok" r={5.5} /><Label at={{ x: r, y: 0 }} dy={qi.a > 0 ? 16 : -16} tone="ok" bg size={12}>{fmt(r)}</Label></g>)}
            {qi && ov.vertex && <><Dot at={qi.vertex} tone="ang" r={6} /><Label at={qi.vertex} dy={qi.a > 0 ? 18 : -18} tone="ang" bg size={12}>V ({fmt(qi.vertex.x)}; {fmt(qi.vertex.y)})</Label></>}
            {qi && ov.mirror && Math.abs(x - qi.axis) > 1e-9 && <><Points pts={[{ x: 2 * qi.axis - x, y }]} tone="hyp" r={5} /><Seg a={{ x, y }} b={{ x: 2 * qi.axis - x, y }} tone="hyp" dash={4} width={1.4} /></>}
            {inter && typeof inter === 'object' && <><Dot at={inter} tone="ang" r={6} /><Label at={inter} dy={-16} tone="ang" bg size={12}>({fmt(inter.x)}; {fmt(inter.y)})</Label></>}
            <Points pts={xs.map((t) => ({ x: t, y: f(t) }))} tone="hyp" r={3} />
            <CurvePoint f={f} x={x} onX={setX} step={0.5} />
          </GraphCanvas>
        </Panel>

        <div className="space-y-3">
          <Panel eyebrow="Parámetros" title="Modifica y observa">
            <div className="space-y-2.5">
              {!isQuad && <Slider id={`${lesson}-m`} label={<span>pendiente <Tex>m</Tex></span>} value={p.m} min={-5} max={5} step={0.25} decimals={2} onChange={set('m')} color="opp" />}
              {family === 'afin' && <Slider id={`${lesson}-b`} label={<span>ordenada al origen <Tex>b</Tex></span>} value={p.b} min={-8} max={8} step={0.5} onChange={set('b')} color="ang" />}
              {isQuad && <>
                <Slider id={`${lesson}-a`} label={<Tex>a</Tex>} value={p.a} min={-3} max={3} step={0.25} decimals={2} onChange={set('a')} color="opp" />
                <Slider id={`${lesson}-bq`} label={<Tex>b</Tex>} value={p.bq} min={-6} max={6} step={0.5} onChange={set('bq')} color="adj" />
                <Slider id={`${lesson}-c`} label={<Tex>c</Tex>} value={p.c} min={-8} max={8} step={0.5} onChange={set('c')} color="ang" />
              </>}
              {ov.compare && <div className="space-y-2.5 border-t border-line pt-2.5">
                <div className="eyebrow text-hyp">Segunda recta g(x)</div>
                <Slider id={`${lesson}-m2`} label={<span>pendiente de g</span>} value={p.m2} min={-5} max={5} step={0.25} decimals={2} onChange={set('m2')} color="hyp" />
                <Slider id={`${lesson}-b2`} label={<span>ordenada de g</span>} value={p.b2} min={-8} max={8} step={0.5} onChange={set('b2')} color="hyp" />
              </div>}
              {presets.length > 0 && <div className="flex flex-wrap gap-1.5 pt-1">{presets.map((pr) => <Button key={pr.label} size="sm" variant="soft" onClick={() => setP((q) => ({ ...q, ...pr.p }))}>{pr.label}</Button>)}</div>}
            </div>
          </Panel>
          {toggles.length > 0 && (
            <Panel eyebrow="Mostrar">
              <div className="flex flex-wrap gap-1.5">
                {toggles.map((t) => <button key={t} type="button" aria-pressed={!!ov[t]} onClick={() => setOv((o) => ({ ...o, [t]: !o[t] }))}
                  className={`press rounded-full border px-2.5 py-1 text-[12.5px] ${ov[t] ? 'border-accent bg-accent/10 text-ink' : 'border-line text-muted hover:text-ink'}`}>{ov[t] ? '✓ ' : ''}{TOGGLE_NAMES[t]}</button>)}
              </div>
            </Panel>
          )}
          <MissionList lesson={lesson} items={missions(state)} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel eyebrow="Lecturas en vivo" title="Qué está pasando">
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Punto P" value={`(${fmt(x)}; ${fmt(y)})`} sub={<span>f({fmt(x)}) = {fmt(y)}</span>} tone="accent" />
            {!isQuad && <Readout label="Pendiente m" value={fmt(p.m)} tone="opp" sub={trend(p.m)} />}
            {family === 'afin' && <Readout label="Ordenada al origen" value={fmt(b)} tone="ang" sub={`corta el eje Y en (0; ${fmt(b)})`} />}
            {family === 'afin' && <Readout label="Raíz (corte con X)" value={root === null ? 'no tiene' : fmt(root, 3)} tone="ok" sub={root === null ? 'recta horizontal' : `x = −b/m`} />}
            {family === 'lineal' && <Readout label="y ÷ x en P" value={Math.abs(x) < 1e-9 ? '—' : fmt(y / x, 3)} sub="siempre igual a m" />}
            {qi && <Readout label="Concavidad" value={qi.a > 0 ? '∪ arriba' : '∩ abajo'} tone="opp" sub={qi.a > 0 ? 'el vértice es un mínimo' : 'el vértice es un máximo'} />}
            {qi && <Readout label="Vértice" value={`(${fmt(qi.vertex.x)}; ${fmt(qi.vertex.y)})`} tone="ang" sub={`eje x = ${fmt(qi.axis)}`} />}
            {qi && <Readout label="Discriminante Δ" value={fmt(qi.disc)} sub={qi.disc > 0 ? '2 raíces' : qi.disc === 0 ? '1 raíz (doble)' : 'sin raíces reales'} />}
            {qi && <Readout label="Raíces" value={qi.roots.length ? qi.roots.map((r) => fmt(r)).join(' y ') : 'ninguna'} tone="ok" sub={`corte Y: (0; ${fmt(p.c)})`} />}
            {inter && <Readout label="f y g" value={typeof inter === 'object' ? `se cortan en (${fmt(inter.x)}; ${fmt(inter.y)})` : inter === 'paralelas' ? 'paralelas' : 'son la misma recta'} tone="hyp" sub={typeof inter === 'object' ? 'pendientes distintas' : 'misma pendiente'} />}
          </div>
          {isQuad && p.a === 0 && <div className="mt-3"><Callout tone="warn" title="Con a = 0 ya no es cuadrática">Desaparece el término <Tex>x^2</Tex> y queda la recta <Tex>{`y = ${linTex(p.bq, p.c)}`}</Tex>. Por eso en <Tex>{'ax^2 + bx + c'}</Tex> se exige <Tex>{'a \\neq 0'}</Tex>.</Callout></div>}
          {aside && <div className="mt-3 text-[14.5px]">{aside}</div>}
        </Panel>
        <Panel eyebrow="Tabla de valores" title="Sincronizada con el gráfico" actions={<Badge>toca una fila</Badge>}>
          <ValueTable f={f} xs={xs} activeX={x} onPick={setX} extra={extra} start={tableStart} step={tableStep} onStart={setTableStart} onStep={setTableStep} caption={`Tabla de f(x) = ${formula}`} />
          <p className="mt-2 text-[13px] text-muted"><RichText text="Los puntos violeta del gráfico son las filas de esta tabla. Cambia el inicio o el paso para ver otros valores." /></p>
        </Panel>
      </div>
      <p className="sr-only">Valor actual: f({n(x)}) = {n(y)}</p>
    </div>
  );
}
