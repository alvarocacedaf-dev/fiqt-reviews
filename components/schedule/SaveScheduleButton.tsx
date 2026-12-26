'use client';

import { useRef, useState } from 'react';
import { saveAccountSchedule } from '@/app/armar-horario/actions';
import { Icon } from '@/components/ui/Icon';
import { savedScheduleKey, schedulePreference, SCHEDULE_TERM, type SavedChoice } from '@/lib/schedule/saved';

type Props = SavedChoice & {
  accountId?: string;
  saved?: boolean;
  importLocal?: boolean;
  onSaved?: () => void;
  onMessage: (message: string) => void;
};

export function SaveScheduleButton({ accountId, schedule, position, saved, importLocal, onSaved, onMessage }: Props) {
  const busy = useRef(false);
  const [pending, setPending] = useState(false);

  async function save() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    onMessage('');
    try {
      if (accountId) {
        const result = await saveAccountSchedule(accountId, schedulePreference(schedule, position), Boolean(importLocal));
        if (result.error) return onMessage(result.error);
      }
      try {
        localStorage.setItem(savedScheduleKey(accountId), JSON.stringify({
          academicTerm: SCHEDULE_TERM, schedule, position, savedAt: new Date().toISOString(),
        }));
      } catch {
        if (!accountId) return onMessage('No se pudo guardar en este navegador. Puedes conservar la imagen del horario.');
      }
      onSaved?.();
      onMessage(accountId
        ? 'Horario guardado en tu cuenta. Puedes verlo en Mi ciclo desde tus otros dispositivos.'
        : 'Horario guardado en este navegador.');
    } catch {
      onMessage('No se pudo confirmar el guardado en tu cuenta. Revisa tu conexión y vuelve a intentarlo.');
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <button type="button" className="btn-primary gap-2 text-sm" disabled={pending || (saved && importLocal)} onClick={save}>
      <Icon className="h-4 w-4" name="check" />
      {pending ? 'Guardando…' : saved ? 'Horario guardado' : importLocal ? 'Guardar en mi cuenta' : 'Guardar horario'}
    </button>
  );
}
