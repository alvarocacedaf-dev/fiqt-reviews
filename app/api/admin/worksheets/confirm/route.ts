import { after, NextResponse } from 'next/server';
import { processUploadedExam } from '@/lib/questionBankWorker';
import { createAdminClient } from '@/lib/supabase/admin';
import { getAdminApiContext } from '@/lib/adminApi';
import { createR2PresignedUrl, deleteR2Object } from '@/lib/r2';
import { isWorksheetExamTypeAllowed } from '@/lib/worksheetCategoryRules';
import { canonicalizeWorksheetFileName } from '@/lib/worksheetFileNaming';

export const runtime = 'nodejs';
export const maxDuration = 300;

type ConfirmBody = {
  courseId?: string;
  title?: string;
  examType?: string;
  academicTerm?: string;
  key?: string;
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
};

export async function POST(request: Request) {
  const context = await getAdminApiContext();
  if ('error' in context) {
    return NextResponse.json({ error: context.error }, { status: context.status });
  }

  let key = '';
  let confirmedTitle = '';
  try {
    const body = await request.json() as ConfirmBody;
    const courseId = body.courseId?.trim() ?? '';
    key = body.key?.trim() ?? '';
    const fileSize = Number(body.fileSize);
    const expectedPrefix = `admin-worksheets/${courseId}/${context.user.id}/`;
    if (
      !courseId
      || !key.startsWith(expectedPrefix)
      || !body.fileName
      || !body.title?.trim()
      || !Number.isSafeInteger(fileSize)
      || fileSize < 1
      || fileSize > 100 * 1024 * 1024
    ) {
      return NextResponse.json({ error: 'No se pudo validar el archivo subido.' }, { status: 400 });
    }
    const [{ data: course }, { data: courseCatalog }] = await Promise.all([
      context.db.from('courses').select('code,name').eq('id', courseId).maybeSingle(),
      context.db.from('courses').select('name'),
    ]);
    if (!course) {
      return NextResponse.json({ error: 'El curso seleccionado no existe.' }, { status: 400 });
    }
    if (!isWorksheetExamTypeAllowed(course.code, body.examType ?? '')) {
      return NextResponse.json({ error: 'El tipo de evaluación no es válido.' }, { status: 400 });
    }
    const namingResult = canonicalizeWorksheetFileName({
      fileName: body.fileName,
      examType: body.examType ?? '',
      courseName: course.name,
      courseCode: course.code,
      academicTerm: body.academicTerm ?? '',
      courseNames: (courseCatalog ?? []).map(item => item.name),
    });
    if (namingResult.error) {
      await deleteR2Object(key).catch(() => undefined);
      key = '';
      return NextResponse.json({ error: namingResult.error }, { status: 400 });
    }

    const { error: rateLimitError } = await context.db.rpc('consume_action_rate_limit', {
      p_action: 'worksheet_upload_confirm',
    });
    if (rateLimitError) {
      return NextResponse.json({ error: rateLimitError.message }, { status: 429 });
    }

    const uploadedObject = await fetch(createR2PresignedUrl('HEAD', key, 300), { method: 'HEAD' });
    const uploadedSize = Number(uploadedObject.headers.get('content-length'));
    if (!uploadedObject.ok || uploadedSize !== fileSize) {
      throw new Error('R2 no confirmó que el archivo se haya subido completamente.');
    }

    confirmedTitle = namingResult.title ?? body.title.trim().slice(0, 160);
    const { data: registered, error } = await context.db.from('admin_worksheets').insert({
      course_id: courseId,
      title: confirmedTitle,
      exam_type: body.examType,
      academic_term: namingResult.academicTerm?.slice(0, 20) || null,
      file_path: key,
      file_name: body.fileName,
      mime_type: body.mimeType || null,
      file_size: fileSize,
      uploaded_by: context.user.id,
      storage_provider: 'r2',
    }).select('id').single();
    if (error) throw new Error(error.message);
    key = ''; // Registration succeeded: a later background failure must not delete it.
    after(() => processUploadedExam(registered.id));
    // Registration is not publication in the question bank. Report that distinction
    // without making a successful upload fail if this secondary lookup is unavailable.
    let bankNotice: string | undefined;
    try {
      const job = await createAdminClient().from('exam_bank_jobs').select('id').eq('worksheet_id', registered.id).maybeSingle();
      if (job.error) bankNotice = 'Archivo guardado. No se pudo comprobar su incorporación al banco de preguntas; revisa el panel.';
      else if (job.data) bankNotice = /\.docx?$/i.test(body.fileName!)
        ? 'Este Word necesita un PDF asociado para preparar sus preguntas. Después, el propietario debe revisar y aprobar los recortes en Banco de preguntas.'
        : 'Examen enviado al procesamiento del banco. Sus preguntas entrarán al generador después de que el propietario revise y apruebe los recortes en Banco de preguntas.';
    } catch { bankNotice = 'Archivo guardado. Consulta el estado de incorporación en Banco de preguntas.'; }
    return NextResponse.json({ ok: true, bankNotice });
  } catch (error) {
    if (key) await deleteR2Object(key).catch(() => undefined);
    const message = error instanceof Error ? error.message : 'No se pudo registrar el archivo.';
    const duplicate = /plancha\b[\s\S]*ya ha sido subida/i.test(message);
    return NextResponse.json({
      error: duplicate && confirmedTitle
        ? `La plancha “${confirmedTitle}” ya ha sido subida.`
        : message,
    }, { status: duplicate ? 409 : 500 });
  }
}
