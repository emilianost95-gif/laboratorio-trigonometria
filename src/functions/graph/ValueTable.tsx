import { useEffect, useState, type ReactNode } from 'react';
import { fmt } from '../../math/core';
import type { Fn } from './Graph';

export interface ExtraCol { head: ReactNode; value: (x: number, y: number, i: number, ys: number[]) => string }

/** Lista de valores de x: desde `start`, `count` valores separados por `step`. */
export const xsFrom = (start: number, step: number, count: number) => Array.from({ length: count }, (_, i) => +(start + i * step).toFixed(6));

function NumField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  const [txt, setTxt] = useState(fmt(value, 3));
  useEffect(() => setTxt(fmt(value, 3)), [value]);
  const commit = () => {
    const v = Number(txt.replace(',', '.').replace('−', '-'));
    if (Number.isFinite(v) && (min === undefined || v >= min) && (max === undefined || v <= max)) onChange(v);
    else setTxt(fmt(value, 3));
  };
  return (
    <label className="flex items-center gap-1.5 text-[12.5px] text-muted">
      {label}
      <input value={txt} inputMode="decimal" onChange={(e) => setTxt(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
        className="num h-7 w-16 rounded-md border border-line bg-panel2 px-1.5 text-right text-[13px] text-ink" />
    </label>
  );
}

/**
 * Tabla de valores sincronizada con el gráfico: cada fila es un punto (x, f(x)).
 * La fila del punto activo se resalta; tocar una fila mueve el punto a esa x.
 */
export function ValueTable({ f, xs, activeX, onPick, xHead = 'x', yHead = 'f(x)', extra = [], start, step, onStart, onStep, caption }: {
  f: Fn; xs: number[]; activeX?: number; onPick?: (x: number) => void; xHead?: ReactNode; yHead?: ReactNode; extra?: ExtraCol[];
  start?: number; step?: number; onStart?: (v: number) => void; onStep?: (v: number) => void; caption?: string;
}) {
  const ys = xs.map((x) => f(x));
  return (
    <div className="min-w-0">
      {(onStart || onStep) && (
        <div className="mb-2 flex flex-wrap items-center gap-3">
          {onStart && start !== undefined && <NumField label="desde x =" value={start} onChange={onStart} min={-1000} max={1000} />}
          {onStep && step !== undefined && <NumField label="paso" value={step} onChange={onStep} min={0.01} max={1000} />}
        </div>
      )}
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="num w-full text-[13px]">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-panel2/70 text-muted">
            <tr>
              <th scope="col" className="px-2.5 py-1.5 text-left font-medium text-adj">{xHead}</th>
              <th scope="col" className="px-2.5 py-1.5 text-left font-medium text-opp">{yHead}</th>
              {extra.map((c, i) => <th key={i} scope="col" className="px-2.5 py-1.5 text-left font-medium">{c.head}</th>)}
            </tr>
          </thead>
          <tbody>
            {xs.map((x, i) => {
              const y = ys[i];
              const active = activeX !== undefined && Math.abs(activeX - x) < 1e-9;
              return (
                <tr key={`${x}-${i}`} aria-selected={active}
                  className={`border-t border-line transition-colors ${active ? 'bg-accent/10' : ''} ${onPick ? 'cursor-pointer hover:bg-panel2' : ''}`}
                  onClick={() => onPick?.(x)}>
                  <td className="px-2.5 py-1">
                    {onPick ? <button type="button" className="w-full text-left" onClick={(e) => { e.stopPropagation(); onPick(x); }} aria-label={`Mover el punto a x = ${fmt(x, 3)}`}>{fmt(x, 3)}</button> : fmt(x, 3)}
                  </td>
                  <td className={`px-2.5 py-1 ${active ? 'font-semibold' : ''}`}>{Number.isFinite(y) ? fmt(y, 3) : <span className="text-muted" title="No está definida para este valor">no definida</span>}</td>
                  {extra.map((c, j) => <td key={j} className="px-2.5 py-1 text-muted">{c.value(x, y, i, ys)}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
