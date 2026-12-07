'use client';
import { useEffect, useState } from 'react';

type Job = { id: string; status: string; admin_worksheets: { title: string } | null };
const labels: Record<string, string> = {
  queued: 'En cola', processing: 'Procesando', review: 'Preguntas pendientes de revisión',
  waiting_pdf: 'Falta asociar un PDF al Word', failed: 'El procesamiento falló: requiere reintento',
};

// Mounted only for the owner. The API independently enforces that permission.
export function QuestionBankUploadStatus() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const response = await fetch('/api/admin/question-bank', { cache: 'no-store' });
        if (!response.ok) throw new Error('No se pudo consultar el estado del banco.');
        const result = await response.json();
        if (!stopped) { setJobs(result.jobs); setError(''); setLoaded(true); }
      } catch {
        if (!stopped) setError('No se pudo consultar el estado del banco. Abre el panel para revisarlo.');
      } finally {
        if (!stopped) timer = setTimeout(refresh, 10000);
      }
    }
    void refresh();
    return () => { stopped = true; clearTimeout(timer); };
  }, []);
  const pending = jobs.filter(job => job.status !== 'done');
  return <section className="panel space-y-3">
    <h2 className="text-xl font-black text-ink">Actualización del banco de preguntas</h2>
    <p className="text-sm text-slate-600">Guardar una plancha la añade a la biblioteca. Para Física I PC1/PC2 y finales de Química Orgánica I, después se preparan los recortes. Las preguntas entran al generador al revisarlas y aprobarlas. Los Word necesitan un PDF asociado.</p>
    {error ? <p role="alert" className="text-sm text-amber-900">{error}</p> : <p role="status" className="text-sm font-bold">{loaded ? `${pending.length} exámenes pendientes de incorporación entre las últimas 100 subidas al banco.` : 'Consultando el estado del banco…'}</p>}
    <ul className="space-y-2">{pending.slice(0, 5).map(job => <li key={job.id} className="rounded-xl bg-slate-50 p-3 text-sm">
      <strong>{job.admin_worksheets?.title || 'Examen'}</strong>
      <span className="block">{labels[job.status] || job.status}</span>
    </li>)}</ul>
    <a href="/admin/banco-preguntas" className="inline-block text-sm font-bold text-royal underline">Revisar banco de preguntas</a>
  </section>;
}
