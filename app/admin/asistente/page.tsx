import { requireOwner } from '@/lib/admin';
import { mergeKnowledge } from '@/lib/assistant/knowledge';
import { AssistantTraining } from '@/components/assistant/AssistantTraining';

export default async function AssistantPage() {
  const { db } = await requireOwner();
  const [knowledge, inbox] = await Promise.all([
    db.from('assistant_entries').select('*').order('question'),
    db.from('assistant_pending').select('id,question,hits,last_seen').order('hits', { ascending: false }).order('last_seen', { ascending: false }),
  ]);
  const unavailable = !!(knowledge.error || inbox.error);
  return <div className="min-w-0 space-y-4">
    <header className="panel">
      <p className="text-xs font-bold uppercase tracking-widest text-royal">Solo propietario</p>
      <h1 className="my-2 text-3xl font-black text-ink">Entrenar a RIGOBERTO</h1>
      <p className="text-sm text-slate-600">Enseña al asistente distintas formas de preguntar. Los estudiantes verán tus cambios al volver a abrir el chat.</p>
    </header>
    {unavailable && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-950">Vista de prueba. No se pudo cargar el entrenamiento. Comprueba la conexión y que la migración 073_fiqt_assistant.sql esté aplicada en Supabase.</p>}
    <AssistantTraining entries={mergeKnowledge(knowledge.data ?? [])} pending={inbox.data ?? []} readOnly={unavailable} />
  </div>;
}
