import { describe, expect, it } from 'vitest';
import bank from '@/data/question-banks/bfi04-final.json';
import { examCombinationPool } from '@/lib/examCombinations';
import { examGeneratorKey } from '@/lib/examGeneratorConfig';

describe('banco BFI04 finales', () => {
  it('conserva fuentes, ciclos y preguntas completas sin duplicados', () => {
    expect(bank.questions).toHaveLength(69);
    expect(bank.sources).toHaveLength(30);
    expect(new Set(bank.questions.map(q => q.term)).size).toBe(13);
    expect(bank.examCount).toBe(13);
    expect(examCombinationPool(bank.questions, 6).pool).toHaveLength(69);
    expect(new Set(bank.questions.map(q => q.sha256)).size).toBe(69);
    for (const q of bank.questions) {
      expect(q.sourceIds).toContain(q.sourceId);
      for (const id of q.sourceIds) expect(bank.sources.some(s => s.id === id)).toBe(true);
      expect(q.sourcePages).toEqual([...new Set(q.rectangles.map(r => r[1]))].sort());
      expect(q.assetPath).toMatch(/^question-bank\/bfi04-final\/v1\//);
      expect(q.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(q.printWidth).toBeGreaterThan(100);
      expect(q.printWidth).toBeLessThanOrEqual(596);
      for (const [, page, x, y, right, bottom] of q.rectangles) {
        expect(page).toBeGreaterThan(0);
        expect(right).toBeGreaterThan(x);
        expect(bottom).toBeGreaterThan(y);
      }
    }
    expect(examGeneratorKey({ bank: 'bfi04-final' })).toBe('bfi04-final');
  });
});
