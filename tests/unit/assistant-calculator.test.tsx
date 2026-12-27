import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { calculate } from '@/lib/assistant/calculator';
import { Reply } from '@/components/assistant/Reply';
import { starter } from '@/lib/assistant/knowledge';

it.each([
  ['¿Cuánto es 2+2?', '4'], ['¿Cuánto es el 15% de 250?', '37,5'],
  ['¿Cuál es la raíz cuadrada de 144?', '12'], ['Convierte 25 °C a Kelvin', '298,15 K'],
  ['¿Cuántos gramos hay en 2 kg?', '2000 g'], ['32 °F a °C','0 °C'],
  ['(2+3)×4','20'],['2+3×4','14'], ['2^3^2','512'], ['-2²','-4'],
  ['0,1 más 0,2','0,3'], ['√(9+7)','4'], ['10 dividido por 5','2'],
  ['1/0','No se puede dividir entre cero.'], ['2 kg a m','Esas unidades miden magnitudes distintas.'],
])('calcula %s', (input, output) => expect(calculate(input)).toBe(output));

it('leaves course questions and unsupported inputs alone', () => {
  for (const input of ['5!', 'planchas de física 2','2 reseñas y 3 planchas','alert(1)','x=4','1+'.repeat(200)])
    expect(calculate(input)).toBeNull();
  expect(calculate('√(-1)')).toContain('negativo');
  expect(calculate('2+(')).toContain('Revisa');
  for (const item of starter) {
    for (const q of [item.question,...item.aliases]) expect(calculate(q),q).toBeNull();
  }
});

it('alternates arithmetic and theory in the shared preview', () => {
  const props = {entries: starter, ask: vi.fn()};
  const view = render(<Reply {...props} question="2+2"/>);
  expect(screen.getByText(/· 4/)).toBeTruthy();
  view.rerender(<Reply {...props} question="¿Qué es una derivada?"/>);
  expect(screen.getByText(/tasa instantánea/)).toBeTruthy();
});
