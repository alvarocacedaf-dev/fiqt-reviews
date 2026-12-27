import { courses, sections } from '@/lib/assistant/catalog';
import { isWorksheetExamTypeAllowed, worksheetPracticeReplacementLabel } from '@/lib/worksheetCategoryRules';

export function courseLink(code: string) {
  return `/planchas-administracion?curso=${encodeURIComponent(code)}#curso-elegido` as const;
}

function sectionLink(number: number) {
  return `/planchas-administracion?ciclo=${number}#ciclo-elegido` as const;
}

type LibraryLink = ReturnType<typeof courseLink | typeof sectionLink>;
export const libraryLinks: Record<LibraryLink, string> = {};

const sectionsWithLinks = sections.map(section => {
  // The library expects cycle numbers, whereas the academic route uses database IDs.
  const number = section.number ?? (section.id === 22 ? 11 : 12);
  const folder = section.number ? 'Ciclo ' + number : section.name;
  const path = sectionLink(number);
  libraryLinks[path] = 'Planchas · ' + folder;
  return { ...section, folder, path };
});

export const worksheetAnswers = courses.map(({ code, name, shortName, sectionId }) => {
  const section = sectionsWithLinks.find(item => item.id === sectionId)!;
  const path = courseLink(code);
  libraryLinks[path] = 'Planchas · ' + code + ' — ' + name;
  const practice = worksheetPracticeReplacementLabel(code) ?? 'Prácticas calificadas';
  const hasExams = isWorksheetExamTypeAllowed(code, 'final');
  const folders = hasExams
    ? `Busca «${practice}» o las carpetas de parciales, finales y sustitutorios.`
    : 'Aquí solo se muestran prácticas calificadas.';
  const hint = !hasExams ? 'Elige el número de práctica que quieres consultar.'
    : code === 'BFI01' ? 'En PC1 y PC2 también puedes generar una práctica si tienes acceso.'
    : ['QU328', 'PI524', 'BFI04'].includes(code) ? 'En finales también encontrarás el generador para practicar si tienes acceso.'
    : 'Revisa el periodo y la sección del archivo antes de descargarlo.';
  return {
    id: 'worksheets-' + code,
    question: `¿Dónde están las planchas de ${name}?`,
    aliases: [
      `planchas de ${code}`, `planchas de ${shortName}`, `planchas de ${name}`,
      `bajar planchas de ${shortName}`, `descargar la carpeta de ${code}`, `biblioteca de ${name}`,
      `archivos de evaluación de ${name}`, `pruebas anteriores de ${shortName}`, `qué planchas hay de ${code}`,
      `carpetas de ${name} en la administración`, `cuántas planchas hay de ${shortName}`,
      `histórico de evaluaciones de ${code}`, `pruebas de otros ciclos de ${name}`,
      `zip de ${shortName}`, `en qué carpeta están las planchas de ${code}`,
      `prácticas de ${name}`, `pc de ${shortName}`, `prácticas calificadas de ${code}`,
      ...(hasExams ? [
        `exámenes de ${code}`, `exámenes pasados de ${name}`, `parciales de ${shortName}`,
        `finales de ${shortName}`, `sustitutorios de ${shortName}`, `final de ${code}`,
        `parcial de ${code}`, `susti de ${code}`, `examen final de ${name}`,
        `exámenes parciales de ${name}`, `examen sustitutorio de ${name}`, `solucionarios de ${code}`,
      ] : [
        `por qué solo hay prácticas en ${code}`, `hay finales de ${shortName}`, `no hay parciales de ${name}`,
        `dónde está la pc1 de ${code}`, `pc2 de ${shortName}`, `pc3 de ${name}`,
        `prácticas antiguas de ${code}`, `zip de prácticas de ${name}`, `evaluaciones de ${shortName}`,
        `cómo descargo una pc de ${code}`, `prácticas por número de ${name}`, `primera práctica de ${shortName}`,
      ]),
    ],
    answer: `Abre ${section.folder} → ${code} — ${name}. ${folders} El contador de cada carpeta indica cuántos archivos hay. ${hint}`,
    path, enabled: true,
  };
});

export const librarySections = sectionsWithLinks.map(({ id, name, folder, path }) => {
  const group = courses.filter(course => course.sectionId === id);
  const label = name.toLowerCase();
  const short = folder === name ? label.replace('cursos ', '') : folder.toLowerCase();
  const codes = group.map(course => course.code).join(', ');
  return {
    id: 'library-' + id,
    question: `¿Dónde consulto las planchas de ${label}?`,
    aliases: [
      `planchas de ${short}`, `planchas de ${label}`, `biblioteca de ${short}`,
      `qué exámenes hay en ${label}`, `archivos antiguos de ${short}`, `evaluaciones de ${label}`,
      `descargar planchas de ${short}`, `ver las carpetas de ${label}`, `prácticas de ${short}`,
      `parciales de ${short}`, `finales de ${short}`, `sustis de ${short}`,
      `exámenes pasados de ${label}`, `cuántos archivos tiene ${short}`, `qué cursos tienen planchas en ${label}`,
      `acceso a planchas de ${short}`, `abrir biblioteca de ${label}`, `planchas administrativas de ${short}`,
      `quiero repasar con exámenes de ${label}`, `buscar pruebas de ${short}`, `buscar modelos de examen de ${label}`,
      `dónde descargo parciales de ${label}`, `exámenes finales de ${label}`, `carpetas zip de ${short}`,
      `en qué parte está ${label} en planchas`, `disponibilidad de planchas en ${short}`,
      `archivos por curso de ${label}`, `evaluaciones anteriores de ${short}`, `exámenes de ${short}`, `prácticas calificadas de ${label}`,
    ],
    answer: `En Planchas de la Administración, «${folder}» agrupa ${group.length} cursos. Busca el código que necesitas entre ${codes}. Abre el curso para ver las carpetas y el número de archivos disponibles. Consultar la lista no consume cupos.`,
    path, enabled: true,
  };
});
