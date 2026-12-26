import { expect, it, vi } from 'vitest';
import { discardQuestion, saveEntry } from '@/app/admin/asistente/actions';
import { starter, type Entry } from '@/lib/assistant/knowledge';

const { owner, rpc, select } = vi.hoisted(() => ({
  owner: vi.fn(), rpc: vi.fn(), select: vi.fn(),
}));
vi.mock('@/lib/admin', () => ({requireOwner: owner}));
vi.mock('next/cache', () => ({revalidatePath: vi.fn()}));

it('requires owner access for both mutations', async () => {
  owner.mockRejectedValue(new Error('redirect'));
  await expect(saveEntry(starter[0], null)).rejects.toThrow('redirect');
  await expect(discardQuestion('id')).rejects.toThrow('redirect');
  expect(rpc).not.toHaveBeenCalled();
});

it('validates links and duplicate phrases before publishing a reviewed answer', async () => {
  owner.mockResolvedValue({ db: { from: () => ({select}), rpc } });
  select.mockResolvedValue({data: []});
  rpc.mockResolvedValue({error: null});
  const draft: Entry = {...starter[0], id: '', question: 'Mi pregunta de prueba', aliases: []};
  expect(await saveEntry({...draft, path:'https://example.com' as Entry['path']}, null)).toBeTruthy();
  expect(await saveEntry({...draft, aliases: ['Verificacion']}, null)).toContain('Ya hay');
  expect(await saveEntry({...draft, aliases: ['Texto', 'texto!']}, null)).toContain('repetidas');
  expect(rpc).not.toHaveBeenCalled();
  expect(await saveEntry(draft, 'pending-id')).toBeNull();
  expect(rpc).toHaveBeenCalledWith('save_assistant_entry', {
    p_entry: {...draft, id: expect.stringMatching(/^[a-f0-9-]{36}$/)}, p_pending_id: 'pending-id',
  });
});
