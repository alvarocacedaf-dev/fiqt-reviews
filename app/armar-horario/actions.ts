'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { restoreAccountSchedule, SCHEDULE_KEY } from '@/lib/schedule/account';
import { schedulePreference } from '@/lib/schedule/saved';

export async function saveAccountSchedule(
  accountId: string,
  preference: ReturnType<typeof schedulePreference>,
  importLocal = false,
) {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user || user.id !== accountId) return { error: 'Tu sesión cambió. Recarga la página antes de guardar.' };

  if (importLocal && restoreAccountSchedule(user.user_metadata?.[SCHEDULE_KEY])) {
    return { error: 'Ya hay un horario en tu cuenta. Recarga la página para consultarlo.' };
  }
  const choice = restoreAccountSchedule(preference);
  if (!choice) return { error: 'Ese horario ya no coincide con la carga académica. Genera uno nuevo.' };

  const { error } = await db.auth.updateUser({
    data: { [SCHEDULE_KEY]: schedulePreference(choice.schedule, choice.position) },
  });
  if (error) return { error: 'No se pudo guardar en tu cuenta. Inténtalo de nuevo.' };
  revalidatePath('/mi-ciclo');
  revalidatePath('/horario');
  revalidatePath('/armar-horario');
  return { error: null };
}
