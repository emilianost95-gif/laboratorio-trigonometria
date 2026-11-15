import { describe, expect, it } from 'vitest';

// Misma expresión que usa RichText (src/components/Tex.tsx) para separar texto y fórmulas.
const RE = /\$\$((?:\\\$|[^$])+)\$\$|\$((?:\\\$|[^$])+)\$/g;
const parts = (t: string) => [...t.matchAll(RE)].map((m) => m[1] ?? m[2]);

describe('separación de fórmulas en RichText', () => {
  it('fórmulas normales', () => {
    expect(parts('Si $f(x) = 2x$ y $x = 3$')).toEqual(['f(x) = 2x', 'x = 3']);
    expect(parts('Bloque $$a^2 + b^2$$ fin')).toEqual(['a^2 + b^2']);
  });
  it('un signo peso escapado no cierra la fórmula', () => {
    expect(parts('Cuesta $\\$600$ fijos y $\\$450$ por km')).toEqual(['\\$600', '\\$450']);
    expect(parts('Total: $\\$600 + \\$450 \\cdot 3$.')).toEqual(['\\$600 + \\$450 \\cdot 3']);
  });
});
