import { physicsKnowledge } from './physicsKnowledge';
import { mathKnowledge } from './mathKnowledge';
import { REWARD_THRESHOLDS as goals } from '@/lib/rewardThresholds';
import { catalogLinks, courseAnswers, sectionAnswers } from '@/lib/assistant/catalog';
import { courseLink, libraryLinks, librarySections, worksheetAnswers } from '@/lib/assistant/library';

const organicGuide = '/guias-laboratorio/QU328-quimica-organica-i.pdf';
const physicalGuide = '/guias-laboratorio/QU428-fisicoquimica-ii.pdf';
export const destinations = Object.assign({
  '/registro': 'Registro',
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
  [organicGuide]: 'Guía de laboratorio de Química Orgánica I',
  [physicalGuide]: 'Guía de laboratorio de Fisicoquímica II',
}, catalogLinks, libraryLinks);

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

const help = [
  faq('verify', '¿Cómo verifico mis cursos?', [
    'verificar curso', 'verificación', 'enviar evidencia', 'validar mi matrícula', 'subir boleta',
    'qué documento debo enviar', 'cómo puedo verificar mis cursos', 'dónde valido mis cursos', 'quiero verificar mi matrícula', 'cómo mando la captura de intralu',
    'cómo hago validar mis profes', 'en qué parte adjunto mi matrícula', 'verificar cursos de ciclos pasados', 'primer paso para poder reseñar', 'validación de cursos con intralu',
    'validar cursos con boleta antigua', 'me piden evidencia académica', 'acreditar que llevé la materia', 'cómo pruebo con quién estudié', 'dónde envío mis cursos para revisión',
  ], 'En Verificación sigue la guía de INTRALU. Sube una imagen o PDF donde se lean tu nombre, código universitario, curso y profesor. Oculta las notas y otros datos innecesarios. Pulsa «Enviar para revisión» y espera la revisión de la administración.', '/verificacion'),
  faq('evidence', '¿Puedo enviar otra evidencia?', [
    'dos evidencias', 'documento duplicado', 'evidencia repetida', 'enviar otro archivo', 'puedo subir dos pdf diferentes',
    'me faltó mandar otra captura', 'ya envié una boleta puedo mandar otra', 'aceptan varias fotos distintas', 'no me deja repetir el archivo', 'puedo enviar otra prueba mientras revisan la primera',
    'se puede adjuntar una segunda boleta', 'me detecta duplicado al subir', 'tengo evidencia de dos semestres', 'quiero mandar la otra página del documento', 'puedo subir más de una evidencia hoy',
    'puedo adjuntar la segunda hoja', 'tengo otra captura del mismo ciclo', 'por qué no me deja reenviar el pdf', 'quiero verificar más cursos con otro archivo', 'ya mandé una foto puedo mandar otra distinta',
  ], 'Sí. Puedes enviar otro archivo distinto aunque el anterior esté pendiente. Si ya enviaste el mismo documento, espera la revisión antes de intentarlo de nuevo.', '/verificacion'),
  faq('verified', '¿Dónde veo mis cursos verificados?', [
    'cursos aprobados', 'estado de verificación', 'verificación pendiente', 'por qué no aprueban mi evidencia', 'dónde reviso los profesores autorizados',
    'cómo sé si validaron mi matrícula', 'ya aprobaron mis cursos', 'lista de cursos verificados', 'cómo veo si aceptaron mi boleta', 'cuánto demora mi verificación',
    'saber si ya revisaron mi verificación', 'dónde aparecen mis docentes validados', 'tiempo de espera de mi evidencia', 'ya se aprobó mi verificación', 'he mandado mi boleta y sigo esperando',
    'en qué quedó mi matrícula enviada', 'ver autorizaciones por curso', 'veo mi solicitud en espera', 'cómo reviso los profes que me aceptaron', 'dónde miro si ya puedo reseñar',
  ], 'En Cursos verificados revisa qué cursos y docentes se han autorizado para tu cuenta. El plazo depende de la revisión de la administración. Desde el chat no puedo consultar ni aprobar tu solicitud.', '/cursos-verificados'),
  faq('review', '¿Cómo creo una reseña?', [
    'escribir reseña', 'publicar reseña', 'reseñar profesor', 'dejar una reseña', 'no puedo reseñar',
    'quiero opinar sobre mi profe', 'cómo califico a un docente', 'dónde pongo mi opinión', 'por qué no me deja hacer una reseña', 'quiero evaluar a mi profesor',
    'en qué parte reseño', 'quiero puntuar al ingeniero', 'dónde evalúo el dictado', 'quiero dejar mi experiencia con un docente', 'qué botón uso para opinar',
    'ponerle nota a un profe', 'dónde dejo mi reseña del ciclo pasado', 'cómo califico al ingeniero que me enseñó', 'quiero reseñar a mi docente de teoría', 'publicar mi experiencia de clases',
  ], 'En Cursos verificados elige el curso y profesor autorizados. Pulsa «Crear reseña», completa la evaluación y describe tu experiencia académica con respeto. La administración revisa la reseña antes de publicarla.', '/cursos-verificados'),
  faq('read', '¿Cómo puedo leer las reseñas?', [
    'ver reseñas', 'acceso a reseñas', 'desbloquear reseñas', 'cuántas reseñas necesito para ver perfiles', 'por qué no veo los perfiles',
    'cómo miro las opiniones de alumnos', 'quiero consultar reseñas de un profe', 'dónde leo comentarios de docentes', 'perfil de profesor bloqueado', 'puedo leer las reseñas de primer ciclo',
    'dónde leo reseñas de alumnos anteriores', 'quién tiene acceso a los perfiles', 'cuándo puedo revisar opiniones', 'hay perfiles libres para cachimbos', 'qué pide para leer críticas',
    'leer opiniones antes de matricularme', 'por qué el perfil tiene candado', 'quiero ver qué opinan de un ingeniero', 'busco referencias de docentes', 'cómo veo reseñas siendo cachimbo',
  ], `En la ruta regular necesitas ${goals.reviews} reseñas aprobadas. Las reseñas de primer ciclo se pueden consultar desde el inicio. Abre el curso y selecciona «Ver perfil» en la tarjeta del profesor.`, '/ciclos'),
  faq('all', '¿Cómo desbloqueo todas las planchas?', [
    'cuántas reseñas necesito para desbloquear las planchas', 'cuántas contribuciones necesito', 'cómo conseguir todas las planchas', 'desbloquear planchas', 'cuánto me falta para desbloquear todas las planchas',
    'ruta de recompensas', 'cómo funcionan las contribuciones', 'cómo llego al paso cinco', 'qué necesito para tener acceso completo', 'cuántos aportes desbloquean todos los cursos',
    'beneficio de seis contribuciones', 'cómo obtengo la biblioteca completa', 'cuándo puedo descargar de cualquier materia', 'último nivel de recompensas', 'cómo desbloquear el paso 5',
    'cómo tener todos los finales disponibles', 'cuántas contribuciones para toda la biblioteca', 'qué necesito para abrir todos los cursos', 'cómo llego al acceso total', 'cuál es la meta final de la ruta',
  ], `En la ruta regular empieza con el aporte aprobado y ${goals.reviews} reseñas aprobadas. A partir de ahí también cuentan las planchas que te aprueben. Con ${goals.worksheetsCommunity} contribuciones accedes a la comunidad, con ${goals.twoAdminCourses} eliges dos cursos de la administración y con ${goals.allAdminCourses} accedes a todos. Consulta tu avance en «Tu ruta de recompensas».`, '/ciclos'),
  faq('two', '¿Cómo habilito las descargas de dos cursos?', [
    'dos cursos', 'elegir cursos para descargar', 'cambiar curso desbloqueado', '2 reseñas y 3 planchas', 'puedo cambiar los dos cursos elegidos',
    'qué gano con cinco contribuciones', 'se puede deshacer la elección de planchas', 'cómo funciona el paso cuatro', 'cuántos cursos puedo elegir con cinco aportes', 'es permanente la selección de descargas',
    'el paso 4 me deja elegir cualquier curso', 'elegí mal mi cupo de descarga', 'desbloquear dos asignaturas', 'tengo cinco contribuciones qué hago', 'puedo rotar mis cursos de administración',
    'puedo liberar uno de los dos cupos', 'son definitivos los cursos habilitados', 'llegué a 5 cómo elijo los dos', 'qué hago si marqué la materia incorrecta para descargar', 'puedo escoger nuevamente mis dos planchas',
  ], `Con el aporte aprobado y ${goals.twoAdminCourses} contribuciones (por ejemplo, 2 reseñas y 3 planchas aprobadas) puedes marcar dos cursos en la biblioteca de la administración. Esta elección es permanente. La selección de «Mi ciclo» se puede cambiar y no usa esos cupos.`, '/planchas-administracion'),
  faq('yape', '¿Por qué todavía no aprueban mi Yape?', [
    'yape pendiente', 'ya yapeé', 'estado del aporte', 'cuánto demora el yape', 'comprobante rechazado',
    'yape', 'no me activan el pago', 'mandé mi captura y sigue pendiente', 'cómo sé si aceptaron mi yape', 'me rechazaron el aporte',
    'mi transferencia figura en revisión', 'hice el yape y aún no me habilitan', 'ya pagué cómo lo compruebo', 'dónde veo si pasó mi pago', 'qué hago si rechazaron el voucher',
    'mi yape sigue en amarillo', 'cuándo revisan mi aporte', 'no cambia el estado de mi comprobante', 'mi pago no figura aprobado', 'pagué pero sigo en paso uno',
  ], 'Consulta el estado de tu aporte en «Tu ruta de recompensas». Si aparece en revisión, la administración aún debe verificar el comprobante. Si fue rechazado, revisa las indicaciones y vuelve a enviarlo. No puedo confirmar pagos ni plazos desde el chat.', '/ciclos'),
  faq('pay', '¿Cómo hago el aporte inicial?', [
    'cómo yapear', 'enviar comprobante', 'dónde pago', 'cómo hacer un yape', 'cuánto tengo que yapear',
    'dónde encuentro el qr', 'cuánto es el yape', 'quiero hacer el primer paso', 'a dónde subo la captura de yape', 'cómo empiezo la ruta de recompensas',
    'cuál es el monto del aporte inicial', 'voy a yapear dónde escaneo', 'precio del primer paso', 'cómo se aporta por qr', 'cuánto cuesta comenzar la ruta',
    'cómo escaneo el código para aportar', 'qué cantidad pongo en yape', 'dónde está el qr de fiqt', 'cuánto vale el primer aporte', 'qué medio usan para aportar',
  ], 'Abre Ruta académica y busca «Tu ruta de recompensas». En el primer paso, entra en «Aporte a la página». Comprueba el importe de S/ 1.50 en el formulario, usa el QR de Yape y adjunta allí tu comprobante. No lo envíes por este chat.', '/ciclos'),
  faq('exchange', '¿Cómo intercambio planchas?', [
    'comunidad de planchas', 'conseguir un match', 'qué es un match', 'intercambiar planchas', 'cómo hago match',
    'dónde indico qué materiales necesito', 'cómo busco a alguien para intercambiar', 'tengo exámenes para intercambiar', 'cómo registro lo que ofrezco', 'quiero cambiar planchas con otros alumnos',
    'quiero conseguir planchas de otro estudiante', 'cómo funciona el trueque', 'buscar compañero de intercambio', 'pasos para encontrar matches', 'cómo se hace un intercambio recíproco',
    'busco a alguien que tenga parciales', 'tengo planchas y busco otras', 'quiero ofrecer mis prácticas a otros estudiantes', 'cómo encuentro con quién canjear', 'para qué sirve intercambiar planchas',
  ], `La ruta regular habilita la comunidad con ${goals.worksheetsCommunity} contribuciones. En Comunidad de planchas marca los cursos de los que tienes material y los que buscas. Guarda las preferencias. Si hay interés mutuo, ambos podrán ver la coincidencia en Mis matches.`, '/planchas'),
  faq('matches', '¿Dónde veo mis matches?', [
    'mis coincidencias', 'mis matches', 'chat del match', 'contactar a mi match', 'dónde encuentro mis coincidencias',
    'cómo hablo con mi match', 'dónde están mis chats', 'ya hice match y ahora qué', 'quiero ver mis intercambios', 'no encuentro el chat con otro estudiante',
    'tengo notificación de match dónde entro', 'abrir una coincidencia', 'quiero ver con quién hice match', 'dónde consulto conversaciones', 'ver los chats de planchas',
    'me avisaron de una coincidencia', 'dónde abro los mensajes de comunidad', 'con quién coincidí', 'ya tengo un match dónde lo busco', 'bandeja de intercambios',
  ], 'Ve a Planchas y entra en «Mis matches». Allí puedes consultar tus coincidencias. Si aún no aparece ninguna, revisa las preferencias que guardaste en Comunidad de planchas.', '/mis-matches'),
  faq('download', '¿Dónde descargo las planchas?', [
    'descargar exámenes', 'descargar carpeta zip', 'planchas de la administración', 'descargar prácticas calificadas', 'buscar exámenes pasados',
    'dónde busco planchas', 'cómo consigo parciales antiguos', 'quiero ver exámenes pasados', 'dónde están las prácticas de otros ciclos', 'cómo accedo a la biblioteca de planchas',
    'necesito un sustitutorio antiguo', 'dónde ubico las planchas por semestre', 'descarga de exámenes de ciclos anteriores', 'cómo bajo una práctica calificada', 'encontrar la biblioteca administrativa',
    'dónde encuentro exámenes de recuperación', 'quiero los exámenes de años pasados', 'bajar los finales de mi curso', 'buscar archivos de la administración', 'acceder a carpetas por evaluación',
  ], 'En Planchas de la Administración abre el ciclo, el curso y el tipo de evaluación. Si tienes acceso, puedes descargar archivos individuales o la carpeta ZIP. En prácticas calificadas también puedes elegir una sola práctica por número.', '/planchas-administracion'),
  faq('exam', '¿Cómo genero un examen para practicar?', [
    'generar examen', 'generador de exámenes', 'simulacro', 'generar pc1', 'generar pc2',
    'quiero practicar con exámenes', 'cómo creo un simulacro', 'quiero practicar con finales anteriores', 'dónde genero una práctica aleatoria', 'cómo armo un examen de prueba',
    'cómo uso el generador de exámenes', 'puedo practicar con preguntas reales', 'qué cursos tienen simulacros', 'hacer una prueba aleatoria', 'cuáles evaluaciones puedo generar',
    'se pueden crear evaluaciones de práctica', 'dónde simulo un examen', 'armar prueba con ejercicios anteriores', 'hacer un examen a mi medida', 'cómo consigo problemas al azar',
  ], 'En la biblioteca de la administración abre una evaluación con generador habilitado. Elige entre 1 y 6 preguntas, pulsa «Generar examen» y descarga el PDF. Está disponible para PC1 y PC2 de Física I y finales de Química Orgánica I, Tópicos Especiales en Física y Métodos Numéricos, según tus permisos.', '/planchas-administracion'),
  faq('cycle', '¿Cómo funciona Mi ciclo?', [
    'mi ciclo', 'mi ciclo 2026-3', 'seleccionar cursos', 'agregar cursos', 'guardar cursos',
    'cambiar mis cursos', 'cómo añado materias a mi ciclo', 'quiero elegir mis cursos del semestre', 'cómo personalizo mi ciclo', 'dónde marco los cursos que llevo',
    'cómo armo mi panel personal', 'para qué sirve pulsar mi usuario', 'añadir asignaturas del ciclo actual', 'configurar los cursos que llevo', 'mi semestre personalizado',
    'abrir mi ciclo desde el celular', 'qué hay detrás del nombre de usuario', 'cómo añado un ramo a mi perfil', 'armar lista del semestre', 'mis cursos actuales dónde los pongo',
  ], 'Pulsa tu nombre de usuario y abre «¿Qué cursos estás llevando?». Busca por nombre o código, marca cursos de cualquier ciclo y guarda tu selección. Pulsa el nombre del curso para ver a sus profesores o «Planchas» para ver sus carpetas.', '/mi-ciclo'),
  faq('materials', '¿Dónde encuentro el sílabo del curso?', [
    'guía de laboratorio', 'material del curso', 'cómo veo a mis profesores', 'descargar sílabo', 'dónde está el silabo',
    'quiero descargar una guía de laboratorio', 'cómo veo el material de clase', 'dónde están las guías del curso', 'busco el programa de la asignatura', 'cómo abro el sílabo',
    'dónde consulto el temario oficial del curso', 'qué botón abre las guías', 'necesito el sílabo de física', 'cómo bajar guía de labo', 'materiales y sílabos de mi curso',
    'hay sílabo disponible', 'en qué parte publican la sumilla', 'cómo sé qué temas incluye el curso', 'enlace al sílabo de la materia', 'dónde miro el contenido del curso',
  ], 'Abre el curso desde Ruta académica o Mi ciclo. Sobre las tarjetas de profesores encontrarás «Material del curso» y, cuando estén disponibles, el sílabo y la guía de laboratorio.', '/ciclos'),
  faq('schedule', '¿Cómo puedo guardar mi horario?', [
    'armar horario', 'generar horarios', 'crear mi horario', 'horario de clases', 'cambiar horario',
    'cómo hago mi horario', 'quiero guardar una combinación', 'dónde armo mis clases', 'cómo uso el generador de horarios', 'como genero mi orario',
    'necesito armar una semana de clases', 'guardar una propuesta de horario', 'cómo preparo mi horario de estudios', 'crear combinaciones de secciones', 'cómo conservo un horario generado',
    'puedo planear mi semana', 'cómo armo mis horas de clase', 'quiero generar opciones de horario', 'guardar mi distribución semanal', 'crear horario desde cero',
  ], 'En «Armar mi horario» elige tus cursos, fija las secciones obligatorias si las tienes y pulsa «Generar horarios». Compara las opciones y pulsa «Guardar horario» en la que prefieras. Guardar otra opción reemplaza la anterior.', '/armar-horario'),
  faq('sync', '¿Cómo veo mi horario en el celular?', [
    'sincronizar horario', 'mi horario guardado', 'no aparece mi horario', 'consultar horario', 'horario en otro dispositivo',
    'guardé el horario en mi laptop y no lo veo', 'puedo abrir mi horario en el teléfono', 'cómo paso mi horario a otro equipo', 'mi horario no se sincroniza', 'cómo guardo mi horario en mi cuenta',
    'mi horario sale en la pc pero no en el móvil', 'cómo lo guardo en la nube mi horario', 'quiero ver mi semana desde varios dispositivos', 'pasar horario del celu a la laptop', 'dónde encuentro guardar en mi cuenta',
    'cómo paso el horario de la pc al celu', 'entré desde otra laptop y falta mi horario', 'mi horario dice guardado en este navegador', 'quiero subir el horario local a mi perfil', 'cómo sincronizo mi semana de clases',
  ], 'Entra con la misma cuenta y pulsa tu nombre para abrir Mi ciclo. Si aún no lo guardaste, pulsa «Guardar horario» en la combinación elegida. Si estaba guardado solo en tu navegador, abre Mi ciclo en el dispositivo original y pulsa «Guardar en mi cuenta». Después vuelve a abrir Mi ciclo en el celular.', '/mi-ciclo'),
  faq('password', '¿Cómo recupero mi contraseña?', [
    'olvidé mi clave', 'restablecer contraseña', 'cambiar contraseña', 'se me perdió la contraseña', 'no recuerdo mi clave',
    'cómo restauro el acceso a mi cuenta', 'necesito una nueva contraseña', 'olvidé mi contraseña de fiqt', 'cómo solicito un correo de recuperación', 'no me acuerdo de mi contraseña',
    'cómo reinicio mi clave de acceso', 'no recuerdo la contraseña de mi usuario', 'dónde pido otra clave', 'perdí la clave de fiqt reviews', 'cómo obtengo el enlace para recuperar mi contraseña',
    'no sé qué clave puse', 'quiero pedir cambio de clave por correo', 'recuperar acceso sin recordar contraseña', 'cómo consigo otra clave para entrar', 'me olvidé el password',
  ], 'Abre Recuperar contraseña y sigue las indicaciones del correo de recuperación. Nunca compartas tu contraseña ni el enlace de recuperación en el chat.', '/recuperar-contrasena'),
  faq('intro', '¿Qué es FIQT Reviews?', [
    'para qué sirve esta página', 'soy cachimbo por dónde empiezo', 'cómo funciona fiqt reviews', 'qué puedo hacer aquí', 'soy nuevo en la plataforma',
    'es la página oficial de la uni', 'me explicas de qué trata fiqt', 'primera vez que entro', 'qué ofrece esta web', 'aquí se hace la matrícula oficial',
    'para qué me sirve fiqt si recién ingresé', 'guía rápida para ingresantes', 'esto es de la universidad', 'puedo matricularme aquí', 'qué se hace en este sitio',
    'recién ingreso qué hago', 'guía de bienvenida a fiqt', 'es una web estudiantil', 'es oficial esta plataforma', 'qué hay para los ingresantes',
  ], 'FIQT Reviews es un proyecto estudiantil independiente. Desde Ruta académica puedes explorar cursos, consultar docentes y revisar tu progreso. También puedes organizar tu horario y practicar con exámenes anteriores según tus accesos. La matrícula oficial se realiza fuera de FIQT Reviews.', '/ciclos'),
  faq('account', '¿Qué correo necesito para registrarme?', [
    'cómo creo una cuenta', 'puedo registrarme con gmail', 'acepta correo personal', 'necesito correo de la uni', 'no acepta mi correo al registrarme',
    'qué contraseña pide el registro', 'cuántos caracteres debe tener la clave', 'confirmar cuenta nueva', 'no me llega la confirmación del registro', 'se puede usar hotmail',
    'puedo entrar con mi correo de colegio', 'qué dominio aceptan', 'registro para estudiantes uni', 'dónde valido el correo al crear mi cuenta', 'se puede crear cuenta con correo externo',
    'qué requisitos tiene el registro', 'usar mi correo uni para crear usuario', 'mi mail no termina en uni pe', 'qué largo debe tener la clave al registrarme', 'necesito ser de la uni para registrarme',
  ], 'Usa tu correo institucional terminado en @uni.pe y una contraseña de al menos 8 caracteres. Después del registro revisa esa bandeja para confirmar la cuenta. Si ya ingresaste, no hace falta registrarte otra vez.', '/registro'),
  faq('browse', '¿Cómo encuentro un curso en la ruta académica?', [
    'dónde veo la malla', 'buscar asignaturas por ciclo', 'lista de materias por semestre', 'dónde está la ruta académica', 'cómo abro la ficha de una materia',
    'quiero explorar los cursos de cuarto ciclo', 'qué cursos hay por ciclo', 'no encuentro un curso en la ruta', 'ver cursos de la carrera', 'cómo navego por la malla',
    'cómo veo segundo ciclo', 'abrir cursos de quinto', 'listado por ciclo académico', 'dónde encuentro mi plan de cursos', 'cómo buscar materias de la malla',
    'cómo recorro la ruta por ciclos', 'encontrar asignatura según su código', 'quiero revisar el catálogo de materias', 'dónde se ven las fichas de los cursos', 'cómo navego entre ciclos',
  ], 'Abre Ruta académica y elige el ciclo de la malla al que pertenece el curso. Revisa el código y el nombre en las tarjetas. Abre la que buscas para ver la ficha del curso. Si lo consultas seguido, puedes añadirlo a Mi ciclo.', '/ciclos'),
  faq('teachers', '¿Cómo encuentro a los profesores de un curso?', [
    'quién dicta este curso', 'cómo veo las tarjetas de docentes', 'dónde salen los profes de tópicos', 'lista de profesores por materia', 'qué docentes enseñan física',
    'dónde figuran los catedráticos', 'profesores asociados al curso', 'son oficiales los profesores asignados', 'dónde miro quién enseña', 'cómo encuentro el perfil de mi profe',
    'qué profesores llevan este curso', 'cómo ver quién enseña orgánica', 'dónde busco al docente de mi sección', 'aparecen los profes por curso', 'son referenciales las tarjetas de profesores',
    'cómo saber qué profesores hay por materia', 'dónde muestran la plana docente', 'buscar a un ingeniero por asignatura', 'las tarjetas indican quién me va a enseñar', 'el docente puede cambiar de sección',
  ], 'Abre la ficha del curso desde Ruta académica o pulsa el nombre del curso en Mi ciclo. Allí aparecen las tarjetas de docentes asociados, con «Ver perfil» y «Crear reseña». La lista es referencial. Confirma la asignación de tu sección con la universidad.', '/ciclos'),
  faq('ratings', '¿Cómo interpreto la nota de un profesor?', [
    'qué significa el promedio de un profe', 'qué quiere decir 0/1 en recomendaciones', 'cómo leo la puntuación del docente', 'qué significa sin reseñas', 'por qué no sale una nota del profesor',
    'de cuánto es la escala de calificación', 'qué significa 1 de 3 lo recomiendan', 'porcentaje de recomendación del docente', 'qué son las recomendaciones del profesor', 'cómo entiendo la tarjeta de calificación',
    'qué indica el número junto a recomendaciones', 'cómo se lee el puntaje sobre diez', 'es mala nota si no hay reseñas', 'qué significa cero recomendaciones', 'los promedios incluyen opiniones pendientes',
    'qué representa el 1 sobre 1', 'cómo interpretar la valoración del profesor', 'qué significa sin opiniones aprobadas', 'por qué el docente no tiene promedio', 'leer la fracción de recomendaciones',
  ], 'La tarjeta muestra el promedio sobre 10 y cuántos estudiantes lo recomiendan entre quienes dejaron reseñas aprobadas. Por ejemplo, 1/3 significa que uno de tres lo recomienda. «Sin reseñas» indica que aún no hay opiniones aprobadas para mostrar.', '/ciclos'),
  faq('formats', '¿En qué formato subo mi evidencia académica?', [
    'aceptan pdf para verificar', 'puedo subir una foto de mi matrícula', 'sirve una captura png', 'mi boleta está en word', 'no acepta heic en verificación',
    'qué tipo de archivo es válido para la evidencia', 'puedo mandar mi boleta en jpg', 'formato de la captura de intralu', 'evidencia en jpeg', 'foto o pdf para validar cursos',
    'puedo usar una imagen del intralu', 'archivo compatible para verificar docentes', 'tengo la captura en formato heic', 'puedo mandar un docx para verificar', 'mi evidencia debe ser un pdf',
    'mi foto de iphone es válida para verificar', 'cómo convierto la boleta de word para enviarla', 'en qué extensión mando la matrícula', 'sirve enviar un pantallazo como evidencia', 'tengo que escanear o puedo subir imagen',
  ], 'El selector de Verificación admite imágenes JPG, JPEG o PNG y documentos PDF. Si tienes una foto en HEIC o un archivo de Word, expórtalo a uno de esos formatos y comprueba que el texto se lea antes de enviarlo.', '/verificacion'),
  faq('redact', '¿Qué información debo ocultar en mi evidencia?', [
    'debo tapar mis notas', 'qué datos debe tener la boleta', 'tengo que mostrar el promedio', 'puedo ocultar mi código universitario', 'qué debe verse en la captura',
    'debe salir mi nombre en la evidencia', 'qué partes de intralu recorto', 'necesitan ver mis calificaciones', 'qué información pide verificación', 'puedo borrar el nombre del profesor',
    'se deben ver los promedios', 'qué oculto antes de subir la boleta', 'qué datos dejo en la captura', 'debo mostrar mis notas finales', 'se tiene que ver el profesor en intralu',
    'dejo visible mi código en la matrícula', 'puedo censurar las notas', 'qué datos no debo mostrar en la boleta', 'la evidencia necesita el nombre del docente', 'puedo cubrir mi promedio ponderado',
  ], 'Deja visibles tu nombre, código universitario, curso y profesor. Cubre notas, promedios y otros datos innecesarios. Revisa el archivo final para asegurarte de que se lea lo requerido. Súbelo solo en Verificación.', '/verificacion'),
  faq('rejected', '¿Qué hago si rechazaron mi verificación?', [
    'me rechazaron la boleta', 'mi evidencia fue rechazada', 'cómo corrijo una verificación denegada', 'dónde veo el motivo del rechazo de mi captura', 'eliminar evidencia rechazada',
    'me observaron la matrícula', 'no aceptaron mi documento de verificación', 'puedo volver a verificar si me rechazaron', 'ver capturas rechazadas', 'borrar verificación rechazada',
    'cómo subsano una evidencia', 'reenvío después de rechazo', 'borrar documento que no fue aceptado', 'mi solicitud de verificación fue denegada', 'puedo recuperar una evidencia rechazada que borré',
    'rechazo de evidencia cómo vuelvo a intentar', 'mi boleta no pasó la revisión', 'en qué parte reviso verificaciones denegadas', 'puedo borrar una solicitud rechazada', 'dónde corrijo un documento rechazado',
  ], 'En Cursos verificados abre «Verificaciones rechazadas» y revisa la evidencia y las indicaciones. Corrige lo que falte y envía el archivo corregido desde Verificación. Si eliminas el registro rechazado, no podrás recuperarlo.', '/cursos-verificados'),
  faq('missing', '¿Qué hago si falta un profesor en mis cursos verificados?', [
    'verificaron el curso pero falta un docente', 'puedo reseñar a otro profesor del mismo curso', 'solo me aprobaron algunos cursos', 'no figura mi profe en cursos verificados', 'no me habilitaron al profesor correcto',
    'por qué solo puedo evaluar a un docente', 'verificación incompleta de cursos', 'me falta una materia verificada', 'puedo opinar de cualquier docente', 'quiero verificar otro profesor',
    'no validaron a uno de mis profes', 'solo sale un docente en vez de dos', 'mis cursos autorizados están incompletos', 'aparece la materia pero otro docente', 'me habilitaron teoría y falta laboratorio',
    'mi profesor no está habilitado para reseña', 'me aceptaron solo la parte de teoría', 'quiero agregar el docente de prácticas', 'validación de un curso con dos profesores', 'no aparece el ingeniero que me enseñó',
  ], 'Comprueba la combinación de curso y docente autorizada. Verificar un curso con un profesor no habilita a todos los que lo dictan. Si falta una combinación, envía desde Verificación una evidencia distinta donde se distingan ambos datos.', '/cursos-verificados'),
  faq('review-status', '¿Cómo consulto el estado de mi reseña?', [
    'dónde veo mis reseñas enviadas', 'mi comentario sigue pendiente', 'por qué no se publica mi reseña', 'mi opinión no aparece', 'cómo sé si aprobaron mi reseña',
    'reseña rechazada', 'cuánto tarda en salir mi comentario', 'no me cuenta una reseña', 'ya evalué al profe y no aparece', 'cómo saber si mi opinión está en revisión',
    'ya mandé mi reseña cómo la consulto', 'estado de moderación de mi comentario', 'dónde aparece si rechazaron mi opinión', 'sigue en revisión lo que publiqué', 'por qué no veo mi comentario publicado',
    'qué pasó con mi última opinión', 'ya mandé la evaluación se publicó', 'cómo reviso si mi reseña ya suma', 'mi crítica sigue en moderación', 'en qué parte veo comentarios pendientes',
  ], 'En Cursos verificados busca el curso y el profesor. La tarjeta indica si tu reseña está pendiente, aprobada o rechazada. Solo las aprobadas se publican y cuentan para la ruta de recompensas. RIGOBERTO no puede cambiar el estado.', '/cursos-verificados'),
  faq('review-rules', '¿Qué puedo escribir en una reseña?', [
    'qué pongo en mi comentario', 'reglas de las reseñas', 'puedo criticar al profesor', 'qué está prohibido en una opinión', 'consejos para redactar una reseña',
    'ejemplos de comentarios respetuosos', 'cómo opino sobre exámenes difíciles', 'qué revisa moderación', 'se permiten insultos en reseñas', 'puedo incluir datos personales del docente',
    'cómo hago una crítica constructiva', 'qué detalles académicos puedo mencionar', 'puedo poner que el examen fue injusto', 'qué tipo de comentario se modera', 'qué palabras debo evitar al opinar',
    'qué tipo de crítica puedo dejar', 'puedo mencionar la metodología', 'cómo explicar problemas con la evaluación', 'debo centrarme en el curso al comentar', 'se puede hablar del trato del profe',
  ], 'Describe tu experiencia en clase con ejemplos concretos sobre explicaciones, evaluaciones y retroalimentación. Evita insultos, acusaciones personales, datos privados y contenido discriminatorio. Revisa el texto antes de enviarlo a moderación.', '/cursos-verificados'),
  faq('anonymous', '¿Mis reseñas son anónimas?', [
    'el profesor ve mi nombre', 'se sabe quién escribió la reseña', 'mi opinión es pública con mi usuario', 'aparece mi código al calificar', 'pueden saber que yo comenté',
    'el profe sabe que fui yo', 'publican mi correo en la reseña', 'puedo comentar de forma anónima', 'quién ve mi identidad al reseñar', 'reseñas con nombre o sin nombre',
    'se verá mi nombre al poner una crítica', 'mis compañeros sabrán que reseñé', 'aparezco como autor del comentario', 'la evaluación del docente es confidencial', 'mi usuario queda visible al publicar',
    'sale mi nombre completo en las opiniones', 'el docente sabe quién lo evaluó', 'mi reseña muestra mi identidad', 'al opinar se ve mi correo uni', 'es anónimo el comentario de clase',
  ], 'Las reseñas se presentan de forma anónima a la comunidad. Evita escribir tu nombre, código o detalles que te identifiquen en el comentario. La plataforma usa tu cuenta para verificar tus cursos y contabilizar tu progreso.', '/privacidad'),
  faq('receipt', '¿Qué archivo acepta el comprobante de Yape?', [
    'cuánto puede pesar la captura de pago', 'comprobante en pdf', 'mi yape supera los cinco megas', 'formato del voucher', 'aceptan webp para el aporte',
    'no sube la imagen de yape', 'qué extensión debe tener mi recibo', 'error de tamaño en el comprobante', 'captura jpg de la transferencia', 'límite de megas del voucher',
    'puedo enviar el voucher en png', 'cuánto debe pesar la imagen de yape', 'admite archivos webp de yape', 'cómo reduzco el peso del recibo', 'puedo adjuntar mi pago en word',
    'captura de yape muy pesada', 'acepta jpeg del pago', 'cuántos mb para la imagen del aporte', 'comprobante en formato webp', 'convertir comprobante pdf a imagen',
  ], 'En «Aporte a la página» adjunta el comprobante como imagen JPG, PNG o WebP de hasta 5 MB. Si pesa más, reduce el tamaño sin perder legibilidad. Envía la imagen en ese formulario, nunca por el chat.', '/ciclos'),
  faq('progress', '¿Dónde veo mi progreso en las recompensas?', [
    'cómo veo cuántas contribuciones tengo', 'en qué paso estoy', 'consultar mi avance', 'dónde sale la barra de progreso', 'qué me falta para el siguiente paso',
    'mis beneficios actuales', 'cuántos puntos llevo', 'cómo veo mis recompensas', 'dónde encuentro ver ruta completa', 'revisar mi contador de aportes',
    'cómo sé qué me falta desbloquear', 'mis metas de la ruta', 'ver los pasos que ya completé', 'dónde consulto mi nivel', 'cómo veo todos los pasos',
    'cómo sé qué paso me toca', 'en qué nivel de recompensas voy', 'ver metas cumplidas', 'dónde consulto lo que ya desbloqueé', 'abrir el detalle de mi avance',
  ], 'En Ruta académica busca «Tu ruta de recompensas» y pulsa «Ver ruta completa». Revisa los pasos completados y el siguiente objetivo. Allí se muestra tu avance personal. Desde el chat solo puedo explicarte las reglas.', '/ciclos'),
  faq('counting', '¿Desde cuándo cuentan las planchas donadas?', [
    'cuánto vale una plancha aprobada', 'puedo reemplazar las primeras reseñas con planchas', 'se suman las donaciones a las reseñas', 'qué cuenta como contribución', 'una plancha equivale a una reseña',
    'desde qué paso suman mis archivos', 'dos reseñas más tres planchas son cinco reseñas', 'puedo avanzar solo donando', 'cuentan los archivos pendientes', 'por qué mis donaciones todavía no suman',
    'mis archivos aprobados cuentan igual que reseñas', 'qué suma en el paso 2', 'las donaciones sustituyen mis dos reseñas', 'se suman planchas y opiniones', 'tengo una reseña y varias donaciones',
    'mis planchas valen como contribuciones', 'envié una donación ya me suma', 'cuándo empiezan a valer mis planchas', 'solo tengo una opinión y doné varios archivos', 'qué diferencia hay entre reseñas y contribuciones',
  ], 'En la ruta regular, con el aporte aprobado y dos reseñas aprobadas completas el paso 2. Desde entonces cada plancha aprobada suma una contribución. Dos reseñas y tres planchas aprobadas dan cinco contribuciones, aunque tu contador de reseñas sigue en dos.', '/ciclos'),
  faq('community', '¿Qué necesito para entrar a la Comunidad de planchas?', [
    'cómo desbloqueo el paso tres', 'cuántas contribuciones pide la comunidad', '2 reseñas y 1 plancha', 'qué gano con tres contribuciones', 'acceso a intercambios bloqueado',
    'por qué no puedo entrar a comunidad', 'necesito tres reseñas para hacer match', 'cuándo se habilita la comunidad', 'requisitos para intercambiar archivos', 'cómo consigo acceso a matches',
    'con dos reseñas y una donación hago match', 'qué me permite el tercer paso', 'tengo tres opiniones aprobadas puedo intercambiar', 'se necesitan tres comentarios o tres aportes', 'requisitos del paso 3',
    'requisitos para habilitar comunidad de intercambio', 'cómo llego a tres contribuciones', 'con dos opiniones y una plancha puedo hacer match', 'cuál es el mínimo para la comunidad', 'ya hice el paso 2 cómo llego al 3',
  ], 'El paso 3 de la ruta regular requiere el aporte aprobado, al menos dos reseñas aprobadas y tres contribuciones en total. Sirven tres reseñas o dos reseñas y una plancha aprobada. Comprueba tu avance en Ruta académica.', '/planchas'),
  faq('donate', '¿Cómo dono mis planchas a la página?', [
    'dónde envío exámenes para colaborar', 'quiero donar una práctica', 'cómo aporto material a la biblioteca', 'subir planchas para sumar puntos', 'tengo un examen antiguo para donar',
    'dónde está donar mis planchas', 'cómo mando mi parcial a la administración', 'quiero aportar archivos', 'compartir planchas con la página', 'subir una plancha como donación',
    'donar una pc resuelta', 'dónde aporto una plancha de finales', 'compartir exámenes para la biblioteca', 'subir mis archivos a la ruta', 'cómo dono un solucionario',
    'dónde dejo mis planchas antiguas', 'cómo alcanzo un examen a la administración', 'quiero colaborar con una práctica calificada', 'enviar a revisión material para la biblioteca', 'cómo subo exámenes para otros ciclos',
  ], 'En Ruta académica pulsa «Donar mis planchas». Selecciona el curso, completa los datos de la evaluación y adjunta los archivos correspondientes. Pulsa «Donar planchas». Para que cuenten en tu progreso deben ser aprobadas.', '/ciclos'),
  faq('report', '¿Cómo reporto un problema con un intercambio?', [
    'quiero denunciar un chat', 'mi match me insultó', 'cómo reportar a otro estudiante', 'me engañaron en un intercambio', 'dónde envío capturas de una conversación',
    'tuve problemas con un match', 'cómo aviso de un abuso en el chat', 'dónde está reportar este chat', 'quiero reclamar por un intercambio', 'cómo envío un reporte de chat',
    'mi match incumplió el trato', 'el archivo que me enviaron no corresponde', 'cómo denuncio un intercambio falso', 'me mandaron material equivocado en el chat', 'tuve un problema con otro usuario',
    'denunciar a mi compañero de intercambio', 'me pasaron archivos que no sirven', 'enviar una queja por el chat', 'mi match me pasó algo que no pedí', 'reportar comportamiento en comunidad',
  ], 'En Mis matches abre la conversación y pulsa «Reportar este chat». Describe lo sucedido en al menos 10 caracteres, adjunta las capturas pertinentes y pulsa «Enviar reporte». La administración revisará el caso.', '/mis-matches'),
  faq('zip', '¿Cómo descargo solo las PC1 de un curso?', [
    'descargar únicamente práctica calificada 2', 'quiero el zip de pc1', 'cómo bajo todas las pc2 juntas', 'descargar por número de práctica', 'por qué no veo la pc7',
    'cómo descargo solo las pc2', 'zip de una sola subcarpeta', 'no quiero descargar todas las prácticas', 'cómo bajo las pc3 de física', 'descargar solo una carpeta de prácticas',
    'quiero todas las prácticas número uno', 'cómo bajo la segunda práctica en zip', 'descargar solo pc4', 'dónde está el zip de cada práctica', 'las pc se pueden descargar por separado',
    'cómo puedo bajar solo las pc2', 'zip separado por número', 'bajar todas las pc1 de una sola vez', 'prácticas sin mezclar números', 'me falta la carpeta de práctica 6',
  ], 'Abre el curso y entra en «Prácticas calificadas». Usa «Descargar carpeta ZIP» junto al número de práctica que necesitas. El botón superior descarga la carpeta completa. Solo aparecen subcarpetas con archivos.', '/planchas-administracion'),
  faq('locked', '¿Por qué veo archivos pero no puedo descargarlos?', [
    'descarga bloqueada de planchas', 'no puedo bajar el zip', 'la carpeta está vacía', 'veo el examen pero no puedo bajarlo', 'no aparece descargar en mi curso',
    'me pide desbloquear para descargar', 'por qué hay cero archivos', 'no tengo permiso para descargar', 'no me deja bajar planchas', 'curso sin material disponible',
    'me salen carpetas pero no descargas', 'el botón de descarga está deshabilitado', 'curso visible pero bloqueado', 'por qué no puedo bajar este final', 'me falta acceso al archivo',
    'la descarga del zip sale bloqueada', 'solo puedo ver los nombres de las planchas', 'no hay nada en esta carpeta', 'por qué no sale el botón de bajar el archivo', 'me dice que no tengo acceso a las descargas',
  ], 'Ver el catálogo y tener permiso de descarga son cosas distintas. Revisa tu ruta de recompensas y los cursos habilitados. Si tienes acceso a dos cursos, confirma que elegiste el correcto. Si una carpeta muestra cero archivos, todavía no hay material para descargar allí.', '/planchas-administracion'),
  faq('size', '¿Cuántas preguntas puedo poner en un examen generado?', [
    'cuál es el máximo de preguntas', 'puedo elegir siete ejercicios', 'por qué solo salen seis preguntas', 'cómo cambio el número de problemas', 'quiero un simulacro de dos preguntas',
    'cantidad de preguntas del generador', 'examen con 10 ejercicios', 'cuántos problemas trae el pdf', 'mínimo de preguntas para practicar', 'generar una sola pregunta',
    'se puede generar un examen de ocho preguntas', 'cambiar la cantidad de ejercicios del simulacro', 'puedo hacer un pdf de cinco preguntas', 'hasta cuántas preguntas deja', 'quiero practicar con seis problemas',
    'se puede elegir la longitud del simulacro', 'quiero cuatro problemas aleatorios', 'por qué el selector llega a seis', 'cambiar de cinco preguntas a tres', 'tope de ejercicios por práctica generada',
  ], 'Elige entre 1 y 6 en «Cantidad de preguntas» antes de generar el examen. Para cambiar la cantidad, selecciona otro número y genera otra práctica. El PDF anterior conserva la cantidad original.', '/planchas-administracion'),
  faq('repeat', '¿Se repiten los exámenes que genero?', [
    'me salió una pregunta repetida', 'el simulacro siempre es igual', 'puedo generar otro examen', 'qué pasa al agotar las combinaciones', 'se repite el mismo conjunto de preguntas',
    'me tocó el mismo ejercicio dos veces', 'cómo saco otra versión del final', 'las preguntas cambian cada vez', 'puedo practicar varias veces', 'evitan repetir combinaciones',
    'puede repetirse un problema del anterior', 'cada clic da preguntas diferentes', 'hay límite de combinaciones de exámenes', 'terminé una ronda del generador', 'qué significa nueva ronda de preguntas',
    'puede salir el mismo simulacro dos veces', 'si pulso otra vez cambia el examen', 'se guardan las combinaciones anteriores', 'cuándo vuelven a aparecer los mismos ejercicios', 'cada práctica que genero será distinta',
  ], 'Para la misma cuenta, banco y cantidad de preguntas se evita repetir la combinación completa hasta agotar las disponibles. Un ejercicio individual puede aparecer en varios exámenes. Pulsa «Generar otro examen» para obtener otra selección.', '/planchas-administracion'),
  faq('analysis', '¿Dónde encuentro el análisis de finales de Química Orgánica I?', [
    'análisis de orgánica 1', 'temas frecuentes en el final de química orgánica', 'cómo descargo el informe de qu328', 'patrones de los finales de orgánica', 'qué ejercicios se repiten en química orgánica',
    'análisis pdf de finales', 'cuánto demora el análisis de orgánica', 'dónde sale generar un análisis de todos los exámenes', 'informe de exámenes de quimica organica i', 'resumen de temas de qu328',
    'dónde está el estudio de finales de orgánica', 'quiero repasar tendencias de qu328', 'descarga de análisis de química orgánica 1', 'ver patrones de ejercicios de orgánica', 'es un informe ya preparado de orgánica',
    'ver los temas más repetidos de orgánica', 'análisis histórico de finales qu328', 'cuánto espero para bajar el informe de orgánica', 'patrones del profesor en orgánica i', 'cómo descargo el reporte de finales de orgánica',
  ], 'Abre el ciclo 5, QU328 — Química Orgánica I y «Exámenes finales». Pulsa «Generar un análisis de todos los exámenes». Espera unos 25 segundos y selecciona «Descargar análisis PDF». El informe ya está preparado y sirve para orientar tu repaso.', '/planchas-administracion'),
  faq('remove', '¿Cómo quito un curso de Mi ciclo?', [
    'me equivoqué al elegir materias en mi ciclo', 'cómo desmarco un curso', 'borrar una tarjeta de mi ciclo', 'retirar una materia de mi lista', 'cambiar un curso por otro en mi ciclo',
    'quiero eliminar un curso guardado', 'ya no llevo este curso', 'editar mi selección de materias', 'sacar un curso de mi ciclo', 'quitar una asignatura del semestre',
    'dejar de ver un curso en mi ciclo', 'cómo actualizo mi lista si me retiré', 'borrar curso de mi panel', 'quitar un curso que marqué por error', 'deseleccionar materia de mi semestre',
    'cómo saco una tarjeta del panel', 'ya no curso una materia cómo la retiro', 'quiero quitar un curso que dejé', 'cambiar mi lista después de retirarme', 'desmarcar en qué cursos estoy',
  ], 'Abre «¿Qué cursos estás llevando?», desmarca el curso que ya no llevas y pulsa «Guardar selección». Puedes marcar otro antes de guardar. Esto cambia tus tarjetas personales y conserva las verificaciones y los permisos de descarga.', '/mi-ciclo'),
  faq('credits', '¿Dónde veo cuántos créditos estoy llevando?', [
    'cómo sumo los créditos de mis cursos', 'total de créditos del semestre', 'cuántos créditos vale una materia', 'ver mi carga académica', 'dónde están los créditos de cada curso',
    'contador de cursos seleccionados', 'cuántos cursos tengo en mi ciclo', 'cómo calculo mis créditos', 'la suma de créditos no coincide', 'créditos de mi ciclo',
    'dónde aparece el total de créditos', 'ver cuántos créditos suman mis materias', 'cómo se calcula mi carga del ciclo', 'total de cursos y créditos seleccionados', 'los créditos de mi lista son oficiales',
    'sumatoria de créditos de mis materias', 'ver créditos por tarjeta', 'cuánto suma mi selección de materias', 'cuántas asignaturas seleccioné este ciclo', 'calcular créditos de este semestre',
  ], 'Debajo del título de Mi ciclo aparecen el número de cursos y la suma de créditos de tu selección. Cada tarjeta muestra los créditos de ese curso. Si falta alguno, revisa tu selección guardada. Es una referencia personal, no una constancia de matrícula.', '/mi-ciclo'),
  faq('shortcuts', '¿Elegir cursos en Mi ciclo desbloquea las planchas?', [
    'seleccionar cursos consume mis cupos', 'mi ciclo me verifica automáticamente', 'puedo mezclar cursos de diferentes ciclos', 'dónde están mis planchas en mi ciclo', 'elegir un curso cuenta como verificación',
    'las tarjetas dan acceso a descargas', 'mi ciclo afecta los dos cursos elegidos', 'puedo agregar materias de años distintos', 'acceso directo a planchas de mis materias', 'tener un curso en mi ciclo me deja reseñar',
    'marcar cursos me quita descargas', 'acceso a archivos por mi ciclo', 'puedo escoger cursos de dos ciclos a la vez', 'agregar un curso lo desbloquea', 'mi selección personal cambia mis permisos',
    'afecta mis verificaciones agregar un curso', 'puedo elegir materias adelantadas en mi ciclo', 'tengo cursos de varios semestres', 'mi ciclo gasta mis dos cupos', 'personalizar mi ciclo da permisos',
  ], 'Mi ciclo organiza tus accesos directos. Puedes combinar cursos de distintos ciclos sin gastar cupos ni verificar tu matrícula. Pulsa «Planchas» en cada tarjeta para ver sus carpetas con los permisos de descarga que ya tengas.', '/mi-ciclo'),
  faq('fixed', '¿Cómo elijo una sección obligatoria en el horario?', [
    'cómo fijo la sección a', 'no quiero que me cambie de sección', 'liberar una sección fija', 'cómo obligo al generador a elegir una sección', 'elegir un grupo específico en el horario',
    'fijar sección', 'cómo quito una sección obligatoria', 'qué significa sin sección fija', 'cómo cambio de sección', 'dónde selecciono la sección b',
    'puedo obligar a que salga la sección c', 'no cambiar mi grupo en las combinaciones', 'cómo desactivo la sección fija', 'cómo elijo siempre la misma sección', 'elegir turno de un curso en el generador',
    'bloquear la sección que ya elegí', 'cómo dejo libre el turno en horario', 'dónde marco una sección que ya llevo', 'tengo una sección que no puedo cambiar', 'qué opción evita cambiar de sección',
  ], 'Selecciona tus cursos y busca «Secciones obligatorias». En el selector del curso elige la sección que quieres conservar. Para permitir que el generador vuelva a elegir, selecciona «Sin sección fija» y genera otra vez.', '/armar-horario'),
  faq('conflict', '¿Qué hago si hay cruces en mi horario?', [
    'mis clases se superponen', 'no se encontraron horarios posibles', 'dos secciones obligatorias se cruzan', 'me chocan dos cursos', 'cómo evito traslapes',
    'el generador no encuentra combinaciones', 'cómo arreglo un cruce de laboratorio', 'tengo clases a la misma hora', 'no me genera ningún horario', 'horarios incompatibles entre materias',
    'mis horarios chocan', 'no hay combinaciones sin cruces', 'cursos que se dictan a la misma hora', 'alerta de secciones incompatibles', 'cómo resuelvo un choque entre dos clases',
    'se me juntan dos laboratorios', 'generador sin resultados por cruces', 'dos clases en el mismo bloque', 'horario con prácticas superpuestas', 'qué hago si chocan mis secciones obligatorias',
  ], 'Revisa los días y horas de los cursos que coinciden. Si fijaste secciones, prueba cambiar una o elegir «Sin sección fija». Vuelve a generar. Si sigue sin haber una combinación viable, prueba retirar un curso de la simulación.', '/armar-horario'),
  faq('image', '¿Cómo descargo una imagen de mi horario?', [
    'quiero exportar el horario a png', 'cómo guardo una foto del horario', 'dónde queda la imagen semanal', 'descargar horario en el celular', 'quiero compartir mi horario como imagen',
    'cómo bajo la vista semanal', 'guardar el horario en descargas', 'dónde está ver imagen semanal', 'puedo sacar una captura de mi horario', 'ver mi horario en formato imagen',
    'cómo exporto la cuadrícula del horario', 'quiero mandar mi horario por whatsapp', 'dónde aparece descargar imagen', 'guardar la semana como foto', 'descarga png del horario generado',
    'dónde guardo la foto del horario en mi celu', 'guardar horario como png en mi pc', 'quiero imprimir la imagen semanal', 'cómo consigo el archivo de mi horario', 'compartir la cuadrícula semanal',
  ], 'En los horarios generados elige la opción que te guste, pulsa «Ver imagen semanal» y después «Descargar imagen». Busca el PNG en las descargas del navegador. Para conservar también el horario en tu cuenta, pulsa «Guardar horario».', '/armar-horario'),
  faq('options', '¿Cómo se eligen las opciones de horario?', [
    'por qué solo aparecen tres horarios', 'solo veo una combinación de horario', 'cómo se ordenan los horarios', 'qué significa tiempo perdido', 'el horario considera laboratorios',
    'cuántas opciones de horario genera', 'puedo separar teoría y práctica del horario', 'qué criterios usa el generador de horarios', 'cómo comparo horarios posibles', 'el horario toma en cuenta los huecos',
    'me das más de tres combinaciones', 'por qué genera una sola opción', 'criterios para ordenar combinaciones', 'cómo se comparan las propuestas', 'horario con menos días de asistencia',
    'cuántas propuestas puede mostrar', 'quiero comparar tres combinaciones', 'por qué no se generan más opciones', 'cómo decide qué horario va primero', 'combina bloques de teoría y laboratorio',
  ], 'El generador compara hasta tres combinaciones considerando cruces, tiempo perdido entre clases y días de asistencia. Elige una sección completa por curso con sus bloques de teoría, práctica o laboratorio. Puede haber menos opciones según los cursos y secciones elegidos.', '/armar-horario'),
  faq('privacy', '¿Cómo desactivo las estadísticas de actividad?', [
    'no quiero participar en estadísticas', 'dónde cambio mis preferencias de privacidad', 'desactivar seguimiento de navegación', 'qué actividad registra la página', 'cómo dejo de compartir estadísticas',
    'se registra lo que hago en fiqt', 'quitar tracking de la página', 'privacidad de mi cuenta', 'no quiero que registren mi navegación', 'dónde están los ajustes de estadísticas',
    'cómo quito el registro de actividad', 'qué datos de navegación usan', 'dónde puedo dejar de participar', 'estadísticas en otro navegador', 'deshabilitar estadísticas opcionales',
    'dejar de enviar estadísticas opcionales', 'qué pasa si desactivo estadísticas', 'cómo cambio mi consentimiento de navegación', 'preferencias de seguimiento del navegador', 'qué significa no rastrear',
  ], 'Abre «Privacidad y estadísticas» y cambia tu preferencia de participación en ese navegador. Si usas otro navegador revisa allí también la opción. Los registros necesarios para gestionar reseñas, verificaciones y aportes se mantienen.', '/privacidad'),
  faq('feedback', '¿Cómo envío una duda que RIGOBERTO no resolvió?', [
    'cómo aviso que el bot se equivocó', 'no me sirvió la respuesta', 'cómo reporto una respuesta incorrecta', 'quiero sugerir una pregunta al bot', 'quién revisa mis dudas',
    'cómo contacto al dueño por una duda del asistente', 'se guarda toda la conversación del bot', 'cómo mando una duda a revisión', 'cómo mejora rigoberto', 'qué pasa si envío mi pregunta',
    'cómo le digo a rigoberto que no me ayudó', 'quiero que revisen la contestación', 'el bot no entendió mi duda', 'cómo se le enseña una respuesta al gato', 'puedo hacer llegar mi pregunta al propietario',
    'cómo envío una corrección al asistente', 'quiero reportar una mala respuesta', 'puedo solicitar otra respuesta al propietario', 'esta respuesta está equivocada', 'qué hace el botón enviar esta duda',
  ], 'Debajo de la respuesta pulsa «¿No te sirvió? Enviar duda a revisión». Comprueba que tu pregunta no incluya información personal y confirma con «Enviar esta duda». El propietario recibe esa pregunta para mejorar el asistente. Evita enviar contraseñas y comprobantes.', '/privacidad'),
  faq('signin', 'No puedo iniciar sesión, ¿qué reviso?', [
    'falló el login', 'no entra mi cuenta', 'credenciales incorrectas', 'error al acceder', 'no reconoce mi correo',
    'no me acepta la clave', 'problemas de inicio de sesión', 'ingresar con cuenta registrada', 'cómo veo lo que escribí en contraseña', 'no puedo loguearme',
    'me rebota al entrar', 'no abre mi sesión', 'pongo mi contraseña y no entra', 'falla el acceso a fiqt', 'cómo hago login',
    'no puedo abrir mi usuario', 'me pide entrar otra vez', 'no sé si puse mal la clave', 'cómo compruebo la contraseña escrita', 'fallo de sesión al entrar',
  ], 'Comprueba que usas el correo registrado y escribe tu clave en el formulario de ingreso. Usa «Mostrar contraseña» para comprobarla en privado. Si acabas de registrarte, confirma tu correo UNI. Si olvidaste la clave, solicita la recuperación.', '/recuperar-contrasena'),
  faq('signin-limit', '¿Qué significa demasiados intentos de inicio de sesión?', [
    'bloqueo por intentos de login', 'muchos intentos al ingresar', 'cuándo puedo reintentar iniciar sesión', 'excedí los intentos de ingreso', 'error 429 al entrar',
    'me pide esperar al iniciar sesión', 'puse mal mi clave varias veces', 'acceso temporalmente limitado', 'cuánto dura el bloqueo de login', 'se bloqueó por tantas claves',
    'cuántas veces puedo intentar ingresar', 'no deja seguir probando la contraseña', 'pausa en el inicio de sesión', 'reintentar login bloqueado', 'límite de intentos para entrar',
    'se agotaron mis intentos de login', 'el acceso me pide esperar unos minutos', 'qué hago con demasiados intentos de acceso', 'probé la clave muchas veces', 'puedo volver a ingresar tras bloqueo temporal',
  ], 'Es una pausa temporal del acceso. Espera unos minutos antes de volver a probar y evita enviar el formulario repetidamente. Si no recuerdas la clave, usa la recuperación en vez de seguir probando.', '/recuperar-contrasena'),
  faq('logout', '¿Cómo cierro sesión en una computadora compartida?', [
    'salir de mi cuenta', 'desconectarme de fiqt', 'quiero cambiar de usuario', 'dónde está cerrar sesión', 'salir en el celular',
    'cómo hago logout', 'cerrar mi cuenta en esta pc', 'terminar sesión en laptop', 'cómo salgo de la página', 'salir del perfil actual',
    'cerrar sesión en móvil', 'desloguearme', 'cerrar sesión en cabina', 'entrar con otra cuenta', 'salir del usuario',
    'quiero salir de fiqt en la compu de la uni', 'no veo el botón salir en mi teléfono', 'dejar mi sesión cerrada', 'desconectar el perfil de esta laptop', 'cerrar sesión antes de cambiar de cuenta',
  ], 'Pulsa «Cerrar sesión» en la navegación superior. En pantallas pequeñas abre el menú para buscar esa opción. Comprueba que vuelves al inicio de sesión antes de dejar el equipo. Si entraste en varios dispositivos, revisa cada uno.', '/ciclos'),
  faq('recovery-link', '¿Qué hago si no funciona el enlace de recuperación?', [
    'enlace de clave vencido', 'no llega el correo para recuperar contraseña', 'caducó el link de recuperación', 'restablecimiento expirado', 'correo de recuperación perdido',
    'enlace inválido de contraseña', 'no recibo el email para cambiar clave', 'link para nueva contraseña no abre', 'reenviar correo de recuperación', 'ya usé el enlace de clave',
    'dónde llega el cambio de contraseña', 'no encuentro el mail de recuperación', 'qué hago con el link de reseteo', 'falló el enlace de recuperación', 'no recibí el correo de contraseña',
    'no encuentro el enlace de restablecimiento', 'el correo para cambiar clave no llega', 'expiró el mensaje de recuperación', 'el enlace para poner nueva clave da error', 'correo de restablecimiento en spam',
  ], 'Solicita otro enlace con tu correo registrado. Revisa la bandeja de entrada y el correo no deseado. Abre el mensaje más reciente y completa el cambio de contraseña. Evita compartir el enlace o pegarlo aquí.', '/recuperar-contrasena'),
  faq('intralu', '¿Dónde saco la boleta en INTRALU?', [
    'cómo imprimir boleta', 'no encuentro cursos matriculados', 'ruta dentro de intralu', 'dónde está imprimir boleta', 'conseguir mi boleta de matrícula',
    'qué menú abro en intralu', 'sacar boleta de otro ciclo', 'de dónde sale la captura para verificar', 'cómo entro a información académica', 'en qué parte de intralu están mis profesores',
    'de dónde descargo la boleta', 'guía de intralu', 'cómo consigo la constancia para verificar', 'dónde se genera la boleta', 'ver boletas anteriores',
    'cómo imprimo la matrícula del ciclo anterior', 'dónde busco los cursos matriculados en intralu', 'descargar la boleta desde intralu', 'pasos para obtener mi boleta', 'no ubico el botón imprimir boleta',
  ], 'En INTRALU abre Información Académica y entra en Cursos Matriculados. Selecciona el periodo en que llevaste el curso. Al final de la lista pulsa «Imprimir Boleta». En Verificación tienes la guía con capturas.', '/verificacion'),
  faq('daily', '¿Cuántas evidencias de verificación puedo enviar por día?', [
    'límite diario de verificaciones', 'agoté las evidencias de hoy', 'puedo mandar seis boletas', 'máximo de capturas por día', 'cinco verificaciones al día',
    'me dice intenta mañana en verificación', 'demasiados intentos de verificación', 'por qué no puedo mandar más evidencias hoy', 'tope diario de documentos', 'cuántos archivos de matrícula al día',
    'sexta evidencia', 'se acabaron mis envíos de boletas', 'límite de 5 evidencias', 'cuándo puedo volver a subir evidencias', 'máximo de solicitudes de verificación',
    'ya llegué a cinco envíos académicos', 'puedo validar más de cinco documentos en un día', 'me salió límite diario de evidencias', 'cuándo se reinician los envíos de evidencia', 'me quedan verificaciones para hoy',
  ], 'El límite es de cinco evidencias por día. Si alcanzaste el tope, espera hasta mañana para volver a enviar. Cada archivo debe ser distinto de los que ya tienes pendientes.', '/verificacion'),
  faq('upload-error', '¿Qué hago si falla la subida de mi evidencia?', [
    'no se pudo registrar la evidencia', 'error al cargar mi boleta', 'falló la subida del pdf de matrícula', 'no puedo adjuntar evidencia', 'se queda enviando mi verificación',
    'me pide seleccionar archivo', 'no se pudo leer la captura', 'problema al cargar documento de verificación', 'no sube mi pdf de verificación', 'error enviando evidencia',
    'mi boleta no carga', 'enviar para revisión no funciona', 'se cortó la conexión al verificar', 'archivo vacío de verificación', 'no reconoce mi imagen de matrícula',
    'no me toma el archivo de matrícula', 'falló el envío de la foto del intralu', 'me aparece error al registrar evidencia', 'se quedó cargando el formulario de verificación', 'seleccioné el archivo pero no sube la boleta',
  ], 'Comprueba tu sesión y conexión. Abre el archivo en tu dispositivo para verificar que no esté vacío. Elige un JPG, PNG o PDF legible y pulsa «Enviar para revisión» una vez. Si figura como pendiente, ya se recibió.', '/verificacion'),
  faq('verify-before', '¿Tengo que yapear antes de verificar mis cursos?', [
    'verificación sin aporte', 'puedo verificar antes de pagar', 'se paga para validar matrícula', 'necesito yape para enviar evidencia', 'primero verifico o aporto',
    'el aporte valida mis cursos', 'ya pagué tengo que verificar', 'verificación y aporte son lo mismo', 'verificar cursos cuesta', 'me piden yape para verificar',
    'se necesita donar para verificar', 'primero la boleta o el yape', 'verificar mientras revisan mi pago', 'necesito completar la ruta para verificar', 'puedo validar sin pagar',
    'puedo enviar mi matrícula sin haber aportado', 'la verificación requiere un pago previo', 'ya verifiqué debo hacer el aporte', 'primero envío evidencia o pago', 'verificación y recompensas son independientes',
  ], 'Puedes solicitar la verificación de tus cursos en cualquier momento. Sirve para poder reseñar a los docentes autorizados. El aporte inicial forma parte de la ruta de recompensas y se gestiona por separado.', '/verificacion'),
  faq('term', '¿Qué ciclo académico selecciono en la reseña?', [
    'semestre para reseñar', 'qué fecha pongo en mi opinión', 'qué periodo escojo para calificar', 'ciclo actual o el que cursé', 'qué año va en la reseña',
    'me pide ciclo al reseñar', 'puedo reseñar un semestre anterior', 'seleccionar ciclo de la evaluación docente', 'qué significa ciclo académico en el comentario', 'qué ciclo pongo si llevé antes',
    'reseña de curso antiguo', 'periodo del profesor', 'cómo elijo el semestre de mi comentario', 'ciclo de la malla o de matrícula', 'año en que llevé el curso',
    'estoy opinando de otro semestre qué periodo pongo', 'se puede elegir el año que cursé', 'a qué se refiere ciclo al evaluar', 'me pide semestre de la clase', 'duda con el ciclo académico de la reseña',
  ], 'Selecciona el periodo en que llevaste esa materia con ese profesor. Si estás reseñando una experiencia pasada, corresponde el periodo de esa clase. El número de ciclo de la malla indica otra cosa.', '/cursos-verificados'),
  faq('criteria', '¿Qué aspectos califico en la reseña de un docente?', [
    'qué preguntas hay al reseñar', 'criterios para evaluar profesores', 'qué mide la evaluación docente', 'cómo califico la dificultad', 'qué se evalúa del profesor',
    'rubros de la encuesta', 'cómo se pone la nota al docente', 'puntuar claridad de clases', 'evaluar trato del profesor', 'qué significa exigencia en la encuesta',
    'escala para reseñar', 'qué campos de puntaje completo', 'cómo se valora la carga de tareas', 'cómo decir si recomiendo al profe', 'cómo califico sus exámenes',
    'cómo marco si recomiendo al docente', 'qué aspectos evalúa la plataforma', 'se califica el trato del profe', 'cómo puntúo los trabajos que deja', 'cómo evalúo la justicia al calificar',
  ], 'El formulario pregunta por claridad, dificultad de las evaluaciones, forma de calificar, trabajos, trato y exigencia. Lee cada escala del 1 al 10 antes de elegir y marca también si recomendarías al docente.', '/cursos-verificados'),
  faq('comment-size', '¿Cuánto texto admite el comentario de una reseña?', [
    'límite de caracteres de reseña', 'cuánto puedo escribir del profe', 'comentario de mil caracteres', 'es obligatorio comentar al reseñar', 'puedo evaluar sin comentario',
    'texto de reseña muy largo', 'no cabe mi reseña', 'campo de otra característica', 'tamaño máximo de opinión', 'límite de texto al opinar',
    'puedo dejar en blanco la experiencia', 'cuántas letras en el comentario', 'espacio para aspectos positivos', 'longitud del comentario corto', 'puedo solo poner puntaje',
    'por qué ya no entra texto en mi opinión', 'cuál es el tope para describir mi experiencia', 'debo escribir algo además de puntuar', 'cuánto cabe en otra opción', 'puedo mandar una reseña vacía',
  ], 'El comentario es obligatorio y admite hasta 1.000 caracteres. Los campos para otras características positivas y negativas permiten 80 caracteres cada uno. Si te falta espacio, prioriza un ejemplo específico de clase.', '/cursos-verificados'),
  faq('review-error', '¿Por qué no se envía mi reseña?', [
    'falló enviar a moderación', 'error al publicar opinión', 'no carga mi comentario del profesor', 'no me deja enviar la evaluación', 'se queda enviando reseña',
    'qué falta en mi reseña', 'campos obligatorios al evaluar', 'botón enviar a moderación no funciona', 'mi evaluación da error', 'no puedo terminar la encuesta del profe',
    'me pide completar la reseña', 'error de conexión al reseñar', 'no se pudo guardar mi opinión', 'mi reseña no sale del formulario', 'fallo al mandar comentario',
    'no me deja terminar la evaluación del docente', 'el formulario del comentario falla', 'llené mi opinión pero no se manda', 'me falta seleccionar algo en la encuesta', 'se cortó internet al enviar mi reseña',
  ], 'Revisa que hayas iniciado sesión y que el curso y el profesor estén autorizados juntos. Completa el ciclo académico, las escalas, la recomendación y el comentario. Si hubo un error de conexión, comprueba primero el estado en Cursos verificados antes de reintentar.', '/cursos-verificados'),
  faq('books', '¿Dónde están los libros de un curso?', [
    'bibliografía del curso', 'buscar textos de consulta', 'libros en pdf', 'hay libros para estudiar', 'carpeta de libros',
    'cómo abro un libro', 'libros de la carrera', 'material bibliográfico', 'dónde consigo textos', 'quiero un libro de química',
    'hay libros de física', 'buscar manuales del curso', 'encontrar libros por materia', 'textos de la asignatura', 'descargar libros disponibles',
    'cómo encuentro el texto del curso', 'libros de referencia por asignatura', 'dónde leo los textos de la materia', 'hay bibliografía para repasar', 'busco un libro desde la ficha',
  ], 'Abre la ficha del curso, entra en «Material del curso» y busca «Libros». Allí se agrupan los textos de consulta disponibles. Elige el título y pulsa «Abrir archivo».', '/ciclos'),
  faq('directed', '¿Dónde busco prácticas dirigidas?', [
    'dónde están las pd', 'ejercicios desarrollados del curso', 'práctica dirigida o calificada', 'carpeta de dirigidas', 'qué diferencia hay entre pc y pd',
    'quiero resolver prácticas dirigidas', 'problemas desarrollados de clase', 'buscar pd de física', 'material de práctica dirigida', 'guías de ejercicios del curso',
    'practicas dirigidas resueltas', 'dónde encuentro problemas de práctica', 'dónde abro una pd', 'ejercicios guiados', 'hay práctica dirigida',
    'quiero ver ejercicios resueltos de clase', 'dónde se ubican las prácticas guiadas', 'diferencia entre práctica dirigida y calificada', 'buscar problemas dirigidos', 'prácticas desarrolladas del profesor',
  ], 'En «Material del curso» abre «Prácticas dirigidas» para buscar ejercicios y problemas desarrollados. Si buscas una práctica calificada de un ciclo pasado, entra en la biblioteca de planchas y abre «Prácticas calificadas».', '/ciclos'),
  faq('slides', '¿Dónde encuentro las diapositivas de clase?', [
    'apuntes del curso', 'quiero las ppt', 'separatas de clase', 'presentaciones de profesores', 'dónde están los powerpoints',
    'material complementario', 'buscar apuntes de teoría', 'diapos del profe', 'carpeta otros', 'archivos de clases',
    'dónde se ven las separatas', 'apuntes del profesor', 'slides de clases', 'material de teoría', 'dónde salen las diapositivas',
    'dónde publica las láminas del curso', 'diapositivas para estudiar la teoría', 'buscar separatas por materia', 'en qué carpeta están los apuntes', 'quiero las presentaciones de clase',
  ], 'Entra en la materia y pulsa «Material del curso». Revisa «Clases» para encontrar diapositivas, apuntes y separatas. Si buscas material complementario, revisa también «Otros».', '/ciclos'),
  faq('videos', '¿Cómo veo clases grabadas?', [
    'dónde encuentro videos', 'ver grabaciones del curso', 'hay clases en video', 'cómo reproduzco una clase', 'videos de la materia',
    'clases filmadas', 'busco una clase grabada', 'dónde se ven las grabaciones', 'ver clases anteriores', 'biblioteca de videos',
    'puedo ver un video aquí', 'videos de clases de física', 'hay grabaciones de teoría', 'cómo abro una grabación', 'están grabadas las clases',
    'cómo accedo a las clases en video', 'se pueden reproducir clases en la página', 'revisar grabación de la materia', 'hay videos en material del curso', 'ver una clase que me perdí',
  ], 'En la ficha del curso abre «Material del curso» y busca «Videos de clases». Selecciona una grabación disponible para reproducirla en la página. Si la carpeta está vacía, elige otra categoría de material.', '/ciclos'),
  faq('video-error', '¿Qué hago si el video no carga?', [
    'video se queda cargando', 'error al reproducir clase', 'grabación no abre', 'video congelado', 'reintentar video',
    'no se reproduce el video', 'clase grabada no carga', 'no inicia la reproducción', 'fallo del reproductor', 'la grabación tarda mucho',
    'no puedo ver el video del curso', 'problema de carga de videos', 'se cortó el video', 'pantalla negra en la clase grabada', 'cómo recargo una grabación',
    'no puedo reproducir una clase grabada', 'error al abrir grabación de clase', 'me sale reintentar video', 'la grabación se queda en carga', 'por qué no abre el reproductor',
  ], 'Comprueba tu conexión y pulsa «Reintentar video». Si la sesión venció, vuelve a ingresar y abre la grabación desde Material del curso. Si la carga tarda, espera unos segundos antes de reintentar.', '/ciclos'),
  faq('folders', '¿Qué diferencia hay entre Material del curso y Planchas?', [
    'qué es una plancha', 'qué son las planchas', 'material y planchas es igual', 'biblioteca o comunidad', 'planchas de alumnos o administración',
    'qué hay en cada biblioteca', 'diferencia entre apuntes y planchas', 'qué significa planchas de la administración', 'comunidad y biblioteca son lo mismo', 'diferencia entre tipos de planchas',
    'qué es la biblioteca administrativa', 'dónde busco teoría y exámenes', 'cuál sección de planchas uso', 'materiales o exámenes pasados', 'en qué se parecen las dos secciones de planchas',
    'en qué se diferencia material del curso de comunidad', 'qué quiere decir plancha aquí', 'busco exámenes o apuntes dónde entro', 'qué tipos de recursos hay', 'cómo distingo las bibliotecas',
  ], 'Material del curso reúne recursos para estudiar, como libros, separatas y clases. En Planchas de la Administración se organizan evaluaciones anteriores por ciclo, curso y tipo de prueba. Para intercambiar archivos con estudiantes existe la Comunidad de planchas.', '/planchas-administracion'),
  faq('step2', '¿Cómo completo el segundo paso de la ruta?', [
    'requisitos del paso dos', 'cómo avanzo del primer paso', 'ya aporté y ahora qué sigue', 'ya hice el primer paso', 'por qué sigue pendiente el paso 2',
    'qué desbloquean dos reseñas', 'cuántas opiniones para el segundo paso', 'tengo una reseña qué falta', 'dos reseñas pendientes sirven', 'qué viene después del yape',
    'cómo paso al nivel dos', 'con el yape ya puedo leer todo', 'paso de acceso a reseñas', 'aporte aprobado qué hago', 'qué necesito después de aportar',
    'con el aporte basta para completar paso dos', 'qué necesito para la segunda recompensa', 'ya tengo mi yape aprobado cómo avanzo', 'primer paso listo cómo sigo', 'cuándo se marca completado el paso 2',
  ], 'Para completar el paso 2 de la ruta regular necesitas el aporte aprobado y dos reseñas aprobadas. Puedes verificar tus cursos y enviar reseñas mientras esperas. Revisa el estado de cada opinión en Cursos verificados.', '/ciclos'),
  faq('six', '¿Qué combinaciones sirven para llegar a seis contribuciones?', [
    '2 reseñas y 4 planchas', '3 reseñas y 3 planchas', '4 reseñas y 2 planchas', '5 reseñas y una plancha', 'seis reseñas sin planchas',
    'puedo aportar cuatro planchas y dos opiniones', 'ejemplos para llegar a seis', 'cómo sumo seis para toda la biblioteca', 'una reseña y cinco planchas sirven', 'seis planchas sin reseñar',
    'mitad reseñas mitad planchas', 'cuántas planchas faltan si tengo dos reseñas', 'me sirven seis opiniones aprobadas', 'tres comentarios y tres donaciones', 'puedo completar la ruta sin donar planchas',
    'puedo llegar a seis con dos comentarios', 'tres reseñas más tres donaciones sirven', 'con cuatro reseñas cuántas planchas me faltan', 'cinco reseñas y una donación es suficiente', 'seis contribuciones con poco material',
  ], 'Con el aporte aprobado puedes llegar, por ejemplo, con 2 reseñas y 4 planchas, 3 y 3, 4 y 2, 5 y 1 o 6 reseñas. Todas deben estar aprobadas. Con una sola reseña aún falta completar el paso 2.', '/ciclos'),
  faq('proof-error', '¿Qué hago si falla el envío de mi comprobante?', [
    'error al subir voucher', 'se cerró la ventana de yape', 'no puedo enviar mi recibo', 'se quedó subiendo comprobante', 'fallo al registrar pago',
    'subida de yape interrumpida', 'no se envía mi captura de yape', 'problema al adjuntar voucher', 'se trabó enviando el pago', 'reintentar subida de comprobante',
    'puedo cerrar mientras sube mi recibo', 'se cortó la conexión durante el yape', 'se cayó el envío del comprobante', 'botón de enviar comprobante no responde', 'no sé si subió el voucher',
    'se me cerró el formulario mientras subía el pago', 'no se registró la imagen de mi aporte', 'falló guardar mi captura de transferencia', 'qué hago si se interrumpió el envío del yape', 'cómo vuelvo a intentar adjuntar el recibo',
  ], 'Verifica tu sesión y conexión. Adjunta una imagen válida de hasta 5 MB. Mientras veas «Subiendo comprobante» mantén abierta la ventana. Si se interrumpió, revisa el estado del aporte antes de volver a enviarlo para evitar duplicados.', '/ciclos'),
  faq('donate-vs-match', '¿Donar planchas y hacer un match dan el mismo beneficio?', [
    'intercambiar suma contribuciones', 'me dan puntos por hacer match', 'donar o intercambiar', 'los chats suman para recompensas', 'subí al match y no subieron mis puntos',
    'cómo dono sin buscar match', 'una entrega es una donación', 'recibo planchas si dono', 'diferencia entre donar e intercambiar', 'compartir con otro alumno cuenta',
    'los matches desbloquean cursos', 'mis archivos del chat cuentan como aporte', 'quiero contribuir sin intercambiar', 'entrega previa suma puntos', 'qué cuenta donar o hacer match',
    'pasé dos archivos a mi match eso me suma', 'la donación de la ruta crea un chat', 'si intercambio recibo una recompensa', 'las planchas que ofrezco valen para el contador', 'qué diferencia hay entre entregar y donar',
  ], 'Las donaciones se envían desde «Donar mis planchas» para revisión de la administración. Las aprobadas cuentan desde el paso 2. Un match es un intercambio entre estudiantes. Enviar archivos por el chat del match no registra una donación para la ruta.', '/ciclos'),
  faq('no-match', '¿Por qué no encuentro coincidencias en la comunidad?', [
    'sin matches', 'nadie hace match conmigo', 'guardé y no pasó nada en comunidad', 'no me sale ningún match', 'no consigo intercambios',
    'no hay coincidencias de planchas', 'cuánto tarda en salir un match', 'no encuentro a otra persona', 'tengo cursos marcados y cero matches', 'mi lista de matches está vacía',
    'necesito coincidencia mutua', 'por qué no aparece mi compañero', 'no recibo notificación de match', 'busco planchas y nadie aparece', 'cómo mejoro mis posibilidades de match',
    'aún no me empareja con nadie', 'ya guardé preferencias pero nadie coincide', 'por qué no me llega ningún intercambio', 'cuándo conseguiré compañero para planchas', 'se necesita que los dos busquemos lo del otro',
  ], 'Para coincidir, alguien debe buscar un curso que ofreces y ofrecer uno que buscas. Revisa ambas columnas y pulsa «Guardar mis selecciones». Puedes añadir más cursos que realmente tengas o necesites. Guardar las preferencias no garantiza una coincidencia inmediata.', '/planchas'),
  faq('preferences', '¿Cómo cambio los cursos que ofrezco o busco?', [
    'quitar curso de intercambio', 'cambiar preferencias de match', 'agregué un curso en la columna equivocada', 'editar lo que busco', 'cómo quito lo que ofrezco',
    'no aparece un curso en la segunda columna', 'puedo ofrecer y pedir la misma materia', 'cambiar cursos de la comunidad', 'actualizar mis selecciones de intercambio', 'dónde guardo mis preferencias de planchas',
    'cómo retiro una oferta', 'pasar un curso de tengo a busco', 'me equivoqué al pedir una plancha', 'modificar lista de intercambios', 'no sale la asignatura que ofrezco',
    'retirar materia de la columna busco', 'puedo cambiar mis preferencias guardadas', 'cómo muevo un curso entre columnas', 'corregir un curso ofrecido', 'por qué no puedo elegir el mismo curso en ambas listas',
  ], 'En Comunidad de planchas pulsa «Quitar» junto al curso para retirarlo de su columna. Usa el desplegable de la columna correcta para añadirlo y pulsa «Guardar mis selecciones». Un curso seleccionado deja de estar disponible en la otra columna.', '/planchas'),
  faq('delivery', '¿Por qué no puedo escribir en un match nuevo?', [
    'chat de match bloqueado', 'no puedo hablar con mi match', 'qué es entrega previa', 'cuándo se activa el chat', 'me pide entregar antes de conversar',
    'por qué tengo un candado en el match', 'no aparece el campo para escribir', 'cómo inicio el chat de intercambio', 'es obligatorio subir antes de hablar', 'no se habilita la conversación',
    'cómo desbloqueo el chat', 'me exige archivos al hacer match', 'no me deja hablar en el chat', 'chat pendiente de entrega', 'hay que enviar primero las planchas',
    'no me permite conversar con el otro estudiante', 'cuándo se desbloquean los mensajes del match', 'chat pendiente antes de intercambiar', 'primero tengo que subir archivos al chat', 'por qué aún no puedo mandar mensajes al match',
  ], 'Cada participante debe enviar los archivos acordados antes de empezar a conversar. Abre el match, revisa qué curso debes entregar y completa «Entrega previa obligatoria». El chat y las descargas se habilitan cuando los dos terminan.', '/mis-matches'),
  faq('delivery-size', '¿Cuántos archivos pide la entrega previa del match?', [
    'máximo de megas de entrega previa', 'puedo entregar un solo archivo', 'dos archivos para el match', 'cuánto pesa la entrega inicial', '40 mb por archivo o en total',
    'tipos de archivo del intercambio inicial', 'cuántos archivos debo enviar en mi match', 'puedo subir zip en la entrega', 'me pide dos documentos para intercambiar', 'un zip sirve como dos archivos',
    'tamaño total del intercambio', 'cuántos pdf antes del chat', 'restricciones de entrega de planchas', 'superé 40 mb en el match', 'límite de la entrega obligatoria',
    'qué subo para comenzar un intercambio', 'peso combinado de los archivos de entrega', 'límite del primer envío para activar conversación', 'puedo entregar una sola carpeta comprimida', 'acepta documentos de office antes del chat',
  ], 'Selecciona al menos dos archivos distintos. Entre todos pueden pesar como máximo 40 MB. Se admiten imágenes, PDF, documentos de Office, TXT y ZIP. Un ZIP cuenta como un solo archivo aunque contenga varios documentos.', '/mis-matches'),
  faq('delivery-fail', '¿Qué hago si mi entrega del match tiene archivos duplicados?', [
    'archivos repetidos al intercambiar', 'duplicados en entrega previa', 'no acepta la misma plancha dos veces', 'error por archivo repetido en match', 'puse dos veces el mismo pdf',
    'cómo retiro copias del intercambio', 'el match dice archivos duplicados', 'entregar dos copias iguales', 'repetí un archivo en la entrega', 'puedo renombrar la misma plancha para entregar',
    'subí el mismo archivo en intercambio', 'entrega rechazada por duplicados', 'hay archivos duplicados en match', 'no acepta documentos iguales para intercambio', 'corregir duplicado de entrega',
    'me rechaza dos copias en la entrega', 'mi archivo de intercambio está duplicado', 'deben ser distintos los dos archivos del match', 'puedo entregar la misma práctica dos veces', 'se repiten los adjuntos de mi entrega',
  ], 'Retira las copias de la selección y comprueba que cada archivo sea distinto y corresponda al curso acordado. Mantén al menos dos archivos válidos y revisa el peso total antes de enviar de nuevo.', '/mis-matches'),
  faq('waiting', 'Ya entregué mis archivos, ¿por qué siguen protegidas las descargas?', [
    'la otra persona no entrega', 'ya envié y no puedo descargar del match', 'mi entrega está completa pero falta la otra', 'archivo protegido hasta completar ambas entregas', 'dónde veo quién falta entregar',
    'esperando la entrega de archivos', 'el otro puede ver mis archivos antes', 'mi match aún no subió nada', 'cómo sé si el otro ya entregó', 'cuándo se liberan las descargas del chat',
    'ya cumplí con la entrega', 'puedo descargar sin que el otro entregue', 'mi compañero sigue pendiente', 'candado después de entregar', 'cómo sé si ambos enviamos',
    'veo mi entrega completa y la otra pendiente', 'por qué no puedo descargar si ya subí lo mío', 'falta la entrega de mi compañero', 'los dos debemos terminar para descargar', 'cómo reviso el avance de las entregas',
  ], 'En el match comprueba los estados de tu entrega y de la otra persona. Si la tuya figura completa y la otra sigue pendiente, espera a que la completen. Los archivos quedan protegidos para ambos hasta ese momento.', '/mis-matches'),
  faq('attachment', '¿Cómo adjunto un archivo al chat activo?', [
    'peso máximo de adjuntos del chat', 'enviar foto por chat', 'puedo mandar pdf en el chat', 'qué admite el clip de la conversación', 'mi adjunto pesa más de diez megas',
    'cómo envío un mensaje con archivo', 'pasar un word por chat', 'adjuntar excel en un mensaje', 'puedo enviar zip por mensaje', 'límite de 10 mb en chat',
    'formato no permitido en mensaje', 'cómo enviar un archivo por chat', 'compartir imágenes en la conversación', 'qué archivos aceptan en el chat', 'enviar archivos después de la entrega',
    'puedo compartir una imagen por mensaje', 'qué tamaño admite el chat ya abierto', 'cómo paso un zip por la conversación', 'mandar documentos después de activar el chat', 'peso de un archivo del chat activo',
  ], 'Con la conversación habilitada, usa «Adjuntar archivo» en el cuadro de mensajes. Elige una imagen, PDF, documento de Office, TXT o ZIP de hasta 10 MB y envía el mensaje. Este límite corresponde a cada adjunto del chat activo.', '/mis-matches'),
  faq('finish', '¿Qué pasa si finalizo un chat?', [
    'cómo termino una conversación', 'cerrar un match', 'el chat está finalizado', 'puedo escribir después de finalizar', 'qué significa finalizar chat',
    'mi match cerró la conversación', 'sale confirmar cierre de chat', 'terminar el intercambio', 'dejar de recibir mensajes del match', 'ambos pueden seguir escribiendo al cerrar',
    'ya cerré el chat y no puedo enviar mensajes', 'fin de conversación de planchas', 'cancelar la finalización del chat', 'por qué no puedo enviar mensajes tras el cierre', 'botón finalizar chat',
    'qué ocurre al confirmar finalizar', 'puedo seguir conversando si termino el chat', 'el otro usuario puede enviar después de cerrar', 'cómo doy por terminado un chat', 'me aparece conversación finalizada',
  ], 'Al pulsar «Finalizar chat» aparece una confirmación. Si aceptas, ninguno de los dos participantes podrá enviar más mensajes en esa conversación. Si aún faltan detalles del intercambio, cancela la confirmación y termina de coordinarlos primero.', '/mis-matches'),
  faq('report-files', '¿Cuántas fotos necesito para reportar un chat?', [
    'puedo reportar sin captura', 'formatos del reporte de chat', 'peso de fotos para reportar', 'cuántas imágenes permite una denuncia', 'qué adjunto para denunciar',
    'no me deja reportar sin foto', 'puedo subir pdf en un reporte', 'mínimo de caracteres del reporte', 'máximo de pruebas del chat', 'me pide una foto para reportar',
    'el reporte no acepta seis capturas', 'cuántos megas admite una denuncia', 'qué escribir en qué sucedió', 'evidencia para reportar al match', 'límite de texto para denunciar',
    'hay que mostrar evidencia al reportar', 'cuántas capturas del chat se necesitan', 'qué formato deben tener las fotos del reporte', 'no tengo capturas puedo denunciar', 'tamaño admitido de cada prueba del chat',
  ], 'Adjunta entre 1 y 5 capturas JPG, PNG o WebP de hasta 5 MB cada una. Describe lo ocurrido con entre 10 y 2.000 caracteres. Antes de enviarlas, revisa que muestren el problema y evita exponer información privada innecesaria.', '/mis-matches'),
  faq('exam-location', '¿Por qué no veo el botón para generar un examen?', [
    'no aparece generar examen', 'faltan simulacros en mi curso', 'hay generador para todos los cursos', 'dónde está el botón de practicar', 'no sale el generador en parciales',
    'por qué no puedo generar pc3', 'puedo generar sustitutorios', 'no veo la opción practicar', 'no hay botón para crear examen', 'qué pasa si no hay banco de preguntas',
    'mi carpeta solo muestra descargar zip', 'por qué no sale generar en todas las materias', 'puedo generar un parcial', 'el generador no está disponible', 'mi examen no tiene simulador',
    'la carpeta no tiene opción de simulacro', 'no encuentro generar examen final para practicar', 'puedo practicar cualquier evaluación con el bot', 'está habilitado el generador en mi materia', 'por qué solo veo las descargas en prácticas',
  ], 'Abre la evaluación correcta en Planchas de la Administración. En Física I despliega PC1 o PC2. Para los cursos con generador de finales entra en «Exámenes finales». La disponibilidad depende del banco preparado para esa evaluación y de tus permisos.', '/planchas-administracion'),
  faq('physics-one', '¿Cómo practico la PC1 de Física I?', [
    'simulacro de primera práctica de física', 'practicar pc1 de fisica 1', 'generar pc1 bfi01', 'banco de primera pc de física', 'armar primera práctica de física uno',
    'pdf aleatorio de pc1', 'ejercicios de pc1 física i', 'primera calificada de física para practicar', 'quiero una pc1 nueva', 'pc 1 de física i generada',
    'cómo hago un simulacro de pc1', 'generador de primera práctica', 'prepararme para la primera pc de física', 'problemas de pc1 de ciclos anteriores', 'generar práctica 1 de fisica',
    'quiero ensayar la pc 1 de física', 'generar un simulacro de física para la primera calificada', 'practicar para la pc1 de bfi01', 'dónde aparece generar examen de pc1', 'armar prueba aleatoria de física i pc1',
  ], 'En BFI01 — Física I abre Prácticas calificadas y despliega «Práctica calificada 1». Pulsa la opción de generar una PC1 para practicar, elige cuántas preguntas quieres y genera el PDF. El ZIP de la carpeta contiene evaluaciones anteriores.', '/planchas-administracion'),
  faq('physics-two', '¿Cómo genero la PC2 de Física I?', [
    'practicar pc2 de fisica 1', 'simulacro de segunda práctica de física', 'generar pc2 bfi01', 'ejercicios de pc2 de física', 'banco de la segunda calificada',
    'quiero una pc2 aleatoria', 'practicar la segunda pc de física uno', 'armar segunda práctica de física', 'pdf aleatorio de pc2', 'generador pc 2 de física i',
    'cuál es el banco de pc2', 'preparar la pc2 de física', 'hacer una pc2 nueva', 'generador de práctica calificada dos', 'preguntas para segunda práctica de física',
    'simular pc 2 de física', 'armar examen de la segunda pc de bfi01', 'estudiar con problemas de pc2 de física i', 'dónde aparece generar examen de pc2', 'pc2 de física uno para practicar',
  ], 'En BFI01 — Física I abre Prácticas calificadas y despliega «Práctica calificada 2». Usa el generador de esa subcarpeta. Su banco corresponde a la segunda práctica. Selecciona la cantidad de preguntas y descarga la prueba generada.', '/planchas-administracion'),
  faq('organic', '¿Cómo genero un final de Química Orgánica I?', [
    'simulacro final orgánica', 'practicar final qu328', 'generar examen de química orgánica 1', 'crear final de orgánica uno', 'preguntas aleatorias de qu328',
    'examen de orgánica para practicar', 'final de qo1 generado', 'prepararme para el final de orgánica', 'banco de preguntas de química orgánica', 'armar final de orgánica i',
    'simulador de qu328', 'prueba de química orgánica aleatoria', 'quiero practicar orgánica', 'final de organica con preguntas pasadas', 'generador qu328',
    'armar un examen de qu328 para ensayar', 'simulacro del ef de orgánica 1', 'puedo practicar orgánica con preguntas anteriores', 'crear prueba final de orgánica uno', 'hacer un final de química orgánica i al azar',
  ], 'En el ciclo 5 abre QU328 — Química Orgánica I y entra en Exámenes finales. Elige «Generar examen final para practicar». Selecciona la cantidad de preguntas, genera la prueba y pulsa «Descargar». El análisis de temas tiene su propio botón.', '/planchas-administracion'),
  faq('topics', '¿Cómo genero un final de Tópicos Especiales en Física?', [
    'simulacro de tópicos', 'generador de bfi04', 'practicar final de tópicos de física', 'quiero un examen de tópicos', 'final aleatorio de topicos',
    'banco de preguntas bfi04', 'ejercicios para el final de tópicos', 'cómo preparo el final de tópicos especiales', 'crear examen final de bfi04', 'practicar tópicos especiales',
    'simulador de tópicos de física', 'genera un final de topicos', 'preguntas pasadas de tópicos para practicar', 'armar un final de tópicos especiales', 'dónde genero examen de tópicos',
    'generar un ef de tópicos', 'simular examen de bfi04', 'practicar con los finales de tópicos', 'preparar tópicos con preguntas aleatorias', 'prueba de tópicos para resolver',
  ], 'Busca BFI04 — Tópicos Especiales en Física en el ciclo 4 y abre Exámenes finales. Pulsa «Generar examen final para practicar», selecciona la cantidad y descarga el PDF. Algunos recortes pueden conservar anotaciones manuscritas del original.', '/planchas-administracion'),
  faq('numerical', '¿Cómo genero el final de Métodos Numéricos?', [
    'simulacro de métodos numéricos', 'practicar final pi524', 'generador de métodos', 'quiero un examen aleatorio de métodos', 'banco de preguntas pi524',
    'final generado de métodos numéricos', 'crear un final de métodos', 'ejercicios para practicar métodos numéricos', 'cómo practico para pi524', 'armar examen de métodos numéricos',
    'simulador pi524', 'generar prueba de métodos numéricos para ingeniería química', 'examen de métodos para practicar', 'preparar el final de métodos', 'preguntas aleatorias de métodos numéricos',
    'practicar un ef de métodos', 'simulacro de métodos para ingeniería química', 'generar evaluación final pi524', 'preparar métodos con problemas anteriores', 'preguntas de práctica para el ef de pi524',
  ], 'Abre el ciclo 5 y busca PI524 — Métodos Numéricos para Ingeniería Química. En Exámenes finales pulsa «Generar examen final para practicar». Elige la cantidad, genera el examen y pulsa «Descargar».', '/planchas-administracion'),
  faq('pdf', '¿Dónde aparecen las preguntas del examen generado?', [
    'no veo preguntas debajo del botón', 'qué hago después de generar examen', 'cómo abro la práctica generada', 'dónde se guarda el simulacro', 'solo sale examen final generado',
    'descargar pdf de mi simulacro', 'dónde queda la prueba generada', 'no sale el enunciado en la página', 'puedo guardar el mismo examen generado', 'quiero volver a resolver mi simulacro',
    'no encuentro el pdf del generador', 'preparando pdf de examen', 'cómo imprimo mi examen de práctica', 'dónde leo los problemas generados', 'bajar el examen que acabo de crear',
    'el examen generado se ve en pantalla', 'por qué solo aparece una tarjeta al generar', 'quiero guardar la práctica antes de sacar otra', 'descarga del archivo generado', 'cómo veo las preguntas del simulacro en el celular',
  ], 'Después de generar, busca la tarjeta de la prueba y pulsa «Descargar». Abre el PDF para ver las preguntas. Si el navegador lo guarda directamente, revisa Descargas. Conserva el archivo si quieres volver a resolver exactamente esa selección.', '/planchas-administracion'),
  faq('sources', '¿De dónde salen los ejercicios del generador?', [
    'la ia inventa los problemas', 'son preguntas reales', 'procedencia del simulacro', 'de qué años son las preguntas', 'por qué hay anotaciones en la práctica',
    'se conservan números originales', 'es un examen oficial', 'cómo eligen los ejercicios', 'las preguntas son de ciclos anteriores', 'por qué hay letra a mano en mi examen',
    'el generador predice el final', 'qué significa banco de preguntas', 'dónde veo la fuente del ejercicio', 'son recortes de exámenes', 'se mezclan exámenes anteriores',
    'el examen generado es oficial de la universidad', 'de dónde se extraen los enunciados', 'puedo saber el ciclo de cada problema', 'por qué hay dos numeraciones en la pregunta', 'el simulacro anticipa lo que vendrá',
  ], 'Se eligen al azar preguntas revisadas de evaluaciones anteriores del mismo curso y tipo. El PDF incluye su procedencia. Las preguntas provienen de un banco y pueden conservar numeración o marcas de los originales. Es una práctica, no una predicción del examen oficial.', '/planchas-administracion'),
  faq('solutions', '¿El simulacro incluye un solucionario?', [
    'dónde consigo las respuestas de mi examen generado', 'hay claves del simulacro', 'práctica generada resuelta', 'cómo veo el desarrollo de los ejercicios', 'el pdf trae soluciones',
    'quiero corregir mi simulacro', 'exámenes con solucionario', 'dónde busco soluciones del final', 'respuesta de la pregunta generada', 'solucionario para practicar',
    'el generador resuelve ejercicios', 'hay respuesta al final del pdf', 'cómo encuentro el solucionario correcto', 'claves de los problemas de práctica', 'solución de preguntas aleatorias',
    'incluyen respuestas correctas en la práctica', 'el final generado viene desarrollado', 'dónde comparo mis resultados del simulacro', 'cómo encuentro claves de ciclos anteriores', 'trae solucionario la evaluación aleatoria',
  ], 'El generador prepara preguntas para practicar. Para buscar respuestas, vuelve a la carpeta de la evaluación y busca archivos marcados como «Solucionario» o «Con solucionario». Comprueba el periodo y la sección de cada ejercicio. Puede que no exista una solución para todos.', '/planchas-administracion'),
  faq('cycle-empty', '¿Por qué Mi ciclo aparece vacío si ya verifiqué cursos?', [
    'mi ciclo sin tarjetas', 'no aparece ningún curso en mi ciclo', 'ya verifiqué y mi ciclo sigue vacío', 'generé horario pero faltan las tarjetas', 'aún no has elegido cursos',
    'cómo lleno mi ciclo vacío', 'no salen mis materias verificadas en mi ciclo', 'se importan los cursos de intralu', 'no se copió mi matrícula', 'mi ciclo se llena solo',
    'dónde están mis cursos actuales', 'selección personal vacía', 'por qué tengo cero cursos', 'el horario agrega las materias a mi ciclo', 'debo seleccionar si ya verifiqué',
    'verifiqué pero mis cursos no salen en mi perfil', 'no se importan mis materias al ciclo', 'me faltan todas las tarjetas al entrar', 'qué hago si no he elegido materias', 'cómo se llena la página de mi ciclo',
  ], 'La selección de Mi ciclo es personal. Abre «¿Qué cursos estás llevando?», busca por código o nombre, marca las materias actuales y pulsa «Guardar selección». Verificar docentes o generar un horario no rellena por sí solo estas tarjetas.', '/mi-ciclo'),
  faq('cycle-save', '¿Cómo guardo los cambios de Mi ciclo en mi cuenta?', [
    'se perdieron mis cursos al salir', 'guardar materias entre dispositivos', 'sincronizar cursos de mi ciclo', 'no se guardó la selección de cursos', 'guardar selección o cancelar',
    'ver mis cursos en el celular', 'mis tarjetas son distintas en otra pc', 'cómo conservo mi lista de materias', 'guardar cursos en mi perfil', 'se guardan mis cambios al cerrar',
    'cancelé sin querer mi selección', 'quiero las mismas tarjetas en mi laptop', 'no encuentro guardar selección', 'actualizar mi ciclo en otro teléfono', 'necesito elegir cursos cada vez',
    'en la laptop marqué cursos y no aparecen en el celular', 'tengo que guardar mi selección personal', 'mantener las tarjetas en mis dispositivos', 'cómo recupero la lista si cambié de equipo', 'cancelar o guardar cambios de materias',
  ], 'Entra con tu usuario, abre «¿Qué cursos estás llevando?» y marca o desmarca los cursos. Pulsa «Guardar selección» antes de salir. «Cancelar» descarta los cambios pendientes. Usa la misma cuenta en tu otro dispositivo y vuelve a abrir Mi ciclo.', '/mi-ciclo'),
  faq('cycle-card', '¿Cómo paso de una tarjeta de Mi ciclo a sus planchas?', [
    'cambiar carpeta activa en mi ciclo', 'cómo alterno mis planchas', 'ver los parciales de una tarjeta', 'al pulsar mi curso salen profesores', 'mis planchas muestra otro curso',
    'abrir carpetas desde mi ciclo', 'saltar de mis materias a los exámenes', 'me aparece solo una carpeta de curso', 'dónde está el botón planchas de mi tarjeta', 'cómo cambio el curso mostrado abajo',
    'mis planchas en el perfil', 'diferencia entre pulsar nombre y planchas', 'ver finales en mi ciclo', 'acceder a las planchas de mi selección', 'cómo uso mis tarjetas de cursos',
    'la tarjeta muestra profes en lugar de archivos', 'ver los exámenes debajo de mis tarjetas', 'quiero cambiar de carpeta en mis planchas', 'cómo abro la ficha desde mis cursos seleccionados', 'dónde están mis prácticas en mi perfil',
  ], 'Pulsa «Planchas» en la tarjeta del curso. Busca «Mis planchas» debajo de las tarjetas y abre la categoría que te interesa. Para cambiar la materia de ese panel, pulsa «Planchas» en otra tarjeta. El nombre de la materia abre su ficha con los docentes.', '/mi-ciclo'),
  faq('schedule-search', '¿Cómo agrego cursos al generador de horarios?', [
    'buscar curso para horario', 'no encuentro un curso al armar horario', 'dónde elijo materias para el horario', 'cómo agrego otro curso a la semana', 'mi materia no aparece en horarios',
    'selecciona al menos un curso para generar', 'buscar por código en el generador', 'no sale la asignatura que llevo', 'por qué faltan cursos en el horario', 'cómo marco dos cursos para combinar',
    'mi curso está en la malla pero no en horarios', 'cargar asignaturas al horario', 'qué ciclo usa el generador de horarios', 'de dónde elijo cursos al crear horario', 'no encuentro mi código de curso en horarios',
    'el buscador de horarios no localiza mi curso', 'poner el código para armar mi semana', 'cómo agrego varias materias al planificador', 'horarios de otra carga académica', 'mi materia aparece solo en la ruta',
  ], 'En «Armar mi horario» busca el nombre o código del curso y selecciónalo. Repite el proceso para las demás materias. Si no lo encuentras, revisa el periodo indicado en el generador y prueba con el código exacto. El catálogo del horario puede diferir de la malla.', '/armar-horario'),
  faq('seats', '¿Puedo elegir una sección sin vacantes?', [
    'aparece sin vacantes', 'el generador reserva cupo', 'me matriculo con guardar horario', 'sección llena en horarios', 'ya estoy matriculado pero no hay vacantes',
    'el curso no tiene cupos en automático', 'fijar sección agotada', 'cómo sé si quedan vacantes', 'dónde veo cupos de la sección', 'no hay secciones disponibles en el generador',
    'puedo guardar un turno lleno', 'mi horario asegura vacante', 'los cupos se separan aquí', 'selección automática sin vacantes', 'advertencia de vacantes en cero',
    'qué significa sin vacantes en una sección', 'hay un aviso de sección llena', 'puedo fijar un grupo sin cupos si ya estoy matriculado', 'el horario sirve para conseguir vacante', 'me garantiza un cupo fijar sección',
  ], 'En Secciones obligatorias revisa la indicación «SIN VACANTES». Solo fija esa sección si ya estás matriculado o tienes autorización. Guardar un horario aquí no separa una vacante ni formaliza tu matrícula. Confirma tu situación con la universidad.', '/armar-horario'),
  faq('day', '¿Cómo veo solo las clases de hoy?', [
    'qué clases tengo hoy', 'consultar horario del lunes', 'vista diaria del horario', 'cómo veo la semana completa', 'no entra la cuadrícula en el teléfono',
    'ver solo un día del horario', 'dónde cambio a semana', 'quiero saber si tengo clases mañana', 'cómo veo las clases del sábado', 'no tienes clases este día',
    'horario día por día', 'desplazar horario en celular', 'no veo todos los días de clase', 'cómo consulto el martes', 'mostrar vista semanal',
    'cambiar de vista semanal a diaria', 'clases de un solo día desde el teléfono', 'cómo reviso el horario del viernes', 'consultar mi semana por días', 'hoy no hay clases según mi horario',
  ], 'Abre tu horario guardado y elige «Día». Selecciona el día de la semana que quieres consultar. Para ver todas las clases juntas vuelve a «Semana». En el celular puedes deslizar la cuadrícula horizontalmente.', '/horario'),
  faq('replace', '¿Puedo guardar varios horarios a la vez?', [
    'guardar dos horarios distintos', 'cómo reemplazo mi horario', 'volver a elegir una combinación', 'se borra mi horario si guardo otro', 'quiero conservar todas las propuestas',
    'cómo cambio mi horario guardado', 'tengo varias opciones favoritas', 'puedo guardar las tres combinaciones', 'historial de horarios guardados', 'dónde está comparar nuevos horarios',
    'cómo elijo otro horario', 'guardar otra semana sin perder la previa', 'cuántos horarios guarda mi perfil', 'reemplazar propuesta elegida', 'guardar varias alternativas de clases',
    'puedo guardar dos propuestas en mi cuenta', 'si guardo otro horario se reemplaza', 'consultar opciones sin perder mi horario anterior', 'conservar copia del horario que voy a cambiar', 'cómo sustituir mi horario por otra combinación',
  ], 'La cuenta conserva un horario seleccionado. Para cambiarlo pulsa «Comparar nuevos horarios» y guarda la nueva opción. Si quieres conservar la anterior para compararlas después, descarga primero su imagen semanal.', '/horario'),
  faq('save-error', '¿Qué hago si no se confirma el guardado del horario?', [
    'error guardando horario', 'no se pudo confirmar el guardado', 'sesión cambió al guardar horario', 'horario no coincide con carga académica', 'no deja guardar mi combinación',
    'falló guardar en mi cuenta', 'horario antiguo incompatible', 'mi horario no se guarda', 'reintentar guardar horario', 'no se pudo guardar en este navegador',
    'problema de sesión en horarios', 'error de sincronización al guardar', 'no puedo importar el horario local', 'no aparece la confirmación del horario', 'me pide generar un horario nuevo',
    'la cuenta cambió mientras guardaba mi horario', 'me sale que el horario ya no coincide', 'no se confirmó la sincronización del horario', 'error al pasar mi horario local a mi perfil', 'el guardado de mi semana dio error',
  ], 'Comprueba la conexión y la cuenta activa. Si tu sesión cambió, recarga antes de guardar. Si la combinación ya no coincide con la carga académica, vuelve a generarla. Espera el mensaje que confirma el guardado en la cuenta antes de cambiar de dispositivo.', '/armar-horario'),
  faq('tracking', '¿Quién puede ver las estadísticas de mi actividad?', [
    'los admins ven mi actividad', 'quién ve si estoy conectado', 'cuánto dura el historial de actividad', 'quién ve las descargas', 'se conserva mi presencia',
    'los colaboradores ven mi navegación', 'quién consulta las estadísticas', 'tiempo de conservación de eventos', 'otros estudiantes ven mi actividad', 'qué administrador ve mi historial',
    'se guarda mi nombre al navegar', 'quién sabe qué archivos consulté', 'pueden ver mi actividad en tiempo real', 'quién tiene acceso a los datos de uso', 'cuántos días se almacena mi actividad',
    'puede un administrador delegado ver mi actividad', 'quién tiene acceso a mis estadísticas', 'hasta cuándo se guarda mi historial', 'se sabe que estoy usando la página', 'los demás ven mis descargas',
  ], 'Según la página de privacidad, solo el propietario tiene acceso al detalle y a los nombres de usuarios conectados. La presencia se conserva hasta dos días y el historial de eventos hasta 30 días. Puedes revisar la preferencia de estadísticas desde tu navegador.', '/privacidad'),
  faq('bot-limit', '¿Por qué RIGOBERTO no me deja enviar otra duda a revisión?', [
    'límite de preguntas al propietario', 'error al enviar duda a revisión', 'cuántas dudas puedo reportar al bot', 'agoté mis envíos a rigoberto', 'no acepta mi correo en la duda',
    'el asistente pide esperar una hora', 'máximo de caracteres para una duda', 'puedo incluir enlaces al enviar mi duda', 'no se pudo enviar mi pregunta al dueño', 'cuántas veces puedo pulsar enviar esta duda',
    'tamaño de la pregunta al bot', 'puedo seguir preguntando al gato', 'demasiadas dudas enviadas', 'por qué se rechaza mi consulta para revisión', 'duda demasiado corta para revisar',
    'cuántas preguntas a revisión por hora', 'me salió límite de dudas enviadas', 'puedo preguntar sin mandar a revisión', 'no puedo reportar más consultas del bot', 'cuánto espero para volver a enviar una duda',
  ], 'Puedes enviar hasta diez dudas a revisión por hora. Si alcanzaste el límite, espera una hora. Escribe entre 4 y 250 caracteres sin correos, enlaces ni datos personales. Puedes seguir haciendo preguntas en el chat mientras esperas.', '/privacidad'),
];

const newHelp = [
  faq('zip-progress', 'El botón dice «Preparando ZIP», ¿vuelvo a pulsarlo?', [
    'preparando zip', 'qué significa descarga iniciada', 'dónde se guarda la carpeta comprimida', 'el zip demora en bajar', 'se está preparando mi carpeta',
    'no sé si ya se descargó el zip', 'debo darle otra vez a descargar carpeta', 'descarga de planchas en proceso', 'el botón zip se desactivó', 'por qué se bloquea al bajar la carpeta',
    'la descarga dice iniciada pero no veo el archivo', 'cómo reviso el progreso del zip', 'dónde busco el zip en el celular', 'puedo pulsar descargar dos veces', 'el zip se baja en segundo plano',
    'cómo sé si terminó la descarga de la carpeta', 'está girando el botón de descarga', 'descarga de carpeta en el navegador', 'hay que esperar para volver a bajar el zip', 'le di clic al zip y no pasa nada',
    'mi zip sigue cargando', 'ya pulsé descargar carpeta qué sigue', 'cuándo aparece el zip en descargas', 'tiempo de preparación de la carpeta', 'se queda reuniendo archivos',
    'cómo encuentro la carpeta que bajé', 'el zip aparece en el historial de descargas', 'presioné dos veces descargar zip', 'cómo sé si se está bajando la carpeta', 'qué hago cuando termina el zip',
  ], 'Espera mientras se prepara el archivo. «Descarga iniciada» indica que se solicitó la descarga al navegador. Comprueba su progreso en Descargas antes de repetirla. Cuando termine, abre el ZIP para ver los documentos.', '/planchas-administracion'),
  faq('zip-error', '¿Qué hago si no se pudo preparar la carpeta ZIP?', [
    'error al generar zip', 'no se pudo preparar uno de los archivos', 'uno de los archivos no está disponible', 'falló descargar carpeta', 'no se pudo preparar la carpeta',
    'error de subcarpeta solicitada', 'zip da error 503', 'carpeta solicitada no válida', 'no descarga el comprimido', 'se interrumpió la bajada del zip',
    'puedo bajar los archivos por separado si falla el zip', 'el zip de mi práctica da error', 'la descarga de carpeta falló', 'descarga individual funciona pero el zip falla', 'zip incompleto',
    'cómo reintento una descarga fallida', 'error 500 al bajar el zip', 'qué datos doy si falla descargar carpeta', 'se canceló mi descarga de planchas', 'no se puede crear el archivo comprimido',
    'qué hago si el zip se corta', 'sale carpeta vacía al bajar zip', 'tengo acceso pero falla el zip', 'el zip da error al abrir', 'me falla un archivo de la carpeta',
    'no termina la descarga comprimida', 'no me baja la carpeta entera', 'qué hago si se cae el zip', 'alternativa si falla descargar todo', 'error en zip de finales',
  ], 'Vuelve a abrir el curso y revisa el contador de archivos y tu acceso. Si hay documentos, prueba descargar uno por separado para identificar si falla un archivo o la carpeta completa. En prácticas puedes intentar el ZIP del número que necesitas. Si el problema persiste, anota curso, evaluación y mensaje de error para reportarlo.', '/planchas-administracion'),
  faq('unclassified', '¿Qué son las prácticas sin número identificado?', [
    'prácticas sin número', 'pc sin identificar', 'prácticas sin número identificado', 'dónde quedan las pc sin clasificar', 'práctica sin numeración',
    'cómo se clasifican las pc', 'qué nombre pongo para que detecte pc2', 'dónde busco prácticas que no tienen número', 'se perdió una práctica al agrupar', 'qué significan las prácticas no identificadas',
    'carpeta de pc desconocida', 'no detecta el número de la práctica', 'práctica mal clasificada', 'qué pasa si el nombre no dice qué pc es', 'puede reconocer primera práctica',
    'cómo nombra la biblioteca las subcarpetas', 'qué pasa con una pc8', 'cómo saben si es pc1 o pc2', 'qué números de práctica reconoce', 'el archivo no fue a la subcarpeta correcta',
    'dónde aparecen las prácticas sueltas', 'práctica sin etiqueta de pc', 'mi pc aparece sin número', 'cómo se asigna la carpeta de práctica', 'se ordena por nombre del archivo',
    'cómo titular una práctica al donar', 'prácticas que no entran en ninguna pc', 'qué significa número no identificado', 'se puede descargar una práctica sin número', 'la carpeta final de prácticas desconocidas',
  ], 'La biblioteca busca el número del 1 al 7 en el título y en el nombre del archivo. Si no lo reconoce, coloca el documento en «Prácticas sin número identificado», al final de la lista. Revisa esa carpeta si falta una PC. Al donar, usa un nombre claro como «PC2» solo si conoces el número.', '/planchas-administracion'),
  faq('preview-choice', '¿Puedo revisar una carpeta antes de gastar un cupo de descarga?', [
    'abrir un curso consume un cupo', 'para qué sirve el círculo junto al curso', 'cómo mirar sin habilitar', 'si entro desde el gato gasto un cupo', 'qué significa marcar en la biblioteca',
    'abrí una carpeta por error', 'quiero ver cuántos archivos hay antes de elegir', 'cancelar confirmación de descarga permanente', 'ver contenido antes de gastar mi elección', 'mirar el catálogo me quita un curso',
    'me salió habilitar permanentemente', 'cómo evito elegir sin querer', 'el enlace de rigoberto desbloquea el curso', 'diferencia entre abrir y marcar', 'puedo explorar planchas antes de elegir mis dos cursos',
    'clic en nombre o en círculo', 'primero quiero revisar las carpetas', 'tocar la flecha gasta cupos', 'entrar al curso ya lo selecciona', 'qué significa confirmar descargas permanentes',
    'la carpeta se abre sin marcar', 'por qué hay un check junto al curso', 'abrir desde el asistente usa mis descargas', 'quiero comparar dos carpetas antes de marcar', 'cómo veo el número de archivos sin habilitar',
    'tengo que marcar para abrir la lista', 'cómo salir de la confirmación sin gastar cupo', 'puedo mirar las evaluaciones sin elegir', 'el enlace directo me consume una elección', 'qué botón confirma el curso',
  ], 'Sí. Pulsa el nombre del curso para desplegar las carpetas y revisar sus contadores. Abrir un enlace de RIGOBERTO tampoco consume cupos. Si tienes acceso limitado, el botón circular sirve para marcar un curso y pide confirmar la habilitación permanente. Cancela si solo quieres consultar.', '/planchas-administracion'),
  faq('organic-tests', '¿Por qué Química Orgánica I muestra «Test o Pasitos» en lugar de prácticas?', [
    'pasitos de orgánica', 'test de qu328', 'pasos de química orgánica 1', 'dónde están los pasitos de orgánica i', 'no hay pc en orgánica 1',
    'qué es test o pasitos', 'test o pasitos qu328', 'dónde busco los test de orgánica', 'controles cortos de orgánica', 'pruebas cortas de qu328',
    'qué reemplaza las prácticas de orgánica', 'no veo prácticas calificadas en qu328', 'folder de pasitos', 'descargar pasitos de química orgánica', 'exámenes cortos de orgánica uno',
    'cómo encuentro los test del curso qu328', 'pasitos pasados de qu328', 'quiz de orgánica 1', 'pasitos de qo1', 'en qué carpeta salen los pasitos',
    'busco pasitos de química orgánica i', 'test de orga 1', 'pasitos y exámenes finales de orgánica', 'carpeta de tests en química orgánica', 'cómo bajar los test de qu328',
    'qué son los pasitos de química', 'qué pasó con las pc de qu328', 'test antiguos de orgánica 1', 'qu328 sale test en vez de práctica', 'dónde encuentro evaluaciones cortas en orgánica',
  ], 'En QU328 los controles cortos se agrupan en «Test o Pasitos». Entra en esa carpeta para consultar los archivos disponibles. Si quieres practicar para el examen final, cambia a «Exámenes finales» dentro del mismo curso.', courseLink('QU328')),
  faq('physical-controls', '¿Dónde están los controles de Fisicoquímica II?', [
    'controles de qu428', 'controles de fisicoquímica 2', 'pruebas cortas de fq2', 'no hay prácticas en fisicoquímica ii', 'dónde busco los controles de fisico 2',
    'control de qu428', 'primer control de fisicoquímica 2', 'segundo control de qu428', 'carpeta controles', 'descargar controles de fq ii',
    'qu428 tiene controles o prácticas', 'pasitos de fisicoquímica dos', 'no encuentro pc en qu428', 'controles antiguos de fisicoquímica', 'dónde salen los controles en la biblioteca',
    'archivo de controles qu428', 'cuál es la carpeta de controles de fisicoquímica', 'faltan las prácticas de fisicoquímica 2', 'cómo bajar mis controles de fq2', 'control de físico química ii',
    'pruebas de control de fisicoquímica dos', 'me sale controles y no práctica', 'qué reemplaza a las pc de qu428', 'zip de controles de fq2', 'quisiera repasar controles de fisicoquímica ii',
    'evaluaciones cortas de qu428', 'por qué qu428 no tiene prácticas calificadas', 'práctica o control en fisicoquímica 2', 'controles de años anteriores qu428', 'cómo consulto un control de fq2',
  ], 'En QU428 abre «Controles». Esa categoría ocupa el lugar de «Prácticas calificadas» en este curso. Los parciales, finales y sustitutorios están separados. Comprueba el contador de cada carpeta para saber qué hay disponible.', courseLink('QU428')),
  faq('lab-count-qu328', '¿Cuántos laboratorios tiene Química Orgánica I?', [
    'cuántos laboratorios tiene QU328', 'cuántos labos hay en orgánica 1',
    'número de prácticas de laboratorio de química orgánica uno', 'cantidad de laboratorios de QU328',
    'cuántos labs son en QO1', 'cuántas prácticas de laboratorio hay en orgánica I',
  ], 'La guía de Química Orgánica I (QU328, edición 2021) enumera 12 prácticas de laboratorio. Puedes comprobarlo en el índice, páginas iii a vi. El sílabo 2021-2 indica que son semanales. Para saber cuántas se realizarán este ciclo, revisa el cronograma de tu sección.', organicGuide),
  faq('lab-qu328', '¿Dónde abro la guía de laboratorio de Química Orgánica I?', [
    'dónde bajo la guía de qo i', 'guía de experimentos de qu328', 'guía para mi laboratorio de orgánica uno', 'pdf de prácticas de laboratorio de orgánica i', 'separata de laboratorio qu328',
    'guía del laboratorio de química orgánica 1 uni', 'busco la guía de orga uno', 'material para el laboratorio de qu328', 'manual de experimentos de orgánica 1', 'abrir el pdf del labo de orgánica i',
    'guía de laboratorio qu328', 'guía de orgánica 1', 'manual del laboratorio de orgánica', 'guía de labo de química orgánica i', 'pdf del laboratorio de qu328',
    'descargar guía de orgánica uno', 'laboratorio de química orgánica 1', 'guía de prácticas de orgánica i', 'manual de qu328', 'experimentos de orgánica 1',
    'abrir la guía de qu328', 'prácticas de laboratorio de química orgánica', 'guía para el labo de orga 1', 'manual de laboratorio qo1', 'pdf de la guía de química orgánica',
    'dónde están los experimentos de qu328', 'guía del lab de orgánica', 'necesito la guía de orgánica i', 'guía laboratorio orgánica', 'laboratorio qu328',
  ], 'Abre QU328 en el quinto ciclo y pulsa «Guía de laboratorio». El botón de abajo abre el PDF de esa guía. Para consultar finales anteriores, usa la biblioteca de planchas.', organicGuide),
  faq('lab-qu428', '¿Dónde está la guía de laboratorio de Fisicoquímica II?', [
    'guía experimental de qu428', 'laboratorio de físico química dos', 'bajar el manual de fq2', 'prácticas de laboratorio de qu428 en pdf', 'abrir la guía de fisicoquímica 2',
    'guía para preparar el laboratorio de fisicoquímica ii', 'guía del curso qu428', 'libro de laboratorio fq2', 'pdf de experimentos de fisicoquímica dos', 'link de la guía de laboratorio de qu428',
    'guía de laboratorio qu428', 'manual de fisicoquímica 2', 'laboratorio de fisicoquímica ii', 'guía de fq2', 'abrir guía de qu428',
    'guía del lab de fisicoquímica 2', 'descargar guía de fisicoquímica dos', 'guía de labo de fisico 2', 'pdf del laboratorio qu428', 'prácticas de laboratorio de fisicoquímica ii',
    'manual para el laboratorio de fq ii', 'guía de físico química 2', 'necesito el pdf de la guía de qu428', 'experimentos de fisicoquímica 2', 'guía de laboratorio de fisicoquimica 2',
    'dónde están los experimentos de qu428', 'manual qu428', 'pdf de la guía de fisicoquímica ii', 'guía del laboratorio de fq2', 'laboratorio qu428',
  ], 'En el quinto ciclo abre QU428 — Fisicoquímica II y pulsa «Guía de laboratorio». También puedes abrir el PDF directamente desde aquí.', physicalGuide),
  faq('lab-unavailable', '¿Qué significa «Próximamente» junto a una guía de laboratorio?', [
    'no puedo pulsar en guía de laboratorio', 'mi guía está en preparación', 'el manual de prácticas dice próximamente', 'la guía no está habilitada', 'hay que desbloquear el manual del labo',
    'cuándo habilitan el laboratorio en pdf', 'mi curso no muestra manual', 'sílabo disponible pero la guía no abre', 'guía pendiente de publicación', 'por qué está inactivo el botón del manual',
    'botón de guía desactivado', 'guía de laboratorio próximamente', 'cuándo subirán la guía', 'no puedo abrir el manual de laboratorio', 'no hay guía del labo',
    'solo aparece el sílabo sin guía', 'guía de laboratorio no disponible', 'el botón de guía no funciona', 'laboratorio aún sin pdf', 'cómo desbloqueo la guía de laboratorio',
    'la ficha no tiene guía', 'faltan las instrucciones de laboratorio', 'por qué dice próximamente en guía', 'tengo que pagar por la guía pendiente', 'no hay link en la guía',
    'guía de laboratorio en gris', 'fecha de publicación de la guía', 'me falta acceso al manual de laboratorio', 'no aparece la guía de mi curso', 'guía sin enlace de descarga',
  ], '«Próximamente» indica que la ficha aún no tiene un PDF de la guía disponible. Completar la ruta de recompensas no lo activa. Revisa también «Material del curso» por si hay otros recursos. No tengo una fecha de publicación.', '/ciclos'),
  faq('schedule-metrics', '¿Qué significan los minutos cruzados y los libres entre clases?', [
    'cómo interpreto el tiempo perdido', 'qué indica el total de cruces', 'comparar huecos y días de clase', 'puedo tener huecos sin cruces', 'por qué los minutos se muestran en rojo',
    'qué significan los indicadores del horario', 'días de asistencia en el resumen', 'ver cuánto espero entre clases', 'qué combinación tiene menos huecos', 'minutos con clases simultáneas',
    'cómo leo el resumen del horario', 'qué es minutos cruzados', 'qué significa libres entre clases', 'cómo comparo los huecos de dos horarios', 'cómo interpretar días en la uni',
    'cruces y huecos son lo mismo', 'mi horario dice minutos cruzados', 'por qué hay minutos libres', 'tengo cero cruces pero huecos', 'cómo elijo el horario más compacto',
    'cómo reducir horas muertas', 'quiero ir menos días a la universidad', 'comparar tiempos de espera', 'qué significan las cifras del horario', 'qué mide el resumen semanal',
    'diferencia entre cruces y horas libres', 'qué indican las secciones fijas del resumen', 'qué es tiempo libre en horario', 'cómo comparar días de asistencia', 'qué es un hueco en el horario',
  ], 'Los minutos cruzados son tiempo con clases superpuestas. Los libres entre clases son esperas entre bloques del mismo día. Revisa primero los cruces. Si dos opciones no tienen cruces, compara los huecos y «Días en la UNI» para elegir la que te convenga.', '/armar-horario'),
  faq('zip-or-exam', '¿Descargo la carpeta ZIP o genero un examen?', [
    'hay que descargar el zip para generar', 'el simulacro me da los originales', 'quiero la prueba sin cambiar el orden', 'cuál es el botón para obtener el examen real', 'bajar una prueba completa de un solo semestre',
    'qué pasa si elijo generar en lugar de descargar', 'hay un pdf de todas las pruebas juntas', 'todos los archivos o una prueba al azar', 'cómo bajo el original de una práctica generada', 'quiero practicar con el examen intacto',
    'diferencia entre zip y simulacro', 'qué contiene el zip de finales', 'quiero el examen original sin mezclar', 'el zip trae preguntas aleatorias', 'obtener todas las pruebas originales',
    'quiero un examen de un año exacto', 'bajar una plancha sin generar', 'quiero solo un final de una sección', 'pdf generado o carpeta completa', 'el zip es un examen nuevo',
    'qué diferencia hay entre descargar y practicar', 'cómo elijo el año de un examen anterior', 'practicar sin mezclar ciclos', 'descargar evaluación original', 'conservar la prueba tal como vino',
    'necesito todos los exámenes de la carpeta', 'puedo descargar un examen individual', 'solo quiero el original de mi profesor', 'elegir un examen por periodo', 'dónde veo el año de la plancha',
  ], 'Para resolver una prueba tal como se tomó, busca el periodo y la sección en el título y descarga ese archivo. El ZIP reúne los archivos de la carpeta elegida. El generador, cuando está disponible, mezcla preguntas de evaluaciones anteriores en un PDF nuevo.', '/planchas-administracion'),
  faq('assistant-scope', '¿Qué puedes hacer por mí, RIGOBERTO?', [
    'rigoberto puedes resolver mi parcial', 'tienes acceso a mis documentos privados', 'puedes darme las claves del examen', 'tú me puedes habilitar un curso', 'puedes revisar mi matrícula por mí',
    'me das permiso para descargar una plancha', 'puedes hacer cambios en mi perfil', 'puedes ver el estado real de mi cuenta', 'el gato puede verificar aportes', 'puedes decirme qué cursos estoy llevando',
    'en qué me ayudas', 'qué sabe hacer el gato', 'puedes ver mi cuenta', 'me puedes aprobar el yape', 'puedes verificarme tú',
    'rigoberto puedes cambiar mis datos', 'puedes matricularme en un curso', 'puedes ver mis notas', 'puedes aprobar mis reseñas', 'resuelves problemas de química',
    'qué puedo preguntarte', 'funciones del asistente', 'puedes leer mis mensajes privados', 'el bot puede modificar mi horario', 'eres una persona de soporte',
    'puedes desbloquearme las planchas', 'eres chatgpt', 'usas inteligencia artificial para responder', 'puedes hacer trámites por mí', 'cómo funciona el gato de fiqt',
  ], 'Soy RIGOBERTO, el asistente de FIQT. Busco respuestas preparadas sobre la página y te enlazo a sus secciones. Prueba con «¿Cuántos créditos tiene QU328?» o «¿Cómo guardo mi horario?». No puedo ver tu expediente, aprobar envíos ni cambiar tu cuenta.', '/ciclos'),
];

export const starter: Entry[] = [
  ...help, ...newHelp, ...courseAnswers, ...sectionAnswers, ...worksheetAnswers, ...librarySections,
  ...mathKnowledge,
  ...physicsKnowledge,
];

export function mergeKnowledge(overrides: Entry[]) {
  const knowledge = new Map(starter.map(item => [item.id, item]));
  for (const entry of overrides) knowledge.set(entry.id, entry);
  return [...knowledge.values()];
}
