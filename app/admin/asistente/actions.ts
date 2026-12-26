'use server';

import { revalidatePath } from 'next/cache';
import { requireOwner } from '@/lib/admin';
import { destinations, mergeKnowledge, type Entry } from '@/lib/assistant/knowledge';
import { conflicts, phrase } from '@/lib/assistant/match';

export async function saveEntry(input: Entry, pendingId: string | null) {
  const { db } = await requireOwner();
  if (!input || typeof input.question !== 'string' || typeof input.answer !== 'string' ||
    typeof input.enabled !== 'boolean' || typeof input.id !== 'string' ||
    !Array.isArray(input.aliases) || input.aliases.some(a => typeof a !== 'string') ||
    (input.path !== null && !Object.hasOwn(destinations, input.path))) return 'Revisa los campos.';
  const entry: Entry = {
    id: input.id || crypto.randomUUID(), question: input.question.trim(), answer: input.answer.trim(),
    aliases: input.aliases.map(a => a.trim()).filter(Boolean), enabled: input.enabled, path: input.path,
  };
  const prompts = [entry.question, ...entry.aliases];
  if (entry.question.length < 3 || entry.answer.length < 3 || entry.answer.length > 1500 ||
    entry.aliases.length > 40 || prompts.some(q => !phrase(q) || q.length > 250)) {
    return 'Escribe una pregunta y una respuesta de al menos 3 caracteres. Admite hasta 40 variantes de 250 caracteres cada una.';
  }
  if (new Set(prompts.map(phrase)).size !== prompts.length) return 'Hay preguntas o variantes repetidas en esta ficha.';
  const { data, error } = await db.from('assistant_entries').select('*');
  if (error) return 'No se pudo consultar la base de respuestas.';
  const entries = mergeKnowledge(data ?? []);
  if (input.id && !entries.some(item => item.id === input.id)) return 'Vuelve a cargar el panel.';
  const duplicate = entry.enabled && conflicts(entry, entries);
  if (duplicate) return 'Ya hay una pregunta o variante igual en «' + duplicate.question + '».';
  const result = await db.rpc('save_assistant_entry', {p_entry: entry, p_pending_id: pendingId});
  if (result.error) return 'No se pudo guardar. Actualiza el panel y vuelve a intentarlo.';
  revalidatePath('/admin/asistente');
  return null;
}

export async function discardQuestion(id: string) {
  const { db } = await requireOwner();
  const {error} = await db.from('assistant_pending').delete().eq('id', id);
  if (error) return 'No se pudo descartar la pregunta.';
  revalidatePath('/admin/asistente');
  return null;
}
