import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { col, Dot, Label, Plane, Seg, usePlane, type View } from '../../visualizations/Plane';
import { useMediaQuery } from '../../utils/hooks';
import { fmt } from '../../math/core';
import { minorStep, niceStep, sampleFn } from '../math';

type Tone = Parameters<typeof col>[0];
export type Fn = (x: number) => number;

/** Vista inicial: rango de x y de y que debe verse (en notebook). */
export interface ViewSpec { x: [number, number]; y: [number, number] }

/** Proporción alto/ancho de referencia (notebook) y en pantallas angostas (celular). */
const REF_ASPECT = 0.62;
const MOBILE_ASPECT = 0.9;

interface VP { cx: number; cy: number; hw: number; r: number }
const fromSpec = (s: ViewSpec): VP => {
  const hw = (s.x[1] - s.x[0]) / 2;
  return { cx: (s.x[0] + s.x[1]) / 2, cy: (s.y[0] + s.y[1]) / 2, hw, r: (s.y[1] - s.y[0]) / 2 / (hw * REF_ASPECT) };
};
const toView = (v: VP, aspect: number): View => {
  const hh = v.hw * aspect * v.r;
  return { xmin: v.cx - v.hw, xmax: v.cx + v.hw, ymin: v.cy - hh, ymax: v.cy + hh };
};
const clampVP = (v: VP): VP => ({ ...v, hw: Math.min(2000, Math.max(0.4, v.hw)) });

/** Estado de la vista de un gráfico (centro, semiancho y relación de escalas). */
export function useViewport(spec: ViewSpec) {
  const initial = useRef(spec);
  const [vp, setVp] = useState<VP>(() => fromSpec(spec));
  const reset = useCallback(() => setVp(fromSpec(initial.current)), []);
  const show = useCallback((s: ViewSpec) => { initial.current = s; setVp(fromSpec(s)); }, []);
  /** Zoom de factor f (>1 aleja) alrededor de la fracción (fx, fy) del área, medida desde arriba a la izquierda. */
  const zoomAt = useCallback((f: number, fx = 0.5, fy = 0.5, aspect = REF_ASPECT) => setVp((v) => {
    const nv = clampVP({ ...v, hw: v.hw * f });
    const realF = nv.hw / v.hw;
    const hh = v.hw * aspect * v.r;
    const wx = v.cx - v.hw + fx * 2 * v.hw;
    const wy = v.cy + hh - fy * 2 * hh;
    return { ...nv, cx: wx - (wx - v.cx) * realF, cy: wy - (wy - v.cy) * realF };
  }), []);
  const panPx = useCallback((dx: number, dy: number, wPx: number) => setVp((v) => {
    const perPx = (2 * v.hw) / wPx;
    return { ...v, cx: v.cx - dx * perPx, cy: v.cy + dy * perPx * v.r };
  }), []);
  return { vp, setVp, reset, show, zoomAt, panPx };
}
export type Viewport = ReturnType<typeof useViewport>;

const ZoomIcon = ({ kind }: { kind: '+' | '-' | 'r' }) => (
  <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden>
    {kind === 'r' ? (
      <><path d="M3 8a5 5 0 1 0 1.5-3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M3 2.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></>
    ) : (
      <><line x1="3" y1="8" x2="13" y2="8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />{kind === '+' && <line x1="8" y1="3" x2="8" y2="13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}</>
    )}
  </svg>
);

/**
 * Plano cartesiano dinámico: cuadrícula y escalas que se adaptan, zoom (rueda, pellizco o botones),
 * desplazamiento (arrastrar el fondo, o flechas con el gráfico enfocado) y coordenadas bajo el cursor.
 * Los hijos dibujan en coordenadas del mundo con las primitivas de Plane (usePlane()).
 */
export function GraphCanvas({ vp, children, ariaLabel, onPlaneClick, toolbar = true, axisNames, footer }: {
  vp: Viewport; children?: ReactNode; ariaLabel: string; onPlaneClick?: (p: { x: number; y: number }) => void;
  toolbar?: boolean; axisNames?: { x?: string; y?: string }; footer?: ReactNode;
}) {
  const narrow = useMediaQuery('(max-width: 640px)');
  const aspect = narrow ? MOBILE_ASPECT : REF_ASPECT;
  const box = useRef<HTMLDivElement>(null);
  const [wPx, setWPx] = useState(640);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const up = () => setWPx(el.getBoundingClientRect().width || 640);
    up();
    const ro = new ResizeObserver(up);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const view = useMemo(() => toView(vp.vp, aspect), [vp.vp, aspect]);
  const hPx = wPx * aspect;
  const xs = niceStep(((view.xmax - view.xmin) * 72) / wPx);
  const ys = niceStep(((view.ymax - view.ymin) * 48) / hPx);

  // ---- arrastre y pellizco ----
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);
  const pinch = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest('.drag-handle')) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // La captura del puntero se pide recién cuando empieza un arrastre real: si se pidiera aquí,
    // el "click" iría al contenedor y no al plano (y no se podría ubicar un punto tocando).
    moved.current = 0;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };
  const onMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    // Si se soltó el botón fuera del gráfico, no seguir arrastrando al volver
    if (e.pointerType === 'mouse' && e.buttons === 0) { pointers.current.delete(e.pointerId); return; }
    const cur = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, cur);
    if (pointers.current.size === 1) {
      const dx = cur.x - prev.x, dy = cur.y - prev.y;
      moved.current += Math.abs(dx) + Math.abs(dy);
      if (moved.current > 4) {
        const el = e.currentTarget as Element;
        if (!el.hasPointerCapture?.(e.pointerId)) el.setPointerCapture?.(e.pointerId);
        vp.panPx(dx, dy, wPx);
      }
    } else if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = box.current!.getBoundingClientRect();
      vp.zoomAt(pinch.current / d, ((a.x + b.x) / 2 - r.left) / r.width, ((a.y + b.y) / 2 - r.top) / r.height, aspect);
      pinch.current = d;
      moved.current = 99;
    }
  };
  const onUp = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId); if (pointers.current.size < 2) pinch.current = null; };

  // Rueda: listener nativo no pasivo para poder evitar el scroll de la página sobre el gráfico
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      vp.zoomAt(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, aspect);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [vp.zoomAt, aspect]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const k = e.key;
    const step = wPx / 12;
    if (k === '+' || k === '=') vp.zoomAt(0.8, 0.5, 0.5, aspect);
    else if (k === '-') vp.zoomAt(1.25, 0.5, 0.5, aspect);
    else if (k === 'ArrowLeft') vp.panPx(step, 0, wPx);
    else if (k === 'ArrowRight') vp.panPx(-step, 0, wPx);
    else if (k === 'ArrowUp') vp.panPx(0, step, wPx);
    else if (k === 'ArrowDown') vp.panPx(0, -step, wPx);
    else if (k === '0') vp.reset();
    else return;
    e.preventDefault();
  };

  return (
    <div className="relative">
      <div
        ref={box}
        tabIndex={0}
        role="group"
        aria-label={`${ariaLabel}. Arrastra el fondo para desplazar; rueda, pellizco o teclas + y − para acercar o alejar; 0 vuelve a la vista inicial.`}
        className="graph-box relative cursor-grab overflow-hidden active:cursor-grabbing"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        // Al tocar el gráfico se enfoca (para usar el teclado) sin que el navegador desplace la página a mitad del arrastre
        onMouseDown={(e) => { e.preventDefault(); box.current?.focus({ preventScroll: true }); }}
        onClickCapture={(e) => { if (moved.current > 4) { e.stopPropagation(); moved.current = 0; } }}
        onKeyDown={onKey}
      >
        <Plane view={view} aspect={aspect} gridStep={minorStep(xs)} gridStepY={minorStep(ys)} xTickStep={xs} yTickStep={ys} cursor onPlaneClick={onPlaneClick} ariaLabel={ariaLabel}>
          {children}
        </Plane>
        {toolbar && (
          <div className="absolute right-2 top-2 flex flex-col gap-1" onPointerDown={(e) => e.stopPropagation()}>
            {([['+', 'Acercar', 0.7], ['-', 'Alejar', 1.4]] as const).map(([k, t, f]) => (
              <button key={k} type="button" aria-label={t} title={t} onClick={() => vp.zoomAt(f, 0.5, 0.5, aspect)}
                className="press flex h-8 w-8 items-center justify-center rounded-md border border-line bg-panel/90 text-muted shadow-sm backdrop-blur hover:border-accent hover:text-ink">
                <ZoomIcon kind={k} />
              </button>
            ))}
            <button type="button" aria-label="Vista inicial" title="Vista inicial" onClick={vp.reset}
              className="press flex h-8 w-8 items-center justify-center rounded-md border border-line bg-panel/90 text-muted shadow-sm backdrop-blur hover:border-accent hover:text-ink">
              <ZoomIcon kind="r" />
            </button>
          </div>
        )}
      </div>
      {(axisNames || footer) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-3 py-1.5 text-[12px] text-muted">
          {axisNames?.x && <span><span className="num text-ink">x</span> · {axisNames.x}</span>}
          {axisNames?.y && <span><span className="num text-ink">y</span> · {axisNames.y}</span>}
          {footer}
        </div>
      )}
    </div>
  );
}

/** Gráfica de y = f(x), muestreada según la vista; con dominio opcional y extremos cerrados/abiertos. */
export function PlotFn({ f, tone = 'accent', width = 2.6, dash, domain, ends, glow = false, opacity = 1 }: {
  f: Fn; tone?: Tone; width?: number; dash?: number; domain?: [number, number]; ends?: [boolean, boolean]; glow?: boolean; opacity?: number;
}) {
  const { view, sx, sy, px } = usePlane();
  const lo = Math.max(view.xmin, domain?.[0] ?? -Infinity);
  const hi = Math.min(view.xmax, domain?.[1] ?? Infinity);
  const segs = useMemo(() => (hi > lo ? sampleFn(f, lo, hi, 700, [view.ymin, view.ymax]) : []), [f, lo, hi, view.ymin, view.ymax]);
  const endDot = (x: number, closed: boolean) => {
    const y = f(x);
    if (!Number.isFinite(y) || x < view.xmin || x > view.xmax) return null;
    return <circle key={`e${x}`} cx={sx(x)} cy={sy(y)} r={px(4.5)} fill={closed ? col(tone) : 'rgb(var(--panel))'} stroke={col(tone)} strokeWidth={px(2)} />;
  };
  return (
    <g pointerEvents="none" className={glow ? 'glow' : undefined} style={glow ? { color: col(tone) } : undefined}>
      {segs.map((s, i) => (
        <polyline key={i} points={s.map((p) => `${sx(p.x).toFixed(2)},${sy(p.y).toFixed(2)}`).join(' ')} fill="none" stroke={col(tone)} strokeOpacity={opacity}
          strokeWidth={px(width)} strokeDasharray={dash ? `${px(dash)} ${px(dash)}` : undefined} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {domain && ends && <>{endDot(domain[0], ends[0])}{endDot(domain[1], ends[1])}</>}
    </g>
  );
}

/** Proyecciones punteadas de un punto a los ejes, con sus valores. */
export function Projections({ at, tone = 'muted', labels = true }: { at: { x: number; y: number }; tone?: Tone; labels?: boolean }) {
  return (
    <>
      <Seg a={at} b={{ x: at.x, y: 0 }} tone={tone} dash={4} width={1.4} />
      <Seg a={at} b={{ x: 0, y: at.y }} tone={tone} dash={4} width={1.4} />
      {labels && <Label at={{ x: at.x, y: 0 }} dy={at.y >= 0 ? 14 : -14} tone="adj" bg size={12}>{fmt(at.x)}</Label>}
      {labels && <Label at={{ x: 0, y: at.y }} dx={at.x >= 0 ? -6 : 6} anchor={at.x >= 0 ? 'end' : 'start'} tone="opp" bg size={12}>{fmt(at.y)}</Label>}
    </>
  );
}

/**
 * Punto que recorre la curva: se arrastra en horizontal y siempre queda sobre y = f(x).
 * Con teclado, ← y → avanzan un paso (`step`).
 */
export function CurvePoint({ f, x, onX, step = 0.5, tone = 'accent', label = 'P', domain, projections = true }: {
  f: Fn; x: number; onX: (x: number) => void; step?: number; tone?: Tone; label?: string; domain?: [number, number]; projections?: boolean;
}) {
  const { sx, sy, px, toWorld, view } = usePlane();
  const [drag, setDrag] = useState(false);
  const lo = Math.max(view.xmin, domain?.[0] ?? -Infinity), hi = Math.min(view.xmax, domain?.[1] ?? Infinity);
  const fix = (v: number) => {
    const s = Math.round(v / step) * step;
    return +Math.min(domain?.[1] ?? Infinity, Math.max(domain?.[0] ?? -Infinity, s)).toFixed(6);
  };
  const y = f(x);
  if (!Number.isFinite(y)) return null;
  const at = { x, y };
  const inView = x >= view.xmin && x <= view.xmax && y >= view.ymin && y <= view.ymax;
  const move = (cx: number, cy: number) => onX(fix(Math.min(hi, Math.max(lo, toWorld(cx, cy).x))));
  return (
    <>
      {projections && inView && <Projections at={at} />}
      <g
        className="drag-handle"
        data-drag={drag}
        tabIndex={0}
        role="slider"
        aria-label={`Punto ${label} sobre la curva: x = ${fmt(x)}, y = ${fmt(y)}. Usa ← y → para recorrerla.`}
        aria-valuenow={x}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          e.stopPropagation();
          onX(fix(x + (e.key === 'ArrowRight' ? step : -step)));
        }}
        onPointerDown={(e) => { e.stopPropagation(); (e.currentTarget as Element).setPointerCapture(e.pointerId); setDrag(true); move(e.clientX, e.clientY); }}
        onPointerMove={(e) => { if (drag) move(e.clientX, e.clientY); }}
        onPointerUp={(e) => { (e.currentTarget as Element).releasePointerCapture?.(e.pointerId); setDrag(false); }}
        onPointerCancel={() => setDrag(false)}
        onClick={(e) => e.stopPropagation()}
        style={{ display: inView ? undefined : 'none' }}
      >
        <circle cx={sx(x)} cy={sy(y)} r={px(20)} fill="transparent" />
        <circle className="drag-halo" cx={sx(x)} cy={sy(y)} r={px(10)} fill={col(tone, 0.2)} />
        <circle cx={sx(x)} cy={sy(y)} r={px(7)} fill={col(tone)} stroke="rgb(var(--panel))" strokeWidth={px(2)} />
        <text x={sx(x) + px(11)} y={sy(y) - px(11)} fontSize={px(13)} fontWeight={700} className="svg-text" fill={col(tone)} stroke="rgb(var(--panel))" strokeWidth={px(4)} paintOrder="stroke" pointerEvents="none">
          {label} ({fmt(x)}; {fmt(y)})
        </text>
      </g>
    </>
  );
}

/** Puntos marcados (por ejemplo, los de una tabla de valores). */
export function Points({ pts, tone = 'hyp', r = 4, labels = false }: { pts: { x: number; y: number; label?: string; open?: boolean }[]; tone?: Tone; r?: number; labels?: boolean }) {
  return (
    <>
      {pts.filter((p) => Number.isFinite(p.y)).map((p, i) => (
        <g key={i}>
          <Dot at={p} tone={tone} r={r} ring={p.open} />
          {labels && p.label && <Label at={p} dx={8} dy={-12} anchor="start" tone={tone} bg size={12}>{p.label}</Label>}
        </g>
      ))}
    </>
  );
}

/** Recta vertical x = k (para la prueba de la recta vertical y el eje de simetría). */
export function VLine({ x, tone = 'muted', dash = 5, width = 1.6, label }: { x: number; tone?: Tone; dash?: number; width?: number; label?: string }) {
  const { view } = usePlane();
  return (
    <>
      <Seg a={{ x, y: view.ymin }} b={{ x, y: view.ymax }} tone={tone} dash={dash} width={width} />
      {label && <Label at={{ x, y: view.ymax }} dy={14} dx={6} anchor="start" tone={tone} bg size={12}>{label}</Label>}
    </>
  );
}

/** Franja sobre un eje que resalta un intervalo (dominio en X, imagen en Y). */
export function AxisBand({ axis, from, to, tone }: { axis: 'x' | 'y'; from: number; to: number; tone: Tone }) {
  const { sx, sy, px } = usePlane();
  if (axis === 'x') return <line x1={sx(from)} x2={sx(to)} y1={sy(0)} y2={sy(0)} stroke={col(tone)} strokeOpacity={0.55} strokeWidth={px(7)} strokeLinecap="round" />;
  return <line y1={sy(from)} y2={sy(to)} x1={sx(0)} x2={sx(0)} stroke={col(tone)} strokeOpacity={0.55} strokeWidth={px(7)} strokeLinecap="round" />;
}
