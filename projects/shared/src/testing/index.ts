import axe from 'axe-core';

export const ETIQUETAS_WCAG_AAA = ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export async function auditarAccesibilidad(elemento: Element, reglasExcluidas: string[] = []): Promise<string[]> {
  const resultado = await axe.run(elemento, {
    runOnly: { type: 'tag', values: ETIQUETAS_WCAG_AAA },
    rules: Object.fromEntries(reglasExcluidas.map((r) => [r, { enabled: false }])),
  });
  return resultado.violations.map(
    (v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
}
