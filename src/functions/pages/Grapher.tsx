import { useMemo, useState } from 'react';
import { compile } from '../../math/calculator';
import { Button, Panel } from '../../components/ui';
import { CurvePoint, GraphCanvas, PlotFn, useViewport, type Fn } from '../graph/Graph';
import { ValueTable, xsFrom } from '../graph/ValueTable';
import { niceStep } from '../math';

type Tone = 'accent' | 'hyp' | 'opp' | 'adj' | 'ang';
const TONES: Tone[] = ['accent', 'hyp', 'opp', 'adj', 'ang'];
const EXAMPLES = ['2x + 1', 'x^2 - 4', '-0,5x + 3', '-(x - 1)^2 + 4', 'abs(x) - 2', 'sqrt(x)', '1/x'];

interface Row { id: number; src: string; on: boolean }

/** Graficador libre: hasta cinco funciones escritas a mano, con zoom, desplazamiento, punto y tabla. */
export function Grapher() {
  const vp = useViewport({ x: [-10, 10], y: [-6.2, 6.2] });
  const [rows, setRows] = useState<Row[]>([{ id: 1, src: '2x + 1', on: true }, { id: 2, src: 'x^2 - 4', on: true }]);
  const [sel, setSel] = useState(1);
  const [x, setX] = useState(1);
  const [start, setStart] = useState(-3);
  const [step, setStep] = useState(1);
  const compiled = useMemo(() => rows.map((r) => { try { return { f: compile(r.src) as Fn, err: '' }; } catch (e) { return { f: null, err: (e as Error).message }; } }), [rows]);
  const selIdx = Math.max(0, rows.findIndex((r) => r.id === sel));
  const selF = compiled[selIdx]?.f;
  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const add = (src = '') => { if (rows.length >= 5) return; const id = Math.max(0, ...rows.map((r) => r.id)) + 1; setRows((rs) => [...rs, { id, src, on: true }]); setSel(id); };

  /** Ajusta la vista vertical a la función elegida en el rango horizontal actual. */
  const fitY = () => {
    if (!selF) return;
    const { cx, hw } = vp.vp;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= 400; i++) { const y = selF(cx - hw + (2 * hw * i) / 400); if (Number.isFinite(y) && Math.abs(y) < 1e6) { lo = Math.min(lo, y); hi = Math.max(hi, y); } }
    if (!Number.isFinite(lo)) return;
    const pad = Math.max(1, (hi - lo) * 0.12);
    vp.show({ x: [cx - hw, cx + hw], y: [lo - pad, hi + pad] });
  };

  return (
    <div className="space-y-5">
      <header>
        <div className="eyebrow">Herramienta</div>
        <h1 className="text-[30px] font-semibold">Graficador de funciones</h1>
        <p className="mt-1 max-w-[70ch] text-[15px] text-muted">Escribe funciones en x. Arrastra el fondo para moverte, usa la rueda o pellizca para acercarte. El punto recorre la función elegida y la tabla muestra sus valores.</p>
      </header>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel pad={false} eyebrow="Plano" title="Gráfico" actions={<Button size="sm" variant="ghost" onClick={fitY} disabled={!selF}>Ajustar alto a la función</Button>}>
          <GraphCanvas vp={vp} ariaLabel="Graficador de funciones">
            {rows.map((r, i) => r.on && compiled[i].f ? <PlotFn key={r.id} f={compiled[i].f!} tone={TONES[i % TONES.length]} glow={r.id === sel} width={r.id === sel ? 2.8 : 2.2} /> : null)}
            {selF && rows[selIdx]?.on && <CurvePoint f={selF} x={x} onX={setX} step={niceStep((vp.vp.hw * 2) / 80)} tone={TONES[selIdx % TONES.length]} />}
          </GraphCanvas>
        </Panel>
        <div className="space-y-3">
          <Panel eyebrow="Funciones" title={`${rows.length}/5`}>
            <ul className="space-y-2">
              {rows.map((r, i) => (
                <li key={r.id} className={`rounded-lg border p-2 ${r.id === sel ? 'border-accent' : 'border-line'}`}>
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label={r.on ? 'Ocultar' : 'Mostrar'} title={r.on ? 'Ocultar' : 'Mostrar'} onClick={() => update(r.id, { on: !r.on })}
                      className="h-5 w-5 shrink-0 rounded-full border-2" style={{ borderColor: `rgb(var(--${TONES[i % TONES.length]}))`, background: r.on ? `rgb(var(--${TONES[i % TONES.length]}))` : 'transparent' }} />
                    <label htmlFor={`g-${r.id}`} className="num text-[13px] text-muted">f{i + 1}(x) =</label>
                    <input id={`g-${r.id}`} value={r.src} onFocus={() => setSel(r.id)} onChange={(e) => update(r.id, { src: e.target.value })} autoComplete="off"
                      className="num h-9 min-w-0 flex-1 rounded-md border border-line bg-panel2 px-2 text-[14.5px]" />
                    <button type="button" aria-label="Quitar función" onClick={() => { setRows((rs) => rs.filter((x) => x.id !== r.id)); if (sel === r.id) setSel(rows[0]?.id ?? 0); }} className="h-8 w-8 shrink-0 rounded-md text-muted hover:bg-panel2 hover:text-bad">✕</button>
                  </div>
                  {compiled[i].err && <p className="mt-1 text-[12.5px] text-warn">{compiled[i].err}</p>}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Button size="sm" variant="soft" disabled={rows.length >= 5} onClick={() => add()}>+ Agregar</Button>
            </div>
            <div className="mt-3 border-t border-line pt-2">
              <div className="eyebrow mb-1">Ejemplos (toca para agregar)</div>
              <div className="flex flex-wrap gap-1.5">{EXAMPLES.map((e) => <button key={e} type="button" disabled={rows.length >= 5} onClick={() => add(e)} className="press num rounded-md border border-line px-2 py-0.5 text-[12.5px] hover:border-accent disabled:opacity-40">{e}</button>)}</div>
            </div>
            <p className="mt-3 text-[12.5px] text-muted">Se escribe: <span className="num">2x</span>, <span className="num">x^2</span>, <span className="num">(x-1)(x+3)</span>, <span className="num">sqrt(x)</span>, <span className="num">abs(x)</span>, <span className="num">sen(x)</span> (en radianes). Coma o punto decimal.</p>
          </Panel>
        </div>
      </div>
      {selF && (
        <Panel eyebrow="Tabla de valores" title={`f${selIdx + 1}(x) = ${rows[selIdx].src}`}>
          <ValueTable f={selF} xs={xsFrom(start, step, 9)} activeX={x} onPick={setX} start={start} step={step} onStart={setStart} onStep={setStep} caption="Tabla de valores de la función elegida" />
        </Panel>
      )}
    </div>
  );
}
