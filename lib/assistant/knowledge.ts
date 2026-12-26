import { REWARD_THRESHOLDS as goals } from '@/lib/rewardThresholds';

export const destinations = {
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
  faq('verify', '¿Cómo verifico mis cursos?', ['verificar curso', 'verificación', 'enviar evidencia', 'validar mi matrícula', 'subir boleta', 'qué documento debo enviar', 'cómo puedo verificar mis cursos', 'dónde valido mis cursos', 'quiero verificar mi matrícula', 'cómo mando la captura de intralu'],
    'En Verificación sigue la guía de INTRALU. Sube una imagen o PDF donde se lean tu nombre, código universitario, curso y profesor. Oculta las notas y otros datos innecesarios. Pulsa «Enviar para revisión» y espera la revisión de la administración.', '/verificacion'),
  faq('evidence', '¿Puedo enviar otra evidencia?', ['dos evidencias', 'documento duplicado', 'evidencia repetida', 'enviar otro archivo', 'puedo subir dos pdf diferentes', 'me faltó mandar otra captura', 'ya envié una boleta puedo mandar otra', 'aceptan varias fotos distintas', 'no me deja repetir el archivo', 'puedo enviar otra prueba mientras revisan la primera'],
    'Sí. Puedes enviar otro archivo distinto aunque el anterior esté pendiente. Si ya enviaste el mismo documento, espera la revisión antes de intentarlo de nuevo.', '/verificacion'),
  faq('verified', '¿Dónde veo mis cursos verificados?', ['cursos aprobados', 'estado de verificación', 'verificación pendiente', 'por qué no aprueban mi evidencia', 'dónde reviso los profesores autorizados', 'cómo sé si validaron mi matrícula', 'ya aprobaron mis cursos', 'lista de cursos verificados', 'cómo veo si aceptaron mi boleta', 'cuánto demora mi verificación'],
    'En Cursos verificados revisa qué cursos y docentes se han autorizado para tu cuenta. El plazo depende de la revisión de la administración. Desde el chat no puedo consultar ni aprobar tu solicitud.', '/cursos-verificados'),
  faq('review', '¿Cómo creo una reseña?', ['escribir reseña', 'publicar reseña', 'reseñar profesor', 'dejar una reseña', 'no puedo reseñar', 'quiero opinar sobre mi profe', 'cómo califico a un docente', 'dónde pongo mi opinión', 'por qué no me deja hacer una reseña', 'quiero evaluar a mi profesor'],
    'En Cursos verificados elige el curso y profesor autorizados. Pulsa «Crear reseña», completa la evaluación y describe tu experiencia académica con respeto. La administración revisa la reseña antes de publicarla.', '/cursos-verificados'),
  faq('read', '¿Cómo puedo leer las reseñas?', ['ver reseñas', 'acceso a reseñas', 'desbloquear reseñas', 'cuántas reseñas necesito para ver perfiles', 'por qué no veo los perfiles', 'cómo miro las opiniones de alumnos', 'quiero consultar reseñas de un profe', 'dónde leo comentarios de docentes', 'perfil de profesor bloqueado', 'puedo leer las reseñas de primer ciclo'],
    `En la ruta regular necesitas ${goals.reviews} reseñas aprobadas. Las reseñas de primer ciclo se pueden consultar desde el inicio. Abre el curso y selecciona «Ver perfil» en la tarjeta del profesor.`, '/ciclos'),
  faq('all', '¿Cómo desbloqueo todas las planchas?', ['cuántas reseñas necesito para desbloquear las planchas', 'cuántas contribuciones necesito', 'cómo conseguir todas las planchas', 'desbloquear planchas', 'cuánto me falta para desbloquear todas las planchas', 'ruta de recompensas', 'cómo funcionan las contribuciones', 'cómo llego al paso cinco', 'qué necesito para tener acceso completo', 'cuántos aportes desbloquean todos los cursos'],
    `En la ruta regular empieza con el aporte aprobado y ${goals.reviews} reseñas aprobadas. A partir de ahí también cuentan las planchas que te aprueben. Con ${goals.worksheetsCommunity} contribuciones accedes a la comunidad, con ${goals.twoAdminCourses} eliges dos cursos de la administración y con ${goals.allAdminCourses} accedes a todos. Consulta tu avance en «Tu ruta de recompensas».`, '/ciclos'),
  faq('two', '¿Cómo habilito las descargas de dos cursos?', ['dos cursos', 'elegir cursos para descargar', 'cambiar curso desbloqueado', '2 reseñas y 3 planchas', 'puedo cambiar los dos cursos elegidos', 'qué gano con cinco contribuciones', 'se puede deshacer la elección de planchas', 'cómo funciona el paso cuatro', 'cuántos cursos puedo elegir con cinco aportes', 'es permanente la selección de descargas'],
    `Con el aporte aprobado y ${goals.twoAdminCourses} contribuciones (por ejemplo, 2 reseñas y 3 planchas aprobadas) puedes marcar dos cursos en la biblioteca de la administración. Esta elección es permanente. La selección de «Mi ciclo» se puede cambiar y no usa esos cupos.`, '/planchas-administracion'),
  faq('yape', '¿Por qué todavía no aprueban mi Yape?', ['yape pendiente', 'ya yapeé', 'estado del aporte', 'cuánto demora el yape', 'comprobante rechazado', 'yape', 'no me activan el pago', 'mandé mi captura y sigue pendiente', 'cómo sé si aceptaron mi yape', 'me rechazaron el aporte'],
    'Consulta el estado de tu aporte en «Tu ruta de recompensas». Si aparece en revisión, la administración aún debe verificar el comprobante. Si fue rechazado, revisa las indicaciones y vuelve a enviarlo. No puedo confirmar pagos ni plazos desde el chat.', '/ciclos'),
  faq('pay', '¿Cómo hago el aporte inicial?', ['cómo yapear', 'enviar comprobante', 'dónde pago', 'cómo hacer un yape', 'cuánto tengo que yapear', 'dónde encuentro el qr', 'cuánto es el yape', 'quiero hacer el primer paso', 'a dónde subo la captura de yape', 'cómo empiezo la ruta de recompensas'],
    'Abre Ruta académica y busca «Tu ruta de recompensas». En el primer paso, entra en «Aporte a la página». Comprueba el importe de S/ 1.50 en el formulario, usa el QR de Yape y adjunta allí tu comprobante. No lo envíes por este chat.', '/ciclos'),
  faq('exchange', '¿Cómo intercambio planchas?', ['comunidad de planchas', 'conseguir un match', 'qué es un match', 'intercambiar planchas', 'cómo hago match', 'dónde indico qué materiales necesito', 'cómo busco a alguien para intercambiar', 'tengo exámenes para intercambiar', 'cómo registro lo que ofrezco', 'quiero cambiar planchas con otros alumnos'],
    `La ruta regular habilita la comunidad con ${goals.worksheetsCommunity} contribuciones. En Comunidad de planchas marca los cursos de los que tienes material y los que buscas. Guarda las preferencias. Si hay interés mutuo, ambos podrán ver la coincidencia en Mis matches.`, '/planchas'),
  faq('matches', '¿Dónde veo mis matches?', ['mis coincidencias', 'mis matches', 'chat del match', 'contactar a mi match', 'dónde encuentro mis coincidencias', 'cómo hablo con mi match', 'dónde están mis chats', 'ya hice match y ahora qué', 'quiero ver mis intercambios', 'no encuentro el chat con otro estudiante'],
    'Ve a Planchas y entra en «Mis matches». Allí puedes consultar tus coincidencias. Si aún no aparece ninguna, revisa las preferencias que guardaste en Comunidad de planchas.', '/mis-matches'),
  faq('download', '¿Dónde descargo las planchas?', ['descargar exámenes', 'descargar carpeta zip', 'planchas de la administración', 'descargar prácticas calificadas', 'buscar exámenes pasados', 'dónde busco planchas', 'cómo consigo parciales antiguos', 'quiero ver exámenes pasados', 'dónde están las prácticas de otros ciclos', 'cómo accedo a la biblioteca de planchas'],
    'En Planchas de la Administración abre el ciclo, el curso y el tipo de evaluación. Si tienes acceso, puedes descargar archivos individuales o la carpeta ZIP. En prácticas calificadas también puedes elegir una sola práctica por número.', '/planchas-administracion'),
  faq('exam', '¿Cómo genero un examen para practicar?', ['generar examen', 'generador de exámenes', 'simulacro', 'generar pc1', 'generar pc2', 'quiero practicar con exámenes', 'cómo creo un simulacro', 'quiero practicar con finales anteriores', 'dónde genero una práctica aleatoria', 'cómo armo un examen de prueba'],
    'En la biblioteca de la administración abre una evaluación con generador habilitado. Elige entre 1 y 6 preguntas, pulsa «Generar examen» y descarga el PDF. Está disponible para PC1 y PC2 de Física I y finales de Química Orgánica I, Tópicos Especiales en Física y Métodos Numéricos, según tus permisos.', '/planchas-administracion'),
  faq('cycle', '¿Cómo funciona Mi ciclo?', ['mi ciclo', 'mi ciclo 2026-3', 'seleccionar cursos', 'agregar cursos', 'guardar cursos', 'cambiar mis cursos', 'cómo añado materias a mi ciclo', 'quiero elegir mis cursos del semestre', 'cómo personalizo mi ciclo', 'dónde marco los cursos que llevo'],
    'Pulsa tu nombre de usuario y abre «¿Qué cursos estás llevando?». Busca por nombre o código, marca cursos de cualquier ciclo y guarda tu selección. Pulsa el nombre del curso para ver a sus profesores o «Planchas» para ver sus carpetas.', '/mi-ciclo'),
  faq('materials', '¿Dónde encuentro el sílabo del curso?', ['guía de laboratorio', 'material del curso', 'cómo veo a mis profesores', 'descargar sílabo', 'dónde está el silabo', 'quiero descargar una guía de laboratorio', 'cómo veo el material de clase', 'dónde están las guías del curso', 'busco el programa de la asignatura', 'cómo abro el sílabo'],
    'Abre el curso desde Ruta académica o Mi ciclo. Sobre las tarjetas de profesores encontrarás «Material del curso» y, cuando estén disponibles, el sílabo y la guía de laboratorio.', '/ciclos'),
  faq('schedule', '¿Cómo puedo guardar mi horario?', ['armar horario', 'generar horarios', 'crear mi horario', 'horario de clases', 'cambiar horario', 'cómo hago mi horario', 'quiero guardar una combinación', 'dónde armo mis clases', 'cómo uso el generador de horarios', 'como genero mi orario'],
    'En «Armar mi horario» elige tus cursos, fija las secciones obligatorias si las tienes y pulsa «Generar horarios». Compara las opciones y pulsa «Guardar horario» en la que prefieras. Guardar otra opción reemplaza la anterior.', '/armar-horario'),
  faq('sync', '¿Cómo veo mi horario en el celular?', ['sincronizar horario', 'mi horario guardado', 'no aparece mi horario', 'consultar horario', 'horario en otro dispositivo', 'guardé el horario en mi laptop y no lo veo', 'puedo abrir mi horario en el teléfono', 'cómo paso mi horario a otro equipo', 'mi horario no se sincroniza', 'cómo guardo mi horario en mi cuenta'],
    'Entra con la misma cuenta y pulsa tu nombre para abrir Mi ciclo. Si aún no lo guardaste, pulsa «Guardar horario» en la combinación elegida. Si estaba guardado solo en tu navegador, abre Mi ciclo en el dispositivo original y pulsa «Guardar en mi cuenta». Después vuelve a abrir Mi ciclo en el celular.', '/mi-ciclo'),
  faq('password', '¿Cómo recupero mi contraseña?', ['olvidé mi clave', 'restablecer contraseña', 'cambiar contraseña', 'se me perdió la contraseña', 'no recuerdo mi clave', 'cómo restauro el acceso a mi cuenta', 'necesito una nueva contraseña', 'olvidé mi contraseña de fiqt', 'cómo solicito un correo de recuperación', 'no me acuerdo de mi contraseña'],
    'Abre Recuperar contraseña y sigue las indicaciones del correo de recuperación. Nunca compartas tu contraseña ni el enlace de recuperación en el chat.', '/recuperar-contrasena'),
  faq('intro', '¿Qué es FIQT Reviews?', [
    'para qué sirve esta página', 'soy cachimbo por dónde empiezo', 'cómo funciona fiqt reviews', 'qué puedo hacer aquí', 'soy nuevo en la plataforma',
    'es la página oficial de la uni', 'me explicas de qué trata fiqt', 'primera vez que entro', 'qué ofrece esta web', 'aquí se hace la matrícula oficial',
  ], 'FIQT Reviews es un proyecto estudiantil independiente. Desde Ruta académica puedes explorar cursos, consultar docentes y revisar tu progreso. También puedes organizar tu horario y practicar con exámenes anteriores según tus accesos. La matrícula oficial se realiza fuera de FIQT Reviews.', '/ciclos'),
  faq('account', '¿Qué correo necesito para registrarme?', [
    'cómo creo una cuenta', 'puedo registrarme con gmail', 'acepta correo personal', 'necesito correo de la uni', 'no acepta mi correo al registrarme',
    'qué contraseña pide el registro', 'cuántos caracteres debe tener la clave', 'confirmar cuenta nueva', 'no me llega la confirmación del registro', 'se puede usar hotmail',
  ], 'Usa tu correo institucional terminado en @uni.pe y una contraseña de al menos 8 caracteres. Después del registro revisa esa bandeja para confirmar la cuenta. Si ya ingresaste, no hace falta registrarte otra vez.', '/registro'),
  faq('browse', '¿Cómo encuentro un curso en la ruta académica?', [
    'dónde veo la malla', 'buscar asignaturas por ciclo', 'lista de materias por semestre', 'dónde está la ruta académica', 'cómo abro la ficha de una materia',
    'quiero explorar los cursos de cuarto ciclo', 'qué cursos hay por ciclo', 'no encuentro un curso en la ruta', 'ver cursos de la carrera', 'cómo navego por la malla',
  ], 'Abre Ruta académica y elige el ciclo de la malla al que pertenece el curso. Revisa el código y el nombre en las tarjetas. Abre la que buscas para ver la ficha del curso. Si lo consultas seguido, puedes añadirlo a Mi ciclo.', '/ciclos'),
  faq('teachers', '¿Cómo encuentro a los profesores de un curso?', [
    'quién dicta este curso', 'cómo veo las tarjetas de docentes', 'dónde salen los profes de tópicos', 'lista de profesores por materia', 'qué docentes enseñan física',
    'dónde figuran los catedráticos', 'profesores asociados al curso', 'son oficiales los profesores asignados', 'dónde miro quién enseña', 'cómo encuentro el perfil de mi profe',
  ], 'Abre la ficha del curso desde Ruta académica o pulsa el nombre del curso en Mi ciclo. Allí aparecen las tarjetas de docentes asociados, con «Ver perfil» y «Crear reseña». La lista es referencial. Confirma la asignación de tu sección con la universidad.', '/ciclos'),
  faq('ratings', '¿Cómo interpreto la nota de un profesor?', [
    'qué significa el promedio de un profe', 'qué quiere decir 0/1 en recomendaciones', 'cómo leo la puntuación del docente', 'qué significa sin reseñas', 'por qué no sale una nota del profesor',
    'de cuánto es la escala de calificación', 'qué significa 1 de 3 lo recomiendan', 'porcentaje de recomendación del docente', 'qué son las recomendaciones del profesor', 'cómo entiendo la tarjeta de calificación',
  ], 'La tarjeta muestra el promedio sobre 10 y cuántos estudiantes lo recomiendan entre quienes dejaron reseñas aprobadas. Por ejemplo, 1/3 significa que uno de tres lo recomienda. «Sin reseñas» indica que aún no hay opiniones aprobadas para mostrar.', '/ciclos'),
  faq('formats', '¿En qué formato subo mi evidencia académica?', [
    'aceptan pdf para verificar', 'puedo subir una foto de mi matrícula', 'sirve una captura png', 'mi boleta está en word', 'no acepta heic en verificación',
    'qué tipo de archivo es válido para la evidencia', 'puedo mandar mi boleta en jpg', 'formato de la captura de intralu', 'evidencia en jpeg', 'foto o pdf para validar cursos',
  ], 'El selector de Verificación admite imágenes JPG, JPEG o PNG y documentos PDF. Si tienes una foto en HEIC o un archivo de Word, expórtalo a uno de esos formatos y comprueba que el texto se lea antes de enviarlo.', '/verificacion'),
  faq('redact', '¿Qué información debo ocultar en mi evidencia?', [
    'debo tapar mis notas', 'qué datos debe tener la boleta', 'tengo que mostrar el promedio', 'puedo ocultar mi código universitario', 'qué debe verse en la captura',
    'debe salir mi nombre en la evidencia', 'qué partes de intralu recorto', 'necesitan ver mis calificaciones', 'qué información pide verificación', 'puedo borrar el nombre del profesor',
  ], 'Deja visibles tu nombre, código universitario, curso y profesor. Cubre notas, promedios y otros datos innecesarios. Revisa el archivo final para asegurarte de que se lea lo requerido. Súbelo solo en Verificación.', '/verificacion'),
  faq('rejected', '¿Qué hago si rechazaron mi verificación?', [
    'me rechazaron la boleta', 'mi evidencia fue rechazada', 'cómo corrijo una verificación denegada', 'dónde veo el motivo del rechazo de mi captura', 'eliminar evidencia rechazada',
    'me observaron la matrícula', 'no aceptaron mi documento de verificación', 'puedo volver a verificar si me rechazaron', 'ver capturas rechazadas', 'borrar verificación rechazada',
  ], 'En Cursos verificados abre «Verificaciones rechazadas» y revisa la evidencia y las indicaciones. Corrige lo que falte y envía el archivo corregido desde Verificación. Si eliminas el registro rechazado, no podrás recuperarlo.', '/cursos-verificados'),
  faq('missing', '¿Qué hago si falta un profesor en mis cursos verificados?', [
    'verificaron el curso pero falta un docente', 'puedo reseñar a otro profesor del mismo curso', 'solo me aprobaron algunos cursos', 'no figura mi profe en cursos verificados', 'no me habilitaron al profesor correcto',
    'por qué solo puedo evaluar a un docente', 'verificación incompleta de cursos', 'me falta una materia verificada', 'puedo opinar de cualquier docente', 'quiero verificar otro profesor',
  ], 'Comprueba la combinación de curso y docente autorizada. Verificar un curso con un profesor no habilita a todos los que lo dictan. Si falta una combinación, envía desde Verificación una evidencia distinta donde se distingan ambos datos.', '/cursos-verificados'),
  faq('review-status', '¿Cómo consulto el estado de mi reseña?', [
    'dónde veo mis reseñas enviadas', 'mi comentario sigue pendiente', 'por qué no se publica mi reseña', 'mi opinión no aparece', 'cómo sé si aprobaron mi reseña',
    'reseña rechazada', 'cuánto tarda en salir mi comentario', 'no me cuenta una reseña', 'ya evalué al profe y no aparece', 'cómo saber si mi opinión está en revisión',
  ], 'En Cursos verificados busca el curso y el profesor. La tarjeta indica si tu reseña está pendiente, aprobada o rechazada. Solo las aprobadas se publican y cuentan para la ruta de recompensas. RIGOBERTO no puede cambiar el estado.', '/cursos-verificados'),
  faq('review-rules', '¿Qué puedo escribir en una reseña?', [
    'qué pongo en mi comentario', 'reglas de las reseñas', 'puedo criticar al profesor', 'qué está prohibido en una opinión', 'consejos para redactar una reseña',
    'ejemplos de comentarios respetuosos', 'cómo opino sobre exámenes difíciles', 'qué revisa moderación', 'se permiten insultos en reseñas', 'puedo incluir datos personales del docente',
  ], 'Describe tu experiencia en clase con ejemplos concretos sobre explicaciones, evaluaciones y retroalimentación. Evita insultos, acusaciones personales, datos privados y contenido discriminatorio. Revisa el texto antes de enviarlo a moderación.', '/cursos-verificados'),
  faq('anonymous', '¿Mis reseñas son anónimas?', [
    'el profesor ve mi nombre', 'se sabe quién escribió la reseña', 'mi opinión es pública con mi usuario', 'aparece mi código al calificar', 'pueden saber que yo comenté',
    'el profe sabe que fui yo', 'publican mi correo en la reseña', 'puedo comentar de forma anónima', 'quién ve mi identidad al reseñar', 'reseñas con nombre o sin nombre',
  ], 'Las reseñas se presentan de forma anónima a la comunidad. Evita escribir tu nombre, código o detalles que te identifiquen en el comentario. La plataforma usa tu cuenta para verificar tus cursos y contabilizar tu progreso.', '/privacidad'),
  faq('receipt', '¿Qué archivo acepta el comprobante de Yape?', [
    'cuánto puede pesar la captura de pago', 'comprobante en pdf', 'mi yape supera los cinco megas', 'formato del voucher', 'aceptan webp para el aporte',
    'no sube la imagen de yape', 'qué extensión debe tener mi recibo', 'error de tamaño en el comprobante', 'captura jpg de la transferencia', 'límite de megas del voucher',
  ], 'En «Aporte a la página» adjunta el comprobante como imagen JPG, PNG o WebP de hasta 5 MB. Si pesa más, reduce el tamaño sin perder legibilidad. Envía la imagen en ese formulario, nunca por el chat.', '/ciclos'),
  faq('progress', '¿Dónde veo mi progreso en las recompensas?', [
    'cómo veo cuántas contribuciones tengo', 'en qué paso estoy', 'consultar mi avance', 'dónde sale la barra de progreso', 'qué me falta para el siguiente paso',
    'mis beneficios actuales', 'cuántos puntos llevo', 'cómo veo mis recompensas', 'dónde encuentro ver ruta completa', 'revisar mi contador de aportes',
  ], 'En Ruta académica busca «Tu ruta de recompensas» y pulsa «Ver ruta completa». Revisa los pasos completados y el siguiente objetivo. Allí se muestra tu avance personal. Desde el chat solo puedo explicarte las reglas.', '/ciclos'),
  faq('counting', '¿Desde cuándo cuentan las planchas donadas?', [
    'cuánto vale una plancha aprobada', 'puedo reemplazar las primeras reseñas con planchas', 'se suman las donaciones a las reseñas', 'qué cuenta como contribución', 'una plancha equivale a una reseña',
    'desde qué paso suman mis archivos', 'dos reseñas más tres planchas son cinco reseñas', 'puedo avanzar solo donando', 'cuentan los archivos pendientes', 'por qué mis donaciones todavía no suman',
  ], 'En la ruta regular, con el aporte aprobado y dos reseñas aprobadas completas el paso 2. Desde entonces cada plancha aprobada suma una contribución. Dos reseñas y tres planchas aprobadas dan cinco contribuciones, aunque tu contador de reseñas sigue en dos.', '/ciclos'),
  faq('community', '¿Qué necesito para entrar a la Comunidad de planchas?', [
    'cómo desbloqueo el paso tres', 'cuántas contribuciones pide la comunidad', '2 reseñas y 1 plancha', 'qué gano con tres contribuciones', 'acceso a intercambios bloqueado',
    'por qué no puedo entrar a comunidad', 'necesito tres reseñas para hacer match', 'cuándo se habilita la comunidad', 'requisitos para intercambiar archivos', 'cómo consigo acceso a matches',
  ], 'El paso 3 de la ruta regular requiere el aporte aprobado, al menos dos reseñas aprobadas y tres contribuciones en total. Sirven tres reseñas o dos reseñas y una plancha aprobada. Comprueba tu avance en Ruta académica.', '/planchas'),
  faq('donate', '¿Cómo dono mis planchas a la página?', [
    'dónde envío exámenes para colaborar', 'quiero donar una práctica', 'cómo aporto material a la biblioteca', 'subir planchas para sumar puntos', 'tengo un examen antiguo para donar',
    'dónde está donar mis planchas', 'cómo mando mi parcial a la administración', 'quiero aportar archivos', 'compartir planchas con la página', 'subir una plancha como donación',
  ], 'En Ruta académica pulsa «Donar mis planchas». Selecciona el curso, completa los datos de la evaluación y adjunta los archivos correspondientes. Pulsa «Donar planchas». Para que cuenten en tu progreso deben ser aprobadas.', '/ciclos'),
  faq('report', '¿Cómo reporto un problema con un intercambio?', [
    'quiero denunciar un chat', 'mi match me insultó', 'cómo reportar a otro estudiante', 'me engañaron en un intercambio', 'dónde envío capturas de una conversación',
    'tuve problemas con un match', 'cómo aviso de un abuso en el chat', 'dónde está reportar este chat', 'quiero reclamar por un intercambio', 'cómo envío un reporte de chat',
  ], 'En Mis matches abre la conversación y pulsa «Reportar este chat». Describe lo sucedido en al menos 10 caracteres, adjunta las capturas pertinentes y pulsa «Enviar reporte». La administración revisará el caso.', '/mis-matches'),
  faq('zip', '¿Cómo descargo solo las PC1 de un curso?', [
    'descargar únicamente práctica calificada 2', 'quiero el zip de pc1', 'cómo bajo todas las pc2 juntas', 'descargar por número de práctica', 'por qué no veo la pc7',
    'cómo descargo solo las pc2', 'zip de una sola subcarpeta', 'no quiero descargar todas las prácticas', 'cómo bajo las pc3 de física', 'descargar solo una carpeta de prácticas',
  ], 'Abre el curso y entra en «Prácticas calificadas». Usa «Descargar carpeta ZIP» junto al número de práctica que necesitas. El botón superior descarga la carpeta completa. Solo aparecen subcarpetas con archivos.', '/planchas-administracion'),
  faq('locked', '¿Por qué veo archivos pero no puedo descargarlos?', [
    'descarga bloqueada de planchas', 'no puedo bajar el zip', 'la carpeta está vacía', 'veo el examen pero no puedo bajarlo', 'no aparece descargar en mi curso',
    'me pide desbloquear para descargar', 'por qué hay cero archivos', 'no tengo permiso para descargar', 'no me deja bajar planchas', 'curso sin material disponible',
  ], 'Ver el catálogo y tener permiso de descarga son cosas distintas. Revisa tu ruta de recompensas y los cursos habilitados. Si tienes acceso a dos cursos, confirma que elegiste el correcto. Si una carpeta muestra cero archivos, todavía no hay material para descargar allí.', '/planchas-administracion'),
  faq('size', '¿Cuántas preguntas puedo poner en un examen generado?', [
    'cuál es el máximo de preguntas', 'puedo elegir siete ejercicios', 'por qué solo salen seis preguntas', 'cómo cambio el número de problemas', 'quiero un simulacro de dos preguntas',
    'cantidad de preguntas del generador', 'examen con 10 ejercicios', 'cuántos problemas trae el pdf', 'mínimo de preguntas para practicar', 'generar una sola pregunta',
  ], 'Elige entre 1 y 6 en «Cantidad de preguntas» antes de generar el examen. Para cambiar la cantidad, selecciona otro número y genera otra práctica. El PDF anterior conserva la cantidad original.', '/planchas-administracion'),
  faq('repeat', '¿Se repiten los exámenes que genero?', [
    'me salió una pregunta repetida', 'el simulacro siempre es igual', 'puedo generar otro examen', 'qué pasa al agotar las combinaciones', 'se repite el mismo conjunto de preguntas',
    'me tocó el mismo ejercicio dos veces', 'cómo saco otra versión del final', 'las preguntas cambian cada vez', 'puedo practicar varias veces', 'evitan repetir combinaciones',
  ], 'Para la misma cuenta, banco y cantidad de preguntas se evita repetir la combinación completa hasta agotar las disponibles. Un ejercicio individual puede aparecer en varios exámenes. Pulsa «Generar otro examen» para obtener otra selección.', '/planchas-administracion'),
  faq('analysis', '¿Dónde encuentro el análisis de finales de Química Orgánica I?', [
    'análisis de orgánica 1', 'temas frecuentes en el final de química orgánica', 'cómo descargo el informe de qu328', 'patrones de los finales de orgánica', 'qué ejercicios se repiten en química orgánica',
    'análisis pdf de finales', 'cuánto demora el análisis de orgánica', 'dónde sale generar un análisis de todos los exámenes', 'informe de exámenes de quimica organica i', 'resumen de temas de qu328',
  ], 'Abre el ciclo 5, QU328 — Química Orgánica I y «Exámenes finales». Pulsa «Generar un análisis de todos los exámenes». Espera unos 25 segundos y selecciona «Descargar análisis PDF». El informe ya está preparado y sirve para orientar tu repaso.', '/planchas-administracion'),
  faq('remove', '¿Cómo quito un curso de Mi ciclo?', [
    'me equivoqué al elegir materias en mi ciclo', 'cómo desmarco un curso', 'borrar una tarjeta de mi ciclo', 'retirar una materia de mi lista', 'cambiar un curso por otro en mi ciclo',
    'quiero eliminar un curso guardado', 'ya no llevo este curso', 'editar mi selección de materias', 'sacar un curso de mi ciclo', 'quitar una asignatura del semestre',
  ], 'Abre «¿Qué cursos estás llevando?», desmarca el curso que ya no llevas y pulsa «Guardar selección». Puedes marcar otro antes de guardar. Esto cambia tus tarjetas personales y conserva las verificaciones y los permisos de descarga.', '/mi-ciclo'),
  faq('credits', '¿Dónde veo cuántos créditos estoy llevando?', [
    'cómo sumo los créditos de mis cursos', 'total de créditos del semestre', 'cuántos créditos vale una materia', 'ver mi carga académica', 'dónde están los créditos de cada curso',
    'contador de cursos seleccionados', 'cuántos cursos tengo en mi ciclo', 'cómo calculo mis créditos', 'la suma de créditos no coincide', 'créditos de mi ciclo',
  ], 'Debajo del título de Mi ciclo aparecen el número de cursos y la suma de créditos de tu selección. Cada tarjeta muestra los créditos de ese curso. Si falta alguno, revisa tu selección guardada. Es una referencia personal, no una constancia de matrícula.', '/mi-ciclo'),
  faq('shortcuts', '¿Elegir cursos en Mi ciclo desbloquea las planchas?', [
    'seleccionar cursos consume mis cupos', 'mi ciclo me verifica automáticamente', 'puedo mezclar cursos de diferentes ciclos', 'dónde están mis planchas en mi ciclo', 'elegir un curso cuenta como verificación',
    'las tarjetas dan acceso a descargas', 'mi ciclo afecta los dos cursos elegidos', 'puedo agregar materias de años distintos', 'acceso directo a planchas de mis materias', 'tener un curso en mi ciclo me deja reseñar',
  ], 'Mi ciclo organiza tus accesos directos. Puedes combinar cursos de distintos ciclos sin gastar cupos ni verificar tu matrícula. Pulsa «Planchas» en cada tarjeta para ver sus carpetas con los permisos de descarga que ya tengas.', '/mi-ciclo'),
  faq('fixed', '¿Cómo elijo una sección obligatoria en el horario?', [
    'cómo fijo la sección a', 'no quiero que me cambie de sección', 'liberar una sección fija', 'cómo obligo al generador a elegir una sección', 'elegir un grupo específico en el horario',
    'fijar sección', 'cómo quito una sección obligatoria', 'qué significa sin sección fija', 'cómo cambio de sección', 'dónde selecciono la sección b',
  ], 'Selecciona tus cursos y busca «Secciones obligatorias». En el selector del curso elige la sección que quieres conservar. Para permitir que el generador vuelva a elegir, selecciona «Sin sección fija» y genera otra vez.', '/armar-horario'),
  faq('conflict', '¿Qué hago si hay cruces en mi horario?', [
    'mis clases se superponen', 'no se encontraron horarios posibles', 'dos secciones obligatorias se cruzan', 'me chocan dos cursos', 'cómo evito traslapes',
    'el generador no encuentra combinaciones', 'cómo arreglo un cruce de laboratorio', 'tengo clases a la misma hora', 'no me genera ningún horario', 'horarios incompatibles entre materias',
  ], 'Revisa los días y horas de los cursos que coinciden. Si fijaste secciones, prueba cambiar una o elegir «Sin sección fija». Vuelve a generar. Si sigue sin haber una combinación viable, prueba retirar un curso de la simulación.', '/armar-horario'),
  faq('image', '¿Cómo descargo una imagen de mi horario?', [
    'quiero exportar el horario a png', 'cómo guardo una foto del horario', 'dónde queda la imagen semanal', 'descargar horario en el celular', 'quiero compartir mi horario como imagen',
    'cómo bajo la vista semanal', 'guardar el horario en descargas', 'dónde está ver imagen semanal', 'puedo sacar una captura de mi horario', 'ver mi horario en formato imagen',
  ], 'En los horarios generados elige la opción que te guste, pulsa «Ver imagen semanal» y después «Descargar imagen». Busca el PNG en las descargas del navegador. Para conservar también el horario en tu cuenta, pulsa «Guardar horario».', '/armar-horario'),
  faq('options', '¿Cómo se eligen las opciones de horario?', [
    'por qué solo aparecen tres horarios', 'solo veo una combinación de horario', 'cómo se ordenan los horarios', 'qué significa tiempo perdido', 'el horario considera laboratorios',
    'cuántas opciones de horario genera', 'puedo separar teoría y práctica del horario', 'qué criterios usa el generador de horarios', 'cómo comparo horarios posibles', 'el horario toma en cuenta los huecos',
  ], 'El generador compara hasta tres combinaciones considerando cruces, tiempo perdido entre clases y días de asistencia. Elige una sección completa por curso con sus bloques de teoría, práctica o laboratorio. Puede haber menos opciones según los cursos y secciones elegidos.', '/armar-horario'),
  faq('privacy', '¿Cómo desactivo las estadísticas de actividad?', [
    'no quiero participar en estadísticas', 'dónde cambio mis preferencias de privacidad', 'desactivar seguimiento de navegación', 'qué actividad registra la página', 'cómo dejo de compartir estadísticas',
    'se registra lo que hago en fiqt', 'quitar tracking de la página', 'privacidad de mi cuenta', 'no quiero que registren mi navegación', 'dónde están los ajustes de estadísticas',
  ], 'Abre «Privacidad y estadísticas» y cambia tu preferencia de participación en ese navegador. Si usas otro navegador revisa allí también la opción. Los registros necesarios para gestionar reseñas, verificaciones y aportes se mantienen.', '/privacidad'),
  faq('feedback', '¿Cómo envío una duda que RIGOBERTO no resolvió?', [
    'cómo aviso que el bot se equivocó', 'no me sirvió la respuesta', 'cómo reporto una respuesta incorrecta', 'quiero sugerir una pregunta al bot', 'quién revisa mis dudas',
    'cómo contacto al dueño por una duda del asistente', 'se guarda toda la conversación del bot', 'cómo mando una duda a revisión', 'cómo mejora rigoberto', 'qué pasa si envío mi pregunta',
  ], 'Debajo de la respuesta pulsa «¿No te sirvió? Enviar duda a revisión». Comprueba que tu pregunta no incluya información personal y confirma con «Enviar esta duda». El propietario recibe esa pregunta para mejorar el asistente. Evita enviar contraseñas y comprobantes.', '/privacidad'),
];

export function mergeKnowledge(overrides: Entry[]) {
  const knowledge = new Map(starter.map(item => [item.id, item]));
  for (const entry of overrides) knowledge.set(entry.id, entry);
  return [...knowledge.values()];
}
