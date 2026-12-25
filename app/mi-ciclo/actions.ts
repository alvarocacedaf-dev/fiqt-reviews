'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { courseKey, MY_COURSES_KEY } from '@/lib/myCycle';

export async function saveMyCourses(accountId: string, keys: string[]) {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user || user.id !== accountId) {
    return { error: 'Tu sesión cambió. Recarga la página antes de guardar.' };
  }
  if (!Array.isArray(keys) || keys.some(key => typeof key !== 'string')) {
    return { error: 'La selección de cursos no es válida.' };
  }
  const { data, error } = await db.from('courses').select('id,code');
  if (error || !data) return { error: 'No se pudo consultar el catálogo. Vuelve a intentarlo.' };
  const catalog = new Set(data.map(courseKey));
  if (keys.some(key => !catalog.has(key))) {
    return { error: 'El catálogo cambió. Recarga la página y revisa tu selección.' };
  }
  const { error: saveError } = await db.auth.updateUser({
    data: { [MY_COURSES_KEY]: [...new Set(keys)] },
  });
  if (saveError) return { error: 'No se guardaron tus cursos. Vuelve a intentarlo.' };
  revalidatePath('/mi-ciclo');
  return { error: null };
}
