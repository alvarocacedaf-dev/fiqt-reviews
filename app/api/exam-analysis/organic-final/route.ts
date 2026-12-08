import { NextResponse } from 'next/server';
import { physicsExamAccess } from '@/lib/physicsExamAccess';
import { EXAM_GENERATORS } from '@/lib/examGeneratorConfig';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const access = await physicsExamAccess(EXAM_GENERATORS['qu328-final'].courseId);
    if (access !== 200) return NextResponse.json({ error: 'Necesitas acceso a Química Orgánica I.' }, { status: access, headers: { 'Cache-Control': 'private, no-store' } });
    const { data, error } = await createAdminClient().storage.from('admin-worksheets')
      .download('exam-analysis/qu328-final/Analisis_final_Quimica_Organica_I_2018-2026.pdf');
    if (error || !data) throw new Error('PDF unavailable');
    return new Response(Buffer.from(await data.arrayBuffer()), { headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Analisis_final_Quimica_Organica_I_2018-2026.pdf"',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    } });
  } catch {
    return NextResponse.json({ error: 'No se pudo descargar el análisis.' }, { status: 503, headers: { 'Cache-Control': 'private, no-store' } });
  }
}
