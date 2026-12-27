'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { mergeKnowledge, starter, type Entry } from '@/lib/assistant/knowledge';
import { Icon } from '@/components/ui/Icon';
import { Reply } from './Reply';

function Feedback({ question }: { question: string }) {
  const [state, setState] = useState<'idle' | 'confirm' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  async function send() {
    setState('sending');
    try {
      const { data, error } = await createClient().rpc('submit_assistant_question', { p_question: question });
      if (!error && data === true) {
        setState('sent');
        return;
      }
      setError(error?.code === 'P0001' ? 'No se admite esta consulta o el chat está suspendido.' :
        error?.code === '22023' ? 'Escribe al menos 4 caracteres y evita datos personales y enlaces.' :
        data === false ? 'Alcanzaste el límite de envíos. Inténtalo dentro de una hora.' : 'No se pudo enviar. Inténtalo más tarde.');
    } catch {
      setError('No se pudo enviar. Comprueba tu conexión.');
    }
    setState('idle');
  }
  if (state === 'sent') return <p role="status" className="mt-2 text-xs font-semibold text-emerald-800">Duda enviada. ¡Gracias por ayudar a mejorar el asistente!</p>;
  if (state === 'idle') return <div className="mt-2 text-xs">
    <button className="text-slate-600 underline" onClick={() => setState('confirm')}>¿No te sirvió? Enviar duda a revisión</button>
    {error && <p role="alert" className="mt-1 text-red-700">{error}</p>}
  </div>;
  return <div className="mt-2 rounded-xl bg-amber-50 p-3 text-xs">
    <p>Solo se enviará esta pregunta al propietario para mejorar las respuestas públicas. Comprueba que no incluya datos personales.</p>
    <div className="mt-2 flex gap-4 font-bold text-royal">
      <button disabled={state === 'sending'} onClick={send}>{state === 'sending' ? 'Enviando…' : 'Enviar esta duda'}</button>
      <button disabled={state === 'sending'} onClick={() => setState('idle')}>Cancelar</button>
    </div>
  </div>;
}

export default function AssistantChat({ close }: {close: () => void}) {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [reporting, setReporting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const history = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const {data, error} = await createClient().rpc('assistant_knowledge');
        if (!active) return;
        if (error?.code === 'PGRST202') setEntries(starter);
        else if (error || !Array.isArray(data)) setFailed(true);
        else {
          setEntries(mergeKnowledge(data).filter(item => item.enabled));
          setReporting(true);
        }
      } catch {
        if (active) setFailed(true);
      }
    }
    void load();
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const log = history.current;
    const latest = log?.lastElementChild;
    if (log && latest && questions.length) {
      // Keep the start of a long list (e.g. electives) visible.
      log.scrollTop += latest.getBoundingClientRect().top - log.getBoundingClientRect().top - 16;
    }
  }, [questions]);
  const busy = useRef(false);
  const [notice, setNotice] = useState('');
  async function ask(text: string) {
    if (!text.trim() || !entries || busy.current) return;
    busy.current = true;
    setNotice('Consultando…');
    try {
      const {data, error} = await createClient().rpc('assistant_check', {p_question:text.trim()});
      if (error || !data) throw new Error();
      switch (data.status) {
        case 'blocked': return setNotice('Solo RIGOBERTO está suspendido por uso indebido hasta el ' + new Date(data.until).toLocaleString('es-PE') + '.');
        case 'rate': return setNotice('Límite de 10 mensajes por minuto. Espera un minuto y vuelve a intentar.');
        case 'repeat': return setNotice('Ya recibí esa pregunta. Prueba con otras palabras o espera 15 segundos.');
        case 'reminder': return setNotice('¡Miau! Pregúntame sobre FIQT o tus estudios. Dejemos los juegos de lado y mantengamos el respeto.');
        case 'warning': return setNotice('Advertencia. Si continúas con mensajes inapropiados o de entretenimiento, se suspenderá temporalmente tu acceso a RIGOBERTO.');
        case 'ok': break;
        default: throw new Error();
      }
      setNotice('');
      setQuestions(prev => [...prev, text.trim()]);
      setDraft(value => value.trim() === text.trim() ? '' : value);
      input.current?.focus();
    } catch {
      setNotice('No pude comprobar el límite de uso. Inténtalo más tarde.');
    } finally {
      busy.current = false;
    }
  }

  return <section role="dialog" aria-label="RIGOBERTO, asistente de FIQT" onKeyDown={event => { if (event.key === 'Escape') close(); }}
    className="flex h-[min(35rem,calc(100dvh-3rem-env(safe-area-inset-bottom)))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-sm shadow-2xl shadow-black/30">
    <div className="flex items-center gap-3 bg-ink px-4 py-4 text-white">
      <Icon name="cat" className="h-10 w-10" />
      <div className="flex-1"><h2 className="text-base font-extrabold">RIGOBERTO</h2><p className="text-xs text-blue-100">Asistente virtual de FIQT</p></div>
      <button onClick={close} className="rounded-full p-2 hover:bg-white/10" aria-label="Cerrar asistente"><Icon name="close" className="h-5 w-5" /></button>
    </div>
    <div ref={history} role="log" aria-label="Conversación" className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-slate-50 p-4 leading-relaxed [overflow-wrap:anywhere]">
      <p className="surface-card rounded-tl-sm p-3">¡Hola! Soy RIGOBERTO. Puedo ayudarte con FIQT y matemáticas. Prueba con «¿Qué es una derivada?», «15% de 250» o «25 °C a Kelvin».</p>
      {failed ? <p role="alert">No pude cargar las respuestas. Vuelve a abrir el chat para reintentar.</p> : !entries ? <p>Cargando respuestas…</p> :
        !questions.length && <div className="space-y-2">
          {['verify', 'all', 'download', 'schedule', 'cycle'].map(id => entries.find(item => item.id === id)).map(item => item &&
            <button key={item.id} type="button" className="btn-secondary block text-left text-xs" onClick={() => ask(item.question)}>{item.question}</button>)}
        </div>}
      {entries && questions.map((q, i) => <div key={i} className="space-y-2">
        <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-tr-sm bg-royal px-4 py-2.5 text-white">{q}</p>
        <div className="surface-card rounded-tl-sm p-3"><Reply question={q} entries={entries} ask={ask} />
          {reporting && <Feedback question={q} />}
        </div>
      </div>)}
    </div>
    <form className="border-t border-slate-200 p-3" onSubmit={event => { event.preventDefault(); ask(draft); }}>
      {notice && <p role="status" className="mb-2 rounded-xl bg-amber-50 p-2 text-xs text-amber-950">{notice}</p>}
      <div className="flex gap-2">
        <input ref={input} autoFocus value={draft} onChange={e => setDraft(e.target.value)} aria-label="Tu pregunta" placeholder="Escribe tu pregunta…" className="input min-w-0 text-base" maxLength={250} autoComplete="off" />
        <button className="btn-primary px-3" aria-label="Preguntar" disabled={!draft.trim() || !entries}><Icon name="arrow-right" className="h-5 w-5" /></button>
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">El servidor revisa cada mensaje para prevenir abusos. Solo se guarda el texto si lo envías a revisión. Evita datos personales.</p>
    </form>
  </section>;
}
