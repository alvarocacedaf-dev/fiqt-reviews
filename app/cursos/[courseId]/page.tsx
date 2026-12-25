import Link from 'next/link';
import { ProfessorCard } from '@/components/ProfessorCard';
import { MY_TERM } from '@/lib/myCycle';
import { ContentHeader } from '@/components/ContentHeader';
import { Icon } from '@/components/ui/Icon';
import { laboratoryGuideForCourse } from '@/lib/courseLaboratoryGuides';
import { getCourse, getCourseProfessors, getProfessorReviews, hasReviewAccess } from '@/lib/data';

const courseSyllabi: Record<string, { label: string; href: string }> = {
  BDI01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BDI01-dibujo-en-ingenieria-i.pdf'
  },
  BDI02: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BDI02-dibujo-en-ingenieria-ii.pdf'
  },
  BEF01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BEF01-etica-y-filosofia-politica.pdf'
  },
  BEG01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BEG01-economia-general.pdf'
  },
  BFI01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BFI01-fisica-i.pdf'
  },
  BFI02: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BFI02-fisica-ii.pdf'
  },
  BFI03: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BFI03-fisica-iii.pdf'
  },
  BFI04: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BFI04-topicos-especiales-en-fisica.pdf'
  },
  BIC01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BIC01-introduccion-a-la-computacion.pdf'
  },
  BMA01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BMA01-calculo-diferencial.pdf'
  },
  BMA02: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BMA02-calculo-integral.pdf'
  },
  BMA03: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BMA03-algebra-lineal.pdf'
  },
  BMA04: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BMA04-matematicas-basicas.pdf'
  },
  BMA05: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BMA05-matematica-superior-i.pdf'
  },
  BMA06: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BMA06-matematica-superior-ii.pdf'
  },
  BQU01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BQU01-quimica-i.pdf'
  },
  BQU02: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BQU02-quimica-ii.pdf'
  },
  BRC01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BRC01-redaccion-y-comunicacion.pdf'
  },
  BRN01: {
    label: 'Ver sílabo del curso',
    href: '/silabos/BRN01-realidad-nacional.pdf'
  },
  EC618: {
    label: 'Ver sílabo del curso',
    href: '/silabos/EC618-mecanica-y-resistencia-de-materiales.pdf'
  },
  EP308: {
    label: 'Ver sílabo del curso',
    href: '/silabos/EP308-economia-y-organizacion-de-la-empresa.pdf'
  },
  EP818: {
    label: 'Ver sílabo del curso',
    href: '/silabos/EP818-costos-y-presupuestos.pdf'
  },
  MA613: {
    label: 'Ver sílabo del curso',
    href: '/silabos/MA613-estadistica-aplicada.pdf'
  },
  MA713: {
    label: 'Ver sílabo del curso',
    href: '/silabos/MA713-programacion-digital.pdf'
  },
  PA113: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PA113-ingenieria-de-metodos-i.pdf'
  },
  PA714: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PA714-investigacion-de-operaciones-i.pdf'
  },
  PI111: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI111-balance-de-materia-y-energia.pdf'
  },
  PI140: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI140-fenomenos-de-transporte.pdf'
  },
  PI142: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI142-transferencia-de-cantidad-de-movimiento.pdf'
  },
  PI143: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI143-transferencia-de-calor.pdf'
  },
  PI144: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI144-transferencia-de-masa.pdf'
  },
  PI146: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI146-operaciones-en-ingenieria-quimica-i.pdf'
  },
  PI216: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI216-termodinamica-para-ingenieria-quimica-i.pdf'
  },
  PI217: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI217-termodinamica-para-ingenieria-quimica-ii.pdf'
  },
  PI318: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI318-industria-de-los-procesos-quimicos.pdf'
  },
  PI514: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI514-ciencia-de-los-materiales.pdf'
  },
  PI520: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI520-recursos-quimicos-en-la-biodiversidad.pdf'
  },
  PI521: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI521-introduccion-a-la-bioingenieria.pdf'
  },
  PI524: {
    label: 'Ver sílabo del curso',
    href: '/silabos/PI524-metodos-numericos-para-ingenieria-quimica.pdf'
  },
  QU216: {
    label: 'Ver sílabo del curso',
    href: '/silabos/QU216-quimica-inorganica.pdf'
  },
  QU328: {
    label: 'Ver sílabo del curso',
    href: '/silabos/QU328-quimica-organica-i.pdf'
  },
  QU338: {
    label: 'Ver sílabo del curso',
    href: '/silabos/QU338-quimica-organica-ii.pdf'
  },
  QU427: {
    label: 'Ver sílabo del curso',
    href: '/silabos/QU427-fisico-quimica-i.pdf'
  },
  QU428: {
    label: 'Ver sílabo del curso',
    href: '/silabos/QU428-fisico-quimica-ii.pdf'
  },
  QU518: {
    label: 'Ver sílabo del curso',
    href: '/silabos/QU518-analisis-quimico.pdf'
  }
};

export default async function CoursePage({ params, searchParams }: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ desde?: string; planchas?: string }>;
}) {
  const { courseId } = await params;
  const { desde, planchas } = await searchParams;
  const [course, professors, hasGeneralReviewAccess] = await Promise.all([
    getCourse(courseId),
    getCourseProfessors(courseId),
    hasReviewAccess(),
  ]);
  const canViewReviews = hasGeneralReviewAccess || course?.cycle_id === 1;
  const rows = canViewReviews
    ? await Promise.all(professors.map(async professor => [professor.id, await getProfessorReviews(professor.id, courseId)] as const))
    : [];
  const reviews = Object.fromEntries(rows);
  const syllabus = course?.code ? courseSyllabi[course.code] : null;
  const laboratoryGuide = laboratoryGuideForCourse(course?.code);

  return (
    <section>
      {desde === 'mi-ciclo' && (
        <Link
          href={typeof planchas === 'string' ? `/mi-ciclo?planchas=${encodeURIComponent(planchas)}` : '/mi-ciclo'}
          className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-blue-100 hover:text-gold"
        >
          <Icon name="arrow-left" className="h-4 w-4" /> Volver a Mi ciclo {MY_TERM}
        </Link>
      )}
      <ContentHeader
        description={(
          <>
            <p>Docentes asociados como información pública referencial. {professors.length} profesor{professors.length === 1 ? '' : 'es'} · Fuente: DIRCE UNI.</p>
            <div className="mt-3 flex flex-col items-start gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {syllabus && (
                  <a
                    href={syllabus.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:border-gold hover:bg-gold hover:text-ink"
                  >
                    <Icon className="h-5 w-5" name="file" /> {syllabus.label}
                  </a>
                )}
                {laboratoryGuide !== undefined && (
                  laboratoryGuide ? (
                    <a
                      href={laboratoryGuide}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:border-gold hover:bg-gold hover:text-ink"
                    >
                      <Icon className="h-5 w-5" name="file" /> Guía de laboratorio
                    </a>
                  ) : (
                    <span
                      aria-disabled="true"
                      title="La guía se publicará próximamente"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-bold text-white/70"
                    >
                      <Icon className="h-5 w-5" name="file" /> Guía de laboratorio
                      <span className="text-[0.65rem] font-semibold uppercase tracking-wide text-gold">Próximamente</span>
                    </span>
                  )
                )}
              </div>
              <Link
                href={`/cursos/${courseId}/material`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:border-gold hover:bg-gold hover:text-ink"
              >
                <Icon className="h-5 w-5" name="folder" /> Material del curso
              </Link>
            </div>
          </>
        )}
        eyebrow={course?.code ?? 'Curso'}
        title={course?.name ?? 'Profesores'}
        tone="dark"
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {professors.map(professor => (
          <ProfessorCard
            key={professor.id}
            professor={professor}
            courseId={courseId}
            courseName={course?.name ?? ''}
            reviews={reviews[professor.id]}
            hasReviewAccess={canViewReviews}
          />
        ))}
      </div>

      {!professors.length && <p className="panel">No hay profesores asociados a este curso todavía.</p>}
    </section>
  );
}
