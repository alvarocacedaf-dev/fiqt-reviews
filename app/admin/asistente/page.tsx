import { requireOwner } from '@/lib/admin';
import { revalidatePath } from 'next/cache';
import { mergeKnowledge } from '@/lib/assistant/knowledge';
import { AssistantTraining } from '@/components/assistant/AssistantTraining';

async function liftBlock(form: FormData) {
  'use server';
  const { db } = await requireOwner();
  const { error } = await db.from('assistant_usage').delete()
    .eq('user_id', String(form.get('account'))).eq('blocked_until', String(form.get('until')));
  if (error) throw new Error('No se pudo levantar la suspensión');
  revalidatePath('/admin/asistente');
}

export default async function AssistantPage() {
  const { db } = await requireOwner();
  const [knowledge, inbox, blocks] = await Promise.all([
    db.from('assistant_entries').select('*').order('question'),
    db.from('assistant_pending').select('id,question,hits,last_seen').order('hits', { ascending: false }).order('last_seen', { ascending: false }),
    db.from('assistant_usage').select('user_id,reason,strikes,blocked_until')
      .gt('blocked_until',new Date().toISOString()).order('blocked_until'),
  ]);
  const unavailable = !!(knowledge.error || inbox.error);
  return <div className="min-w-0 space-y-4">
    <header className="panel">
      <p className="text-xs font-bold uppercase tracking-widest text-royal">Solo propietario</p>
      <h1 className="my-2 text-3xl font-black text-ink">Entrenar a RIGOBERTO</h1>
      <p className="text-sm text-slate-600">Enseña al asistente distintas formas de preguntar. Los estudiantes verán tus cambios al volver a abrir el chat.</p>
    </header>
    <section className="panel space-y-3">
      <h2 className="font-bold">Suspensiones de RIGOBERTO</h2>
      {blocks.error ? <p role="alert">No se pudo consultar el control de uso. Verifica la migración 074_assistant_usage.sql.</p>
        : !blocks.data?.length ? <p>Sin suspensiones activas.</p>
        : blocks.data.map(row => <form key={row.user_id} action={liftBlock} className="flex flex-wrap items-center justify-between gap-2 border-t py-2 text-sm">
          <input type="hidden" name="account" value={row.user_id} />
          <input type="hidden" name="until" value={row.blocked_until} />
          <div className="break-all">Cuenta {row.user_id}<br/>{row.reason} · {row.strikes.length} infracciones · Hasta {new Date(row.blocked_until).toLocaleString('es-PE',{timeZone:'America/Lima'})} (Lima)</div>
          <button className="btn-secondary">Levantar suspensión</button>
        </form>)}
    </section>
    {unavailable && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-950">Vista de prueba. No se pudo cargar el entrenamiento. Comprueba la conexión y que la migración 073_fiqt_assistant.sql esté aplicada en Supabase.</p>}
    <AssistantTraining entries={mergeKnowledge(knowledge.data ?? [])} pending={inbox.data ?? []} readOnly={unavailable} />
  </div>;
}
