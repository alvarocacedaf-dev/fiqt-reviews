'use client';

import { useState, useTransition } from 'react';
import { discardQuestion, saveEntry } from '@/app/admin/asistente/actions';
import { destinations, type Entry, type PendingQuestion } from '@/lib/assistant/knowledge';
import { phrase } from '@/lib/assistant/match';
import { Reply } from './Reply';

const tabs = ['Respuestas', 'Pendientes', 'Probar'] as const;
const blank: Entry = {id: '', question: '', aliases: [], path: null, answer: '', enabled: true};
type Draft = {entry: Entry; source?: PendingQuestion};

export function AssistantTraining({ entries, pending, readOnly }: {
  entries: Entry[]; pending: PendingQuestion[]; readOnly: boolean;
}) {
  const [tab, setTab] = useState<typeof tabs[number]>('Respuestas');
  const [filter, setFilter] = useState('');
  const [test, setTest] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, start] = useTransition();
  const active = entries.filter(e => e.enabled);
  const filtered = entries.filter(item => [item.question, item.answer, ...item.aliases].some(text => phrase(text).includes(phrase(filter))));

  function edit(next: Draft | null) {
    setMessage('');
    setError('');
    setDraft(next);
  }
  function run(action: () => Promise<string | null>, success: string) {
    setError('');
    setMessage('');
    start(async () => {
      try {
        const issue = await action();
        if (issue) return setError(issue);
        setDraft(null);
        setMessage(success);
      } catch {
        setError('Comprueba la conexión y vuelve a intentarlo.');
      }
    });
  }

  return <section className="panel space-y-4 text-sm text-ink [overflow-wrap:anywhere]">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p><strong>{active.length}</strong> respuestas activas · <strong>{active.reduce((n, e) => n + e.aliases.length, 0)}</strong> variantes</p>
      {!draft && !readOnly && <button disabled={busy} className="btn-primary" onClick={() => { setTab('Respuestas'); edit({entry: blank}); }}>+ Nueva respuesta</button>}
    </div>
    {!draft && <div className="flex flex-wrap gap-2">
      {tabs.map(name => <button key={name} disabled={busy} aria-pressed={tab === name} onClick={() => { setTab(name); edit(null); }}
        className={tab === name ? 'btn-primary' : 'btn-secondary'}>{name}{name === 'Pendientes' && ' (' + pending.length + ')'}</button>)}
    </div>}
    {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-emerald-800">{message}</p>}
    {draft ? <Editor draft={draft} entries={entries} busy={busy} error={error} cancel={() => edit(null)}
      save={entry => run(() => saveEntry(entry, draft.source?.id ?? null), 'Respuesta guardada. Puedes comprobarla en «Probar».')} /> : <>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {tab === 'Respuestas' && <>
        <input className="input" type="search" placeholder="Buscar una pregunta, variante o respuesta" aria-label="Buscar respuesta" value={filter} onChange={e => setFilter(e.target.value)} />
        {!filtered.length && <p>No hay resultados para esa búsqueda.</p>}
        <ul className="divide-y divide-slate-200">
          {filtered.map(item => <li key={item.id} className="flex flex-wrap items-center gap-3 py-4">
            <div className="min-w-0 flex-[1_1_16rem]">
              <h3 className="font-bold">{item.question}</h3>
              <p className="mt-1 line-clamp-2 text-slate-600">{item.answer}</p>
              <p className="mt-2 text-xs text-slate-500">{item.enabled ? 'Activa' : 'Pausada'} · {item.aliases.length} variantes {item.path && ' · ' + destinations[item.path]}</p>
            </div>
            {!readOnly && <div className="flex gap-3">
              <button disabled={busy} className="btn-secondary" onClick={() => edit({entry: item})}>Editar</button>
              <button disabled={busy} className="font-semibold text-royal" onClick={() => run(() => saveEntry({...item, enabled: !item.enabled}, null), item.enabled ? 'Respuesta pausada.' : 'Respuesta activada.')}>{item.enabled ? 'Pausar' : 'Activar'}</button>
            </div>}
          </li>)}
        </ul>
      </>}
      {tab === 'Pendientes' && <>
        <p className="text-slate-600">Aquí aparecen las dudas enviadas a revisión. Antes de publicar, retira cualquier dato personal de la pregunta y sus variantes.</p>
        {!pending.length && <p className="rounded-xl bg-blue-50 p-4">No hay dudas pendientes.</p>}
        {pending.map(q => <div key={q.id} className="surface-card space-y-2 p-4">
          <h3 className="font-bold">{q.question}</h3>
          <p className="text-xs text-slate-600">{q.hits} {q.hits === 1 ? 'envío' : 'envíos'} · Último el {new Date(q.last_seen).toLocaleDateString('es-PE', {timeZone: 'America/Lima'})}</p>
          {!readOnly && <div className="flex flex-wrap gap-3">
            <button className="btn-primary" disabled={busy} onClick={() => edit({entry: {...blank, question:q.question}, source:q})}>Enseñar respuesta</button>
            <button className="font-bold text-red-700" disabled={busy} onClick={() => {
              if (window.confirm('¿Descartar esta duda sin enseñarla al asistente?')) run(() => discardQuestion(q.id), 'Duda descartada.');
            }}>Descartar</button>
          </div>}
        </div>)}
      </>}
      {tab === 'Probar' && <>
        <label className="block font-bold">Simula una consulta de estudiante
          <input className="input mt-2 font-normal" placeholder="Ej. ¿Cómo guardo mi horario?" maxLength={250} value={test} onChange={e => setTest(e.target.value)} />
        </label>
        {test.trim() && <div className="rounded-xl bg-blue-50 p-4"><Reply question={test} entries={entries} ask={setTest} /></div>}
        <p className="text-xs text-slate-600">Las pruebas usan las respuestas activas y no se envían a la bandeja de pendientes.</p>
      </>}
    </>}
  </section>;
}

function Editor({draft, entries, cancel, save, busy, error}: {
  draft: Draft; entries: Entry[]; cancel: () => void; save: (entry: Entry) => void; busy: boolean; error: string;
}) {
  const [entry, setEntry] = useState(draft.entry);
  function select(id: string) {
    const selected = entries.find(item => item.id === id);
    if (!selected) return setEntry(draft.entry);
    const question = draft.entry.question;
    const present = [selected.question, ...selected.aliases].some(text => phrase(text) === phrase(question));
    setEntry({...selected, aliases: present ? selected.aliases : [...selected.aliases, question]});
  }
  return <form onSubmit={e => { e.preventDefault(); save(entry); }}>
    <fieldset disabled={busy} className="min-w-0 space-y-4">
      <legend className="mb-3 text-lg font-bold">{draft.source ? 'Enseñar al asistente' : entry.id ? 'Editar respuesta' : 'Nueva respuesta'}</legend>
      {draft.source && <label className="block rounded-xl bg-blue-50 p-4">Duda recibida — {draft.source.question}
        <select className="input mt-2 bg-white" aria-label="Elegir respuesta" value={entry.id} onChange={e => select(e.target.value)}>
          <option value="">Crear una nueva respuesta</option>
          {entries.filter(item => item.enabled).map(item => <option key={item.id} value={item.id}>Añadir como variante de «{item.question}»</option>)}
        </select>
      </label>}
      <label className="block">Pregunta principal
        <input required minLength={3} maxLength={250} className="input mt-1" value={entry.question} onChange={e => setEntry({...entry, question:e.target.value})} />
      </label>
      <label className="block">Otras formas de preguntar (una por línea)
        <textarea rows={4} className="input mt-1" placeholder="Escribe ejemplos de lo que diría un estudiante" value={entry.aliases.join('\n')} onChange={e => setEntry({...entry, aliases:e.target.value.split('\n')})} />
      </label>
      <label className="block">Respuesta
        <textarea required minLength={3} maxLength={1500} rows={5} className="input mt-1" value={entry.answer} onChange={e => setEntry({...entry, answer:e.target.value})} />
      </label>
      <label className="block">Enlace del sitio
        <select className="input mt-1 bg-white" value={entry.path ?? ''} onChange={e => setEntry({...entry, path:(e.target.value || null) as Entry['path']})}>
          <option value="">Sin enlace</option>
          {Object.entries(destinations).map(([path, name]) => <option key={path} value={path}>{name}</option>)}
        </select>
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn-primary">{busy ? 'Guardando…' : entry.enabled ? 'Guardar y publicar' : 'Guardar sin activar'}</button>
        <button className="btn-secondary" type="button" onClick={cancel}>Cancelar</button>
      </div>
    </fieldset>
  </form>;
}
