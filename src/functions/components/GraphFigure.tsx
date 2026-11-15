import { useEffect } from 'react';
import { GraphCanvas, PlotFn, Points, useViewport } from '../graph/Graph';
import type { GraphFig } from '../exercises/types';

/** Gráfico de un enunciado: funciones, puntos y nombres de ejes. Se puede acercar y desplazar. */
export function GraphFigure({ fig, label = 'Gráfico del ejercicio' }: { fig: GraphFig; label?: string }) {
  const vp = useViewport({ x: fig.x, y: fig.y });
  useEffect(() => { vp.show({ x: fig.x, y: fig.y }); }, [fig]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <GraphCanvas vp={vp} ariaLabel={label} axisNames={fig.axisNames}>
        {fig.fns?.map((fn, i) => <PlotFn key={i} f={fn.f} tone={fn.tone ?? (i === 0 ? 'accent' : 'hyp')} domain={fn.domain} ends={fn.ends} />)}
        {fig.points && <Points pts={fig.points} tone="opp" r={5} labels />}
      </GraphCanvas>
    </div>
  );
}
