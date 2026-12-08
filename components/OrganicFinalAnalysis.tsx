'use client';

import { useEffect, useRef, useState } from 'react';
import { InlineSpinner } from '@/components/ui/InlineSpinner';

const FILENAME = 'Analisis_final_Quimica_Organica_I_2018-2026.pdf';

export function OrganicFinalAnalysis() {
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controller = useRef<AbortController | null>(null);
  const objectUrl = useRef<string | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    controller.current?.abort();
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
  }, []);

  function begin() {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError('');
    setDownloadUrl(null);
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
    const request = new AbortController();
    controller.current = request;
    // The report is supplied by the owner. The requested wait happens in the
    // browser, without keeping a Vercel function running for 25 seconds.
    timer.current = setTimeout(async () => {
      try {
        const response = await fetch('/api/exam-analysis/organic-final', { signal: request.signal, cache: 'no-store' });
        if (!response.ok) {
          throw new Error(response.status === 401 ? 'Inicia sesión para descargar el análisis.'
            : response.status === 403 ? 'Necesitas acceso a las planchas de este curso.'
            : 'No se pudo descargar el análisis. Vuelve a intentarlo.');
        }
        if (!response.headers.get('content-type')?.includes('application/pdf')) throw new Error('No se pudo descargar el PDF. Vuelve a intentarlo.');
        const blob = await response.blob();
        if (request.signal.aborted) return;
        const url = URL.createObjectURL(blob);
        objectUrl.current = url;
        setDownloadUrl(url);
        const link = document.createElement('a');
        link.href = url;
        link.download = FILENAME;
        document.body.appendChild(link);
        link.click();
        link.remove();
      } catch (cause) {
        if (!request.signal.aborted) setError(cause instanceof Error ? cause.message : 'No se pudo descargar el análisis. Vuelve a intentarlo.');
      } finally {
        if (!request.signal.aborted) {
          busy.current = false;
          setLoading(false);
        }
      }
    }, 25_000);
  }

  return (
    <div className="rounded-2xl border border-slate-200 p-3">
      <button type="button" onClick={begin} disabled={loading} aria-busy={loading}
        className="btn-primary inline-flex items-center gap-2 text-sm disabled:cursor-wait disabled:opacity-80">
        Generar un análisis de todos los exámenes
        {loading && <InlineSpinner />}
      </button>
      {loading && <p role="status" className="mt-2 text-xs font-semibold text-slate-600">Por favor espere un momento mientras que hagamos el analisis</p>}
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Se generará un análisis detallado con IA, la IA analizará todos los exámenes, verá los temas que más se repitieron, los ejercicios que más se repitieron y patrones que pueda tener el profesor al momento de hacer sus exámenes.
      </p>
      {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
      {downloadUrl && <p role="status" className="mt-2 text-xs text-slate-600">
        Tu documento está listo. <a href={downloadUrl} download={FILENAME} className="font-semibold text-blue-800 underline">Descargar análisis PDF</a>
      </p>}
    </div>
  );
}
