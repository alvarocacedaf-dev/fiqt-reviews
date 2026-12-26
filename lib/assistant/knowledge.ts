import { REWARD_THRESHOLDS as goals } from '@/lib/rewardThresholds';

export const destinations = {
  '/ciclos': 'Ruta académica',
  '/verificacion': 'Verificación',
  '/cursos-verificados': 'Cursos verificados',
  '/mi-ciclo': 'Mi ciclo',
  '/armar-horario': 'Armar mi horario',
  '/horario': 'Mi horario guardado',
  '/planchas': 'Comunidad de planchas',
  '/mis-matches': 'Mis matches',
  '/planchas-administracion': 'Planchas de la Administración',
  '/recuperar-contrasena': 'Recuperar contraseña',
  '/privacidad': 'Privacidad y estadísticas',
};

export type Entry = {
  id: string;
  question: string;
  aliases: string[];
  answer: string;
  path: keyof typeof destinations | null;
  enabled: boolean;
};
export type PendingQuestion = { id: string; question: string; hits: number; last_seen: string };

function faq(id: string, question: string, aliases: string[], answer: string, path: Entry['path']): Entry {
  return { id, question, aliases, answer, path, enabled: true };
}

export const starter = [
  faq('verify', '¿Cómo verifico mis cursos?', ['verificar curso', 'verificación', 'enviar evidencia', 'validar mi matrícula', 'subir boleta', 'qué documento debo enviar', 'cómo puedo verificar mis cursos'],
    'En Verificación sigue la guía de INTRALU. Sube una imagen o PDF donde se lean tu nombre, código universitario, curso y profesor. Oculta las notas y otros datos innecesarios. Pulsa «Enviar para revisión» y espera la revisión de la administración.', '/verificacion'),
  faq('evidence', '¿Puedo enviar otra evidencia?', ['dos evidencias', 'documento duplicado', 'evidencia repetida', 'enviar otro archivo'],
    'Sí. Puedes enviar otro archivo distinto aunque el anterior esté pendiente. Si ya enviaste el mismo documento, espera la revisión antes de intentarlo de nuevo.', '/verificacion'),
  faq('verified', '¿Dónde veo mis cursos verificados?', ['cursos aprobados', 'estado de verificación', 'verificación pendiente', 'por qué no aprueban mi evidencia'],
    'En Cursos verificados revisa qué cursos y docentes se han autorizado para tu cuenta. La administración comprueba las evidencias. Desde el chat no puedo consultar ni aprobar tu solicitud.', '/cursos-verificados'),
  faq('review', '¿Cómo creo una reseña?', ['escribir reseña', 'publicar reseña', 'reseñar profesor', 'dejar una reseña', 'no puedo reseñar'],
    'En Cursos verificados elige el curso y profesor autorizados. Pulsa «Crear reseña», completa la evaluación y describe tu experiencia académica con respeto. La administración revisa la reseña antes de publicarla.', '/cursos-verificados'),
  faq('read', '¿Cómo puedo leer las reseñas?', ['ver reseñas', 'acceso a reseñas', 'desbloquear reseñas', 'cuántas reseñas necesito para ver perfiles'],
    `En la ruta regular necesitas ${goals.reviews} reseñas aprobadas. Las reseñas de primer ciclo se pueden consultar desde el inicio. Abre el curso y selecciona «Ver perfil» en la tarjeta del profesor.`, '/ciclos'),
  faq('all', '¿Cómo desbloqueo todas las planchas?', ['cuántas reseñas necesito para desbloquear las planchas', 'cuántas contribuciones necesito', 'cómo conseguir todas las planchas', 'desbloquear planchas', 'cuánto me falta para desbloquear todas las planchas', 'ruta de recompensas', 'cómo funcionan las contribuciones'],
    `En la ruta regular empieza con el aporte aprobado y ${goals.reviews} reseñas aprobadas. A partir de ahí también cuentan las planchas que te aprueben. Con ${goals.worksheetsCommunity} contribuciones accedes a la comunidad, con ${goals.twoAdminCourses} eliges dos cursos de la administración y con ${goals.allAdminCourses} accedes a todos. Consulta tu avance en «Tu ruta de recompensas».`, '/ciclos'),
  faq('two', '¿Cómo habilito las descargas de dos cursos?', ['dos cursos', 'elegir cursos para descargar', 'cambiar curso desbloqueado', '2 reseñas y 3 planchas'],
    `Con el aporte aprobado y ${goals.twoAdminCourses} contribuciones (por ejemplo, 2 reseñas y 3 planchas aprobadas) puedes marcar dos cursos en la biblioteca de la administración. Esta elección es permanente. La selección de «Mi ciclo» se puede cambiar y no usa esos cupos.`, '/planchas-administracion'),
  faq('yape', '¿Por qué todavía no aprueban mi Yape?', ['yape pendiente', 'ya yapeé', 'estado del aporte', 'cuánto demora el yape', 'comprobante rechazado', 'yape'],
    'Consulta el estado de tu aporte en «Tu ruta de recompensas». Si aparece en revisión, la administración aún debe verificar el comprobante. Si fue rechazado, revisa las indicaciones y vuelve a enviarlo. No puedo confirmar pagos ni plazos desde el chat.', '/ciclos'),
  faq('pay', '¿Cómo hago el aporte inicial?', ['cómo yapear', 'enviar comprobante', 'dónde pago', 'cómo hacer un yape'],
    'Abre Ruta académica y busca «Tu ruta de recompensas». En el primer paso, entra en «Aporte a la página» y sigue las instrucciones para enviar tu comprobante. No lo envíes por este chat.', '/ciclos'),
  faq('exchange', '¿Cómo intercambio planchas?', ['comunidad de planchas', 'conseguir un match', 'cómo funcionan los matches', 'intercambiar planchas'],
    `La ruta regular habilita la comunidad con ${goals.worksheetsCommunity} contribuciones. En Comunidad de planchas marca los cursos de los que tienes material y los que buscas. Guarda las preferencias. Si hay interés mutuo, ambos podrán ver la coincidencia en Mis matches.`, '/planchas'),
  faq('matches', '¿Dónde veo mis matches?', ['mis coincidencias', 'mis matches', 'chat del match', 'contactar a mi match'],
    'Ve a Planchas y entra en «Mis matches». Allí puedes consultar tus coincidencias. Si aún no aparece ninguna, revisa las preferencias que guardaste en Comunidad de planchas.', '/mis-matches'),
  faq('download', '¿Dónde descargo las planchas?', ['descargar exámenes', 'descargar carpeta zip', 'planchas de la administración', 'descargar prácticas calificadas', 'buscar exámenes pasados'],
    'En Planchas de la Administración abre el ciclo, el curso y el tipo de evaluación. Si tienes acceso, puedes descargar archivos individuales o la carpeta ZIP. En prácticas calificadas también puedes elegir una sola práctica por número.', '/planchas-administracion'),
  faq('exam', '¿Cómo genero un examen para practicar?', ['generar examen', 'generador de exámenes', 'simulacro', 'generar pc1', 'generar pc2', 'banco de preguntas'],
    'En la biblioteca de la administración abre una evaluación con generador habilitado. Elige entre 1 y 6 preguntas, pulsa «Generar examen» y descarga el PDF. Está disponible para PC1 y PC2 de Física I y finales de Química Orgánica I, Tópicos Especiales en Física y Métodos Numéricos, según tus permisos.', '/planchas-administracion'),
  faq('cycle', '¿Cómo funciona Mi ciclo?', ['mi ciclo', 'mi ciclo 2026-3', 'seleccionar cursos', 'agregar cursos', 'guardar cursos', 'cambiar mis cursos'],
    'Pulsa tu nombre de usuario y abre «¿Qué cursos estás llevando?». Busca por nombre o código, marca cursos de cualquier ciclo y guarda tu selección. Pulsa el nombre del curso para ver a sus profesores o «Planchas» para ver sus carpetas.', '/mi-ciclo'),
  faq('materials', '¿Dónde encuentro el sílabo del curso?', ['guía de laboratorio', 'material del curso', 'ver profesores', 'descargar sílabo'],
    'Abre el curso desde Ruta académica o Mi ciclo. Sobre las tarjetas de profesores encontrarás «Material del curso» y, cuando estén disponibles, el sílabo y la guía de laboratorio.', '/ciclos'),
  faq('schedule', '¿Cómo puedo guardar mi horario?', ['armar horario', 'generar horarios', 'crear mi horario', 'fijar sección', 'cambiar horario'],
    'En «Armar mi horario» elige tus cursos, fija las secciones obligatorias si las tienes y pulsa «Generar horarios». Compara las opciones y pulsa «Guardar horario» en la que prefieras. Guardar otra opción reemplaza la anterior.', '/armar-horario'),
  faq('sync', '¿Cómo veo mi horario en el celular?', ['sincronizar horario', 'mi horario guardado', 'no aparece mi horario', 'consultar horario', 'horario en otro dispositivo'],
    'Entra con la misma cuenta y pulsa tu nombre para abrir Mi ciclo. Si el horario estaba guardado solo en tu navegador, abre Mi ciclo en el dispositivo original y pulsa «Guardar en mi cuenta». Después vuelve a abrir Mi ciclo en el celular.', '/mi-ciclo'),
  faq('password', '¿Cómo recupero mi contraseña?', ['olvidé mi clave', 'restablecer contraseña', 'cambiar contraseña'],
    'Abre Recuperar contraseña y sigue las indicaciones del correo de recuperación. Nunca compartas tu contraseña ni el enlace de recuperación en el chat.', '/recuperar-contrasena'),
];

export function mergeKnowledge(overrides: Entry[]) {
  const knowledge = new Map(starter.map(item => [item.id, item]));
  for (const entry of overrides) knowledge.set(entry.id, entry);
  return [...knowledge.values()];
}
