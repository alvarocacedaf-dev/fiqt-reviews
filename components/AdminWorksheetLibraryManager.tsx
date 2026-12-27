'use client';
import { groupPracticeFiles } from '@/lib/worksheetPracticeFolders';
import { EXAM_GENERATORS } from '@/lib/examGeneratorConfig';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { compareAssessmentWorksheetFiles, compareWorksheetTitles } from '@/lib/worksheetSorting';
import { isWorksheetExamTypeAllowed, worksheetPracticeReplacementLabel } from '@/lib/worksheetCategoryRules';
import { toggleAdminWorksheetCourse } from '@/app/planchas-administracion/actions';
import { REWARD_THRESHOLDS } from '@/lib/rewardThresholds';
import { FolderDownloadButton } from '@/components/FolderDownloadButton';
import { OrganicFinalAnalysis } from '@/components/OrganicFinalAnalysis';
import { canonicalizeWorksheetFileName, worksheetFileFormat } from '@/lib/worksheetFileNaming';
import { formatFileType } from '@/lib/filePresentation';
import { worksheetUploadErrorMessage } from '@/lib/worksheetUploadError';

const WORKSHEET_MAX_FILE_SIZE = 100 * 1024 * 1024;
const MATERIAL_MAX_FILE_SIZE = 100 * 1024 * 1024;
const VIDEO_MAX_FILE_SIZE = 1024 * 1024 * 1024;
const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.m4v'];
const ACCEPTED_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.webp', '.pdf', '.doc', '.docx',
  '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.zip', ...VIDEO_EXTENSIONS,
];

type CourseOption = {
  id: string;
  code: string | null;
  name: string;
  cycle_id?: number | null;
};

type CycleOption = {
  id: number;
  number: number;
  name: string;
};

type ExamType = 'practice' | 'midterm' | 'final' | 'substitute' | 'quiz' | 'other' | 'books' | 'guided_practice' | 'classes' | 'videos';
type LibraryType = 'worksheets' | 'materials';

type WorksheetFile = {
  id: string;
  course_id: string;
  title: string;
  exam_type: ExamType;
  academic_term: string | null;
  file_path?: string;
  file_name: string;
  mime_type: string | null;
  file_size: number;
  created_at: string;
  storage_provider: 'supabase' | 'r2' | 'b2' | 'youtube' | 'public';
  signed_url?: string | null;
};

const FOLDER_CATEGORIES: { type: ExamType; label: string }[] = [
  { type: 'practice', label: 'Prácticas calificadas' },
  { type: 'midterm', label: 'Exámenes parciales' },
  { type: 'final', label: 'Exámenes finales' },
  { type: 'substitute', label: 'Exámenes sustitutorios' },
];

const UPLOAD_EXAM_CATEGORIES: { type: ExamType; label: string }[] = [
  { type: 'practice', label: 'Práctica calificada' },
  { type: 'quiz', label: 'Control o paso' },
  { type: 'midterm', label: 'Examen parcial' },
  { type: 'final', label: 'Examen final' },
  { type: 'substitute', label: 'Examen sustitutorio' },
  { type: 'other', label: 'Otro' },
];

const LEGACY_CATEGORY_LABELS: Partial<Record<ExamType, string>> = {
  quiz: 'Controles o pasos',
  other: 'Otros materiales',
};

const MATERIAL_CATEGORIES: { type: ExamType; label: string }[] = [
  { type: 'books', label: 'Libros' },
  { type: 'guided_practice', label: 'Prácticas dirigidas' },
  { type: 'classes', label: 'Clases' },
  { type: 'videos', label: 'Videos de clases' },
  { type: 'other', label: 'Otros' },
];

export function worksheetLibraryCycleLabel(cycleNumber: number) {
  if (cycleNumber === 11) return 'Cursos electivos';
  if (cycleNumber === 12) return 'Cursos complementarios';
  return `Ciclo ${cycleNumber}`;
}

export function worksheetLibraryLinkTarget(isPhoneViewport: boolean) {
  return isPhoneViewport ? '_self' : '_blank';
}

function visibleFileName(title: string, storedFileName: string) {
  const extension = storedFileName.match(/\.[A-Za-z0-9]{1,10}$/)?.[0] ?? '';
  if (!extension || title.toLocaleLowerCase().endsWith(extension.toLocaleLowerCase())) return title;
  return `${title}${extension.toLocaleLowerCase()}`;
}

function worksheetViewerUrl(file: WorksheetFile) {
  const query = new URLSearchParams({
    fileName: visibleFileName(file.title, file.file_name),
    mimeType: file.mime_type || '',
    title: file.title,
  });
  return `/planchas-administracion/archivo/${encodeURIComponent(file.id)}?${query.toString()}`;
}

async function readApiResponse(response: Response) {
  const result = await response.json().catch(() => ({})) as {
    error?: string;
    key?: string;
    uploadUrl?: string;
    bankNotice?: string;
  };
  if (!response.ok) throw new Error(result.error || 'La operación no pudo completarse.');
  return result;
}

async function uploadLibraryFile({
  file,
  courseId,
  title,
  examType,
  academicTerm,
  libraryType,
  apiBaseOverride,
}: {
  file: File;
  courseId: string;
  title: string;
  examType: ExamType;
  academicTerm: string;
  libraryType: LibraryType;
  apiBaseOverride?: string;
}) {
  const apiBase = apiBaseOverride ?? (libraryType === 'materials' ? '/api/admin/course-materials' : '/api/admin/worksheets');
  const prepared = await readApiResponse(await fetch(`${apiBase}/upload-url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ courseId, fileName: file.name, fileSize: file.size }),
  }));
  if (!prepared.key || !prepared.uploadUrl) throw new Error('El almacenamiento no devolvió una URL de subida válida.');

  let uploadResponse: Response;
  try {
    uploadResponse = await fetch(prepared.uploadUrl, {
      method: 'PUT',
      headers: file.type ? { 'Content-Type': file.type } : undefined,
      body: file,
    });
  } catch {
    throw new Error(
      'No se pudo conectar con el almacenamiento. Verifica que el dominio actual esté autorizado en la política CORS de Cloudflare R2.',
    );
  }
  if (!uploadResponse.ok) {
    throw new Error(`El almacenamiento rechazó la subida de “${file.name}” (${uploadResponse.status}).`);
  }

  try {
    return await readApiResponse(await fetch(`${apiBase}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId,
        title,
        ...(libraryType === 'materials' ? { materialType: examType } : { examType }),
        academicTerm,
        key: prepared.key,
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
      }),
    }));
  } catch (error) {
    throw new Error(worksheetUploadErrorMessage({ error, fileName: file.name, title }));
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Lima',
  }).format(new Date(value));
}

function formatBytes(value: number) {
  if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export function AdminWorksheetUploadForm({
  courses,
  libraryType = 'worksheets',
  apiBaseOverride,
  submitLabel,
}: {
  courses: CourseOption[];
  libraryType?: LibraryType;
  apiBaseOverride?: string;
  submitLabel?: string;
}) {
  const router = useRouter();
  const isDonationForm = apiBaseOverride === '/api/worksheet-donations';
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [bankNotices, setBankNotices] = useState<string[]>([]);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedExamType, setSelectedExamType] = useState<ExamType>(isDonationForm ? 'practice' : 'other');
  const [selectedAcademicTerm, setSelectedAcademicTerm] = useState('');
  const [videoSource, setVideoSource] = useState<'file' | 'youtube'>('file');
  const selectedCourseCode = courses.find(course => course.id === selectedCourseId)?.code;
  const selectedCourseName = courses.find(course => course.id === selectedCourseId)?.name ?? '[nombre del curso]';
  const availableExamCategories = UPLOAD_EXAM_CATEGORIES.filter(category => (
    isWorksheetExamTypeAllowed(selectedCourseCode, category.type)
    && (!isDonationForm || ['practice', 'midterm', 'final', 'substitute'].includes(category.type))
  ));

  useEffect(() => {
    if (
      libraryType === 'worksheets'
      && !isWorksheetExamTypeAllowed(selectedCourseCode, selectedExamType)
    ) {
      setSelectedExamType(availableExamCategories[0]?.type ?? 'practice');
    }
  }, [availableExamCategories, libraryType, selectedCourseCode, selectedExamType]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = new FormData(event.currentTarget);
    const courseId = String(form.get('course_id') ?? '');
    const title = String(form.get('title') ?? '').trim();
    const examType = String(form.get('exam_type') ?? 'other');
    const academicTerm = String(form.get('academic_term') ?? '').trim();
    const youtubeUrl = String(form.get('youtube_url') ?? '').trim();
    const files = form.getAll('files').filter((value): value is File => value instanceof File && value.size > 0);

    if (!courseId || (!files.length && !(libraryType === 'materials' && selectedExamType === 'videos' && videoSource === 'youtube' && youtubeUrl))) {
      setMessage({ type: 'error', text: 'Selecciona un curso y agrega un archivo o enlace de YouTube.' });
      return;
    }
    if (title && files.length > 1) {
      setMessage({ type: 'error', text: 'El título personalizado solo puede usarse al subir un archivo.' });
      return;
    }

    try {
      setPending(true);
      setMessage(null);
      setBankNotices([]);

      if (libraryType === 'materials' && selectedExamType === 'videos' && videoSource === 'youtube') {
        if (!title) throw new Error('Escribe un título para el video de YouTube.');
        await readApiResponse(await fetch('/api/admin/course-materials/youtube', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ courseId, title, academicTerm, youtubeUrl }),
        }));
        formRef.current?.reset();
        setMessage({ type: 'success', text: 'El video de YouTube se agregó correctamente.' });
        router.refresh();
        return;
      }

      for (const file of files) {
        const extension = file.name.includes('.') ? `.${file.name.split('.').pop()!.toLowerCase()}` : '';
        if (!ACCEPTED_EXTENSIONS.includes(extension)) {
          throw new Error(`El formato de “${file.name}” no está permitido.`);
        }
        const isVideoFile = VIDEO_EXTENSIONS.includes(extension);
        if (libraryType === 'materials' && selectedExamType === 'videos' && !isVideoFile) {
          throw new Error('Los videos deben estar en formato MP4, WebM o M4V.');
        }
        if (libraryType === 'materials' && selectedExamType !== 'videos' && isVideoFile) {
          throw new Error('Selecciona “Videos de clases” para subir un video.');
        }
        const maxFileSize = libraryType === 'materials' && selectedExamType === 'videos'
          ? VIDEO_MAX_FILE_SIZE
          : libraryType === 'materials' ? MATERIAL_MAX_FILE_SIZE : WORKSHEET_MAX_FILE_SIZE;
        if (file.size > maxFileSize) {
          throw new Error(`“${file.name}” supera el límite de ${selectedExamType === 'videos' ? '1 GB' : '100 MB'}.`);
        }
        const namingResult = canonicalizeWorksheetFileName({
          fileName: file.name,
          examType,
          courseName: selectedCourseName,
          courseCode: selectedCourseCode,
          academicTerm,
        });
        if (namingResult.error) throw new Error(namingResult.error);

        const displayTitle = namingResult.title || title || file.name.replace(/\.[^.]+$/, '');
        const uploaded = await uploadLibraryFile({
          file,
          courseId,
          title: displayTitle,
          examType: examType as ExamType,
          academicTerm: namingResult.academicTerm ?? academicTerm,
          libraryType,
          apiBaseOverride,
        });
        if (uploaded.bankNotice) setBankNotices(current => [...new Set([...current, uploaded.bankNotice!])]);
      }

      formRef.current?.reset();
      setMessage({
        type: 'success',
        text: `${files.length} archivo${files.length === 1 ? '' : 's'} guardado${files.length === 1 ? '' : 's'} correctamente.`,
      });
      router.refresh();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'No se pudieron subir los archivos.',
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit} ref={formRef}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm font-bold text-slate-700">
          Carpeta del curso
          <select
            className="input mt-1"
            name="course_id"
            onChange={event => setSelectedCourseId(event.currentTarget.value)}
            required
            value={selectedCourseId}
          >
            <option value="">Selecciona un curso</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>
                {course.code || 'Sin código'} — {course.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-bold text-slate-700">
          {libraryType === 'materials' ? 'Tipo de material' : 'Tipo de evaluación'}
          <select
            className="input mt-1"
            name="exam_type"
            onChange={event => setSelectedExamType(event.currentTarget.value as ExamType)}
            value={selectedExamType}
          >
            {libraryType === 'materials' ? (
              <>
                <option value="books">Libros</option>
                <option value="guided_practice">Prácticas dirigidas</option>
                <option value="classes">Clases</option>
                <option value="videos">Videos de clases</option>
                <option value="other">Otros</option>
              </>
            ) : (
              availableExamCategories.map(category => (
                <option key={category.type} value={category.type}>{category.label}</option>
              ))
            )}
          </select>
        </label>

        <label className="text-sm font-bold text-slate-700">
          Ciclo académico
          <input
            className="input mt-1"
            maxLength={20}
            name="academic_term"
            onChange={event => setSelectedAcademicTerm(event.currentTarget.value)}
            placeholder="Ejemplo: 2026-1"
          />
        </label>

        <label className="text-sm font-bold text-slate-700">
          Título personalizado
          <input className="input mt-1" maxLength={160} name="title" placeholder="Opcional si subes un solo archivo" />
        </label>
      </div>

      {libraryType === 'materials' && selectedExamType === 'videos' && (
        <fieldset className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <legend className="px-1 text-sm font-black text-ink">Origen del video</legend>
          <div className="flex flex-wrap gap-5 text-sm text-slate-700">
            <label className="flex items-center gap-2">
              <input checked={videoSource === 'file'} onChange={() => setVideoSource('file')} type="radio" />
              Subir video directamente
            </label>
            <label className="flex items-center gap-2">
              <input checked={videoSource === 'youtube'} onChange={() => setVideoSource('youtube')} type="radio" />
              Agregar enlace de YouTube
            </label>
          </div>
          {videoSource === 'youtube' && (
            <label className="mt-4 block text-sm font-bold text-slate-700">
              Enlace de YouTube
              <input className="input mt-1" name="youtube_url" placeholder="https://www.youtube.com/watch?v=..." required type="url" />
            </label>
          )}
        </fieldset>
      )}

      {worksheetFileFormat(selectedExamType, selectedCourseName, selectedAcademicTerm) && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          <strong>Formato del nombre de tu archivo:</strong>{' '}
          {worksheetFileFormat(selectedExamType, selectedCourseName, selectedAcademicTerm)}
          <strong className="mt-2 block">También se acepta el ciclo al inicio, el código oficial del curso y abreviaturas como PC o Susti.</strong>
        </p>
      )}

      {!(libraryType === 'materials' && selectedExamType === 'videos' && videoSource === 'youtube') && (
      <label className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50 p-5 text-center text-sm font-bold text-royal">
        Selecciona uno o varios {libraryType === 'materials' ? 'materiales' : 'archivos de planchas'}
        <input
          accept={ACCEPTED_EXTENSIONS.join(',')}
          className="mt-3 block w-full text-sm text-slate-600"
          multiple
          name="files"
          required
          type="file"
        />
        <span className="mt-2 block text-xs font-normal text-slate-500">
          {selectedExamType === 'videos'
            ? 'MP4, WebM o M4V. Máximo 1 GB por video. Se recomienda MP4 con H.264 y audio AAC.'
            : 'Imágenes, PDF, Office, TXT o ZIP. Máximo 100 MB por archivo.'}
        </span>
      </label>
      )}

      {bankNotices.map(note => <p key={note} role="status" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{note}</p>)}
      {message && (
        <p className={`rounded-xl p-3 text-sm font-bold ${
          message.type === 'success'
            ? 'bg-emerald-50 text-emerald-800'
            : 'bg-red-50 text-red-800'
        }`}>
          {message.text}
        </p>
      )}

      <button className="btn-primary justify-self-start" disabled={pending} type="submit">
        {pending ? 'Guardando archivos…' : submitLabel ?? 'Guardar en la carpeta'}
      </button>
    </form>
  );
}

type UploadDraft = {
  courseId: string;
  examType: ExamType;
  files: File[];
  academicTerm: string;
  title: string;
};

export function AdminWorksheetLibraryTree({
  initialCourseId,
  initialCycleId,
  canManageFiles = true,
  cycles,
  courses,
  files,
  readOnly = false,
  libraryType = 'worksheets',
  folderCounts,
  paginated = false,
  selectableCourseLimit,
  selectedCourseIds = [],
  unlockAllCourses = false,
  singleCourse = false,
}: {
  initialCourseId?: string;
  initialCycleId?: number;
  canManageFiles?: boolean;
  cycles: CycleOption[];
  courses: CourseOption[];
  files: WorksheetFile[];
  readOnly?: boolean;
  libraryType?: LibraryType;
  folderCounts?: Record<string, number>;
  paginated?: boolean;
  selectableCourseLimit?: number;
  selectedCourseIds?: string[];
  unlockAllCourses?: boolean;
  singleCourse?: boolean;
}) {
  const router = useRouter();
  const [openCategories, setOpenCategories] = useState<string[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<{ courseId: string; examType: ExamType } | null>(null);
  const [uploadDraft, setUploadDraft] = useState<UploadDraft | null>(null);
  const [pending, setPending] = useState(false);
  const [bankNotices, setBankNotices] = useState<string[]>([]);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [pageFiles, setPageFiles] = useState<WorksheetFile[]>([]);
  const [folderTotal, setFolderTotal] = useState(0);
  const [loadingPage, setLoadingPage] = useState(false);
  const [pageError, setPageError] = useState('');
  const pageRequestId = useRef(0);
  const selectedFolderPanelRef = useRef<HTMLElement | null>(null);
  const scrollToSelectedFolderRef = useRef(false);
  const [unlockedCourses, setUnlockedCourses] = useState(() => new Set(selectedCourseIds));
  const [selectionError, setSelectionError] = useState('');
  const [savingCourseId, setSavingCourseId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFolder || !scrollToSelectedFolderRef.current) return;
    scrollToSelectedFolderRef.current = false;

    const frame = window.requestAnimationFrame(() => {
      selectedFolderPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [selectedFolder]);

  async function toggleCourseUnlock(courseId: string) {
    if (unlockAllCourses || selectableCourseLimit === undefined) return;
    const isSelected = unlockedCourses.has(courseId);
    if (isSelected) return;
    if (!isSelected && unlockedCourses.size >= selectableCourseLimit) {
      setSelectionError(`Puedes seleccionar hasta ${selectableCourseLimit} curso${selectableCourseLimit === 1 ? '' : 's'} con tu nivel actual.`);
      return;
    }
    const course = courses.find(item => item.id === courseId);
    if (!window.confirm(`¿Habilitar permanentemente las descargas de ${course?.code || ''} ${course?.name || 'este curso'}?`)) return;
    setSavingCourseId(courseId);
    setSelectionError('');
    const result = await toggleAdminWorksheetCourse(courseId, true);
    setSavingCourseId(null);
    if (result.error) {
      setSelectionError(result.error);
      return;
    }
    setUnlockedCourses(current => {
      const next = new Set(current);
      next.add(courseId);
      return next;
    });
  }

  function folderKey(courseId: string, examType: ExamType) {
    return `${courseId}:${examType}`;
  }

  function filesFor(courseId: string, examType: ExamType) {
    return files.filter(file => file.course_id === courseId && file.exam_type === examType);
  }

  function fileCountFor(courseId: string, examType: ExamType) {
    return paginated
      ? folderCounts?.[folderKey(courseId, examType)] ?? 0
      : filesFor(courseId, examType).length;
  }

  async function loadFolder(courseId: string, examType: ExamType) {
    if (!paginated) return;
    const requestId = ++pageRequestId.current;
    try {
      setLoadingPage(true);
      setPageError('');
      const response = await fetch(
        `/api/admin/worksheets/list?courseId=${encodeURIComponent(courseId)}&examType=${encodeURIComponent(examType)}&all=true`,
        { cache: 'no-store' },
      );
      const result = await response.json().catch(() => ({})) as {
        error?: string;
        files?: WorksheetFile[];
        total?: number;
      };
      if (!response.ok) throw new Error(result.error || 'No se pudo cargar esta carpeta.');
      if (requestId !== pageRequestId.current) return;
      setPageFiles(result.files ?? []);
      setFolderTotal(result.total ?? 0);
    } catch (error) {
      if (requestId !== pageRequestId.current) return;
      setPageFiles([]);
      setPageError(error instanceof Error ? error.message : 'No se pudo cargar esta carpeta.');
    } finally {
      if (requestId === pageRequestId.current) setLoadingPage(false);
    }
  }

  function toggleCategory(courseId: string, examType: ExamType) {
    const key = folderKey(courseId, examType);
    const isOpen = openCategories.includes(key);

    setOpenCategories(current => (
      isOpen
        ? current.filter(item => item !== key)
        : [key]
    ));
    if (!isOpen) scrollToSelectedFolderRef.current = true;
    setSelectedFolder(isOpen ? null : { courseId, examType });
    setMessage(null);
    if (!isOpen) void loadFolder(courseId, examType);
  }

  function selectFiles(
    courseId: string,
    examType: ExamType,
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const selectedFiles = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!selectedFiles.length) return;

    const key = folderKey(courseId, examType);
    setOpenCategories([key]);
    setSelectedFolder({ courseId, examType });
    setUploadDraft({
      courseId,
      examType,
      files: selectedFiles,
      academicTerm: '',
      title: '',
    });
    setMessage(null);
  }

  async function uploadSelectedFiles() {
    if (!uploadDraft || pending) return;
    if (uploadDraft.title.trim() && uploadDraft.files.length > 1) {
      setMessage({
        type: 'error',
        text: 'El título personalizado solo puede usarse al subir un archivo.',
      });
      return;
    }

    try {
      setPending(true);
      setMessage(null);
      setBankNotices([]);

      for (const file of uploadDraft.files) {
        const extension = file.name.includes('.') ? `.${file.name.split('.').pop()!.toLowerCase()}` : '';
        if (!ACCEPTED_EXTENSIONS.includes(extension)) {
          throw new Error(`El formato de “${file.name}” no está permitido.`);
        }
        const maxFileSize = libraryType === 'materials' && uploadDraft.examType === 'videos'
          ? VIDEO_MAX_FILE_SIZE
          : WORKSHEET_MAX_FILE_SIZE;
        if (uploadDraft.examType === 'videos' && !VIDEO_EXTENSIONS.includes(extension)) {
          throw new Error('Los videos deben estar en formato MP4, WebM o M4V.');
        }
        if (file.size > maxFileSize) {
          throw new Error(`“${file.name}” supera el límite de ${uploadDraft.examType === 'videos' ? '1 GB' : '100 MB'}.`);
        }

        const selectedCourse = courses.find(course => course.id === uploadDraft.courseId);
        const namingResult = canonicalizeWorksheetFileName({
          fileName: file.name,
          examType: uploadDraft.examType,
          courseName: selectedCourse?.name ?? '[nombre del curso]',
          courseCode: selectedCourse?.code,
          academicTerm: uploadDraft.academicTerm,
        });
        if (namingResult.error) throw new Error(namingResult.error);

        const displayTitle = namingResult.title || uploadDraft.title.trim() || file.name.replace(/\.[^.]+$/, '');
        const uploaded = await uploadLibraryFile({
          file,
          courseId: uploadDraft.courseId,
          title: displayTitle,
          examType: uploadDraft.examType,
          academicTerm: namingResult.academicTerm ?? uploadDraft.academicTerm,
          libraryType,
        });
        if (uploaded.bankNotice) setBankNotices(current => [...new Set([...current, uploaded.bankNotice!])]);
      }

      const savedCount = uploadDraft.files.length;
      setUploadDraft(null);
      setMessage({
        type: 'success',
        text: `${savedCount} archivo${savedCount === 1 ? '' : 's'} guardado${savedCount === 1 ? '' : 's'} correctamente.`,
      });
      router.refresh();
      if (paginated) void loadFolder(uploadDraft.courseId, uploadDraft.examType);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'No se pudieron subir los archivos.',
      });
    } finally {
      setPending(false);
    }
  }

  const selectedCourse = selectedFolder
    ? courses.find(course => course.id === selectedFolder.courseId) ?? null
    : null;
  const finalGenerator = Object.values(EXAM_GENERATORS).find(
    generator => generator.key.endsWith('-final') && generator.courseCode === selectedCourse?.code
  );
  const folderCategories = libraryType === 'materials' ? MATERIAL_CATEGORIES : FOLDER_CATEGORIES;
  function categoriesFor(course: CourseOption) {
    const practiceReplacementLabel = libraryType === 'worksheets'
      ? worksheetPracticeReplacementLabel(course.code)
      : null;
    const courseFolderCategories = practiceReplacementLabel
      ? [{ type: 'quiz' as ExamType, label: practiceReplacementLabel }, ...folderCategories]
      : folderCategories;
    const legacyCategories = libraryType === 'worksheets' ? (['quiz', 'other'] as ExamType[])
      .filter(type => !courseFolderCategories.some(category => category.type === type))
      .filter(type => fileCountFor(course.id, type))
      .map(type => ({ type, label: LEGACY_CATEGORY_LABELS[type] ?? 'Otros materiales' })) : [];
    return [...courseFolderCategories, ...legacyCategories].filter(category => (
      libraryType !== 'worksheets'
      || isWorksheetExamTypeAllowed(course.code, category.type)
    ));
  }
  const focused = singleCourse && readOnly && courses.length === 1 && cycles.length === 1 ? courses[0] : null;
  const selectedCategoryLabel = selectedFolder
    ? worksheetPracticeReplacementLabel(selectedCourse?.code) && selectedFolder.examType === 'quiz'
      ? worksheetPracticeReplacementLabel(selectedCourse?.code)
      : folderCategories.find(category => category.type === selectedFolder.examType)?.label
      ?? LEGACY_CATEGORY_LABELS[selectedFolder.examType]
      ?? 'Archivos'
    : '';
  const selectedFiles = paginated ? pageFiles : selectedFolder
    ? [...filesFor(selectedFolder.courseId, selectedFolder.examType)].sort(
      libraryType === 'worksheets' && ['practice', 'midterm', 'final', 'substitute'].includes(selectedFolder.examType)
        ? compareAssessmentWorksheetFiles
        : compareWorksheetTitles,
    )
    : [];

  const practiceFolders = libraryType === 'worksheets' && selectedFolder?.examType === 'practice';
  const fileGroups = practiceFolders ? groupPracticeFiles(selectedFiles) : [{ number: null, label: '', files: selectedFiles }];

  return (
    <div className={focused ? 'space-y-4' : 'grid items-start gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(360px,1.1fr)]'}>
      {focused ? (
        <section className="surface-card p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-royal">
              <Icon name="folder-open" className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-black text-ink sm:text-lg">{focused.code} — {focused.name}</h3>
              <p className="text-sm text-slate-500">{files.length} archivo{files.length === 1 ? '' : 's'} · {worksheetLibraryCycleLabel(cycles[0].number)}</p>
            </div>
          </div>
          {!unlockAllCourses && !unlockedCourses.has(focused.id) && (
            <p className="mt-3 text-sm text-slate-600">
              Las descargas de este curso aún no están habilitadas.{' '}
              <a className="font-bold text-royal underline" href="/planchas-administracion">Ver acceso en la biblioteca</a>
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {categoriesFor(focused).map(({ type, label }) => {
              const count = fileCountFor(focused.id, type);
              const isOpen = selectedFolder?.examType === type;
              return (
                <button
                  type="button"
                  key={type}
                  aria-expanded={isOpen}
                  onClick={() => toggleCategory(focused.id, type)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left hover:border-blue-300 ${isOpen ? 'border-blue-300 bg-blue-50' : 'border-slate-200'}`}
                >
                  <Icon name="folder" className="h-5 w-5 shrink-0 text-royal" />
                  <span className="flex-1">
                    <span className="block text-sm font-bold text-ink">{label}</span>
                    <span className="block text-xs text-slate-500">{count} archivo{count === 1 ? '' : 's'}</span>
                  </span>
                  <Icon name="chevron-down" className={`h-4 w-4 text-royal ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              );
            })}
          </div>
        </section>
      ) : (
      <section className="surface-card overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-xl font-black text-ink">Biblioteca por ciclos</h3>
          <p className="mt-1 text-xs text-slate-500">
            Despliega un ciclo, elige un curso y abre la carpeta del tipo de {libraryType === 'materials' ? 'material' : 'evaluación'}.
          </p>
          {selectableCourseLimit !== undefined && (
            <p className="mt-2 text-xs font-bold text-royal">
              {unlockAllCourses
                ? 'Tienes habilitada la descarga de todos los cursos.'
                : selectableCourseLimit > 0
                  ? `Marca ${selectableCourseLimit} curso${selectableCourseLimit === 1 ? '' : 's'} para habilitar sus descargas (${unlockedCourses.size}/${selectableCourseLimit}). La elección es permanente.`
                  : `La selección de cursos se habilita al alcanzar ${REWARD_THRESHOLDS.twoAdminCourses} contribuciones aprobadas.`}
            </p>
          )}
          {selectionError && <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs font-bold text-red-700">{selectionError}</p>}
        </div>

        <div className="divide-y divide-slate-200">
          {cycles.map(cycle => {
            const cycleCourses = courses.filter(course => course.cycle_id === cycle.id);
            const cycleFileCount = paginated
              ? cycleCourses.reduce((sum, course) => (
                sum + Object.entries(folderCounts ?? {}).reduce((courseSum, [key, count]) => (
                  key.startsWith(`${course.id}:`) ? courseSum + count : courseSum
                ), 0)
              ), 0)
              : files.filter(file => cycleCourses.some(course => course.id === file.course_id)).length;

            return (
              <details className="group/cycle scroll-mt-4" key={cycle.id}
                open={cycle.id === initialCycleId} id={cycle.id === initialCycleId ? 'ciclo-elegido' : undefined}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 transition hover:bg-blue-50 [&::-webkit-details-marker]:hidden">
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon className="h-5 w-5" name="folder" />
                    <span className="min-w-0">
                      <span className="block font-black text-ink">{worksheetLibraryCycleLabel(cycle.number)}</span>
                      <span className="block text-xs text-slate-500">
                        {cycleCourses.length} curso{cycleCourses.length === 1 ? '' : 's'} · {cycleFileCount} archivo{cycleFileCount === 1 ? '' : 's'}
                      </span>
                    </span>
                  </span>
                  <span className="font-black text-royal transition group-open/cycle:rotate-180" aria-hidden="true">⌄</span>
                </summary>

                <div className="border-t border-slate-100 bg-slate-50 px-3 py-3 sm:px-5">
                  <div className="space-y-2">
                    {cycleCourses.map(course => {
                      const courseFileCount = paginated
                        ? Object.entries(folderCounts ?? {}).reduce((sum, [key, count]) => (
                          key.startsWith(`${course.id}:`) ? sum + count : sum
                        ), 0)
                        : files.filter(file => file.course_id === course.id).length;
                      const categories = categoriesFor(course);
                      const practiceReplacementLabel = worksheetPracticeReplacementLabel(course.code);

                      return (
                        <details className="surface-card-interactive group/course scroll-mt-4 overflow-hidden" key={course.id}
                          open={course.id === initialCourseId} id={course.id === initialCourseId ? 'curso-elegido' : undefined}>
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                            <span className="flex min-w-0 items-center gap-3">
                              {selectableCourseLimit !== undefined && (
                                <button
                                  aria-label={`${unlockedCourses.has(course.id) || unlockAllCourses ? 'Curso habilitado' : 'Marcar'} ${course.name}`}
                                  aria-pressed={unlockedCourses.has(course.id) || unlockAllCourses}
                                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition ${
                                    unlockedCourses.has(course.id) || unlockAllCourses
                                      ? 'border-royal bg-royal text-white'
                                      : 'border-slate-300 bg-white text-transparent'
                                  } disabled:cursor-not-allowed disabled:opacity-50`}
                                  disabled={unlockAllCourses || unlockedCourses.has(course.id) || selectableCourseLimit === 0 || savingCourseId === course.id}
                                  onClick={event => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    void toggleCourseUnlock(course.id);
                                  }}
                                  type="button"
                                >
                                  <Icon className="h-3.5 w-3.5" name="check" />
                                </button>
                              )}
                              <Icon className="h-4 w-4" name="folder-open" />
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-black text-ink">
                                  {course.code || 'Sin código'} — {course.name}
                                </span>
                                <span className="block text-[11px] text-slate-500">
                                  {courseFileCount} archivo{courseFileCount === 1 ? '' : 's'}
                                </span>
                              </span>
                            </span>
                            <span className="font-black text-royal transition group-open/course:rotate-180" aria-hidden="true">⌄</span>
                          </summary>

                          <div className="space-y-2 border-t border-slate-100 bg-blue-50/40 p-3">
                            {categories.map(category => {
                              const key = folderKey(course.id, category.type);
                              const isOpen = openCategories.includes(key);
                              const categoryFileCount = fileCountFor(course.id, category.type);
                              const canUpload = !readOnly && (
                                folderCategories.some(item => item.type === category.type)
                                || (Boolean(practiceReplacementLabel) && category.type === 'quiz')
                              );
                              const inputId = `add-${course.id}-${category.type}`;

                              return (
                                <div className="flex items-center gap-2" key={category.type}>
                                  <button
                                    aria-expanded={isOpen}
                                    className={`flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                                      isOpen
                                        ? 'border-blue-300 bg-blue-100'
                                        : 'border-slate-200 bg-white hover:border-blue-200'
                                    }`}
                                    onClick={() => toggleCategory(course.id, category.type)}
                                    type="button"
                                  >
                                    <span className="min-w-0">
                                      <span className="block truncate text-xs font-black text-ink">{category.label}</span>
                                      <span className="block text-[10px] text-slate-500">
                                        {categoryFileCount} archivo{categoryFileCount === 1 ? '' : 's'}
                                      </span>
                                    </span>
                                    <span className={`shrink-0 font-black text-royal transition ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true">⌄</span>
                                  </button>

                                  {canUpload && (
                                    <>
                                      <label
                                        className="shrink-0 cursor-pointer rounded-xl bg-royal px-3 py-2.5 text-xs font-black text-white transition hover:bg-blue-800"
                                        htmlFor={inputId}
                                      >
                                        + Añadir
                                      </label>
                                      <input
                                        accept={category.type === 'videos' ? VIDEO_EXTENSIONS.join(',') : ACCEPTED_EXTENSIONS.filter(extension => !VIDEO_EXTENSIONS.includes(extension)).join(',')}
                                        className="sr-only"
                                        id={inputId}
                                        multiple
                                        onChange={event => selectFiles(course.id, category.type, event)}
                                        type="file"
                                      />
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </details>
                      );
                    })}

                    {!cycleCourses.length && (
                      <p className="rounded-xl bg-white p-4 text-center text-sm text-slate-500">
                        No hay cursos registrados en este ciclo.
                      </p>
                    )}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      )}
      <aside hidden={Boolean(focused && !selectedFolder)} className="surface-card scroll-mt-6 p-5 sm:scroll-mt-8 lg:sticky lg:top-4" ref={selectedFolderPanelRef}>
        {selectedFolder && selectedCourse ? (
          <>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-royal">Carpeta seleccionada</p>
            <h3 className="mt-2 text-xl font-black text-ink">{selectedCategoryLabel}</h3>
            <p className="mt-1 text-sm text-slate-600">
              {selectedCourse.code || 'Sin código'} — {selectedCourse.name}
            </p>

            {readOnly && libraryType === 'worksheets' && selectedFiles.length > 0
              && (unlockAllCourses || unlockedCourses.has(selectedFolder.courseId)) && (
              <FolderDownloadButton
                url={`/api/admin-worksheets/folder-download?courseId=${encodeURIComponent(selectedFolder.courseId)}&examType=${encodeURIComponent(selectedFolder.examType)}`}
              />
            )}

            {readOnly && libraryType === 'worksheets' && finalGenerator
              && selectedFolder.examType === 'final' && selectedFiles.length > 0
              && (unlockAllCourses || unlockedCourses.has(selectedFolder.courseId)) && (
              <div className="mt-4 space-y-4">
                {selectedCourse.code === 'QU328' && <OrganicFinalAnalysis />}
                <div className="rounded-2xl border border-slate-200 p-3">
                  <a className="btn-primary inline-flex text-sm" href={`/planchas-administracion/generar-examen?bank=${finalGenerator.key}`}>Generar examen final para practicar</a>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">Genera un examen con preguntas al azar de los finales pasados de {selectedCourse.name}, recopiladas y revisadas con apoyo de IA.</p>
                </div>
              </div>
            )}

            {!readOnly && uploadDraft
              && uploadDraft.courseId === selectedFolder.courseId
              && uploadDraft.examType === selectedFolder.examType && (
              <section className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <p className="font-black text-ink">
                  {uploadDraft.files.length} archivo{uploadDraft.files.length === 1 ? '' : 's'} seleccionado{uploadDraft.files.length === 1 ? '' : 's'}
                </p>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {uploadDraft.files.map(file => (
                    <li className="truncate" key={`${file.name}-${file.lastModified}`}>• {file.name}</li>
                  ))}
                </ul>

                <div className="mt-4 grid gap-3">
                  <label className="text-xs font-bold text-slate-700">
                    Ciclo académico
                    <input
                      className="input mt-1"
                      maxLength={20}
                      onChange={event => setUploadDraft(current => current && ({
                        ...current,
                        academicTerm: event.target.value,
                      }))}
                      placeholder="Ejemplo: 2026-1"
                      value={uploadDraft.academicTerm}
                    />
                  </label>
                  {uploadDraft.files.length === 1 && (
                    <label className="text-xs font-bold text-slate-700">
                      Título personalizado
                      <input
                        className="input mt-1"
                        maxLength={160}
                        onChange={event => setUploadDraft(current => current && ({
                          ...current,
                          title: event.target.value,
                        }))}
                        placeholder="Opcional"
                        value={uploadDraft.title}
                      />
                    </label>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="btn-primary px-4 py-2 text-sm" disabled={pending} onClick={uploadSelectedFiles} type="button">
                    {pending ? 'Guardando…' : 'Guardar en esta carpeta'}
                  </button>
                  <button
                    className="btn-secondary px-4 py-2 text-sm"
                    disabled={pending}
                    onClick={() => {
                      setUploadDraft(null);
                      setMessage(null);
                      setBankNotices([]);
                    }}
                    type="button"
                  >
                    Cancelar
                  </button>
                </div>
              </section>
            )}

            {!readOnly && bankNotices.map(note => <p key={note} role="status" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{note}</p>)}
            {!readOnly && message && (
              <p className={`mt-4 rounded-xl p-3 text-sm font-bold ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-red-50 text-red-800'
              }`}>
                {message.text}
              </p>
            )}

            {paginated && !loadingPage && !pageError && folderTotal > 0 && (
              <p className="mt-4 text-xs font-bold text-slate-600">
                {folderTotal} archivo{folderTotal === 1 ? '' : 's'} en esta carpeta
              </p>
            )}

            <div className="mt-5 max-h-[70vh] space-y-3 overflow-y-auto overscroll-contain pr-2">
              {paginated && loadingPage && (
                <div className="rounded-2xl bg-blue-50 p-6 text-center text-sm font-bold text-royal">
                  Cargando archivos…
                </div>
              )}
              {paginated && pageError && (
                <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-800">{pageError}</p>
              )}
              {!loadingPage && fileGroups.map(group => {
                const cards = group.files.map(file => (
                <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4" key={file.id}>
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
                    <h4 className="break-words text-xs font-black leading-4 text-ink">{file.title}</h4>
                    <span className="text-[10px] leading-4 text-slate-500">
                      {formatBytes(file.file_size)} · {formatFileType(file)} · {formatDate(file.created_at)}
                    </span>
                    {file.academic_term && (
                      <span className="inline-block rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-black uppercase text-amber-900">
                        {file.academic_term}
                      </span>
                    )}
                  </div>

                  {readOnly && libraryType === 'worksheets' && (
                    unlockAllCourses || unlockedCourses.has(file.course_id) ? (
                      <a
                        className="btn-primary mt-3 inline-flex px-3 py-2 text-xs"
                        href={file.storage_provider === 'public' && file.signed_url
                          ? file.signed_url
                          : worksheetViewerUrl(file)}
                        onClick={event => {
                          event.currentTarget.target = worksheetLibraryLinkTarget(
                            window.matchMedia('(max-width: 767px)').matches,
                          );
                        }}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        Descargar
                      </a>
                    ) : (
                      <p className="mt-3 text-xs font-bold text-slate-500">Marca este curso cuando tu ruta de recompensas lo permita para descargar.</p>
                    )
                  )}

                  {!readOnly && canManageFiles && (
                    <div className="mt-3 flex items-start gap-2">
                      {file.signed_url ? (
                        <a className="btn-secondary px-3 py-2 text-xs" href={file.signed_url} rel="noreferrer" target="_blank">
                          Abrir
                        </a>
                      ) : (
                        <span className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-bold text-slate-500">No disponible</span>
                      )}
                      {file.storage_provider === 'public' ? (
                        <span className="rounded-xl bg-blue-50 px-3 py-2 text-xs font-black text-royal">
                          Incluido en la aplicación
                        </span>
                      ) : (
                        <AdminWorksheetDeleteButton
                          fileId={file.id}
                          libraryType={libraryType}
                          onDeleted={() => selectedFolder && loadFolder(selectedFolder.courseId, selectedFolder.examType)}
                          storageProvider={file.storage_provider}
                        />
                      )}
                    </div>
                  )}
                </article>
                ));
                return practiceFolders ? (
                  <details key={group.label} className="rounded-2xl border border-slate-200 bg-white">
                    <summary className="cursor-pointer p-4 text-sm font-black text-ink">
                      <span className="inline-flex w-full flex-wrap items-center justify-between gap-3">
                        <span>{group.label} <span className="font-normal text-slate-500">({group.files.length} archivos)</span></span>
                        {readOnly && (unlockAllCourses || unlockedCourses.has(selectedFolder.courseId)) && (
                          <FolderDownloadButton
                            compact
                            url={`/api/admin-worksheets/folder-download?courseId=${encodeURIComponent(selectedFolder.courseId)}&examType=practice&practiceNumber=${group.number ?? 'unknown'}`}
                          />
                        )}
                      </span>
                    </summary>
                    <div className="space-y-3 px-3 pb-3">
                      {readOnly && selectedCourse.code === 'BFI01' && (group.number === 1 || group.number === 2)
                        && (unlockAllCourses || unlockedCourses.has(selectedFolder.courseId)) && (
                        <div>
                          <a className="btn-primary inline-flex" href={`/planchas-administracion/generar-examen?practice=${group.number}`}>Generar examen de pc{group.number} para practicar</a>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600">con IA examinaremos todas las pc{group.number} pasadas y generaremos una pc que contenga algunos de los problemas que ya han venido antes</p>
                        </div>
                      )}
                      {cards}
                    </div>
                  </details>
                ) : <div key="files" className="space-y-3">{cards}</div>;
              })}

              {!loadingPage && !pageError && !selectedFiles.length && (
                <div className="rounded-2xl bg-slate-100 p-6 text-center">
                  <p className="font-black text-ink">Esta carpeta está vacía.</p>
                  <p className="mt-2 text-sm text-slate-500">
                    {readOnly
                      ? 'La administración todavía no ha agregado archivos en esta categoría.'
                      : 'Usa + Añadir para seleccionar sus primeros archivos.'}
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="grid min-h-72 place-items-center text-center">
            <div>
              <Icon className="h-10 w-10" name="folder-open" />
              <h3 className="mt-3 text-xl font-black text-ink">Selecciona una carpeta</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Los archivos aparecerán aquí cuando abras una categoría de {libraryType === 'materials' ? 'material' : 'evaluación'}.
              </p>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export function AdminWorksheetDeleteButton({
  fileId,
  libraryType = 'worksheets',
  storageProvider,
  onDeleted,
}: {
  fileId: string;
  libraryType?: LibraryType;
  storageProvider: 'supabase' | 'r2' | 'b2' | 'youtube';
  onDeleted?: () => void | Promise<void>;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function removeFile() {
    if (!window.confirm(`¿Eliminar este ${libraryType === 'materials' ? 'material' : 'archivo'} de forma permanente?`)) return;
    try {
      setPending(true);
      setError('');
      if (storageProvider === 'supabase') {
        throw new Error('Este archivo antiguo todavía pertenece a Supabase Storage.');
      }
      const apiBase = libraryType === 'materials' ? '/api/admin/course-materials' : '/api/admin/worksheets';
      await readApiResponse(await fetch(`${apiBase}/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId }),
      }));
      await onDeleted?.();
      router.refresh();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No se pudo eliminar el archivo.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="text-right">
      <button
        className="rounded-xl border border-red-200 px-3 py-2 text-xs font-black text-red-700 transition hover:bg-red-50 disabled:opacity-50"
        disabled={pending}
        onClick={removeFile}
        type="button"
      >
        {pending ? 'Eliminando…' : 'Eliminar'}
      </button>
      {error && <p className="mt-1 max-w-40 text-xs font-semibold text-red-700">{error}</p>}
    </div>
  );
}
