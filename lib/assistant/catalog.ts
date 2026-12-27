import { syllabusSummaries } from './syllabusSummaries';

// Public course metadata from the FIQT catalog. The last two groups are not semesters.
// Keep stable course codes as training ids so owner edits survive catalog refreshes.
export const sections = [
  { id: 1, name: 'Primer ciclo', number: 1 },
  { id: 2, name: 'Segundo ciclo', number: 2 },
  { id: 3, name: 'Tercer ciclo', number: 3 },
  { id: 4, name: 'Cuarto ciclo', number: 4 },
  { id: 5, name: 'Quinto ciclo', number: 5 },
  { id: 6, name: 'Sexto ciclo', number: 6 },
  { id: 7, name: 'Séptimo ciclo', number: 7 },
  { id: 8, name: 'Octavo ciclo', number: 8 },
  { id: 9, name: 'Noveno ciclo', number: 9 },
  { id: 10, name: 'Décimo ciclo', number: 10 },
  { id: 22, name: 'Cursos electivos', number: null },
  { id: 23, name: 'Cursos complementarios', number: null },
];

type CourseRow = [code: string, name: string, shortName: string, credits: number, id: string, sectionId: number];
const rows: CourseRow[] = [
  ['BDI01', 'Dibujo en Ingeniería I', 'Dibujo 1', 2, '8bd1c7a2-f5a1-4059-b621-b942fd529341', 1],
  ['BDI02', 'Dibujo en Ingeniería II', 'Dibujo 2', 3, 'db7610d4-6a91-4e41-a513-63e8861d190a', 2],
  ['BEF01', 'Ética y Filosofía Política', 'Ética', 2, 'f6c1ad74-6137-442c-9dd0-56372c305006', 3],
  ['BEG01', 'Economía General', 'Economía gral', 3, '12f88c86-4e02-46ff-90ca-e1d084540993', 3],
  ['BFI01', 'Física I', 'Física 1', 5, '5d448bf9-7246-4153-890e-c57283f0a254', 1],
  ['BFI02', 'Física II', 'Física 2', 5, '151958aa-e54c-4076-adcc-5d5f4e606c6f', 2],
  ['BFI03', 'Física III', 'Física 3', 5, '3f95a361-3295-4e1a-986c-75dd9c3c7c53', 3],
  ['BFI04', 'Tópicos Especiales en Física', 'Tópicos de Física', 3, '57b81a2c-a120-4e0e-895d-703069f116ac', 4],
  ['BIC01', 'Introducción a la Computación', 'Intro a la computación', 2, 'b86427e9-02eb-47f3-b295-a2f20ab9b47c', 3],
  ['BMA01', 'Cálculo Diferencial', 'Cálculo 1', 5, '56612cf8-6333-459b-8069-22da73b4a0c4', 1],
  ['BMA02', 'Cálculo Integral', 'Cálculo 2', 5, 'd0163a21-6c02-4272-9b22-7e16d8840190', 2],
  ['BMA03', 'Álgebra Lineal', 'Álgebra', 4, '352db4da-95b3-4b9a-93ea-62f508e98877', 1],
  ['BMA04', 'Matemáticas Básicas', 'Mate básica', 4, '89b2a1c4-b4f1-4368-bfe1-2ec5d2bc8b6c', 2],
  ['BMA05', 'Matemática Superior I', 'Mate superior 1', 4, '43d6312d-a66a-4cda-9906-25e023040995', 3],
  ['BMA06', 'Matemática Superior II', 'Mate superior 2', 4, '4a8516cd-d876-4728-9223-370fbd4f0dcb', 4],
  ['BQU01', 'Química I', 'Química 1', 5, '49d71677-0dd1-4f75-a51d-79645ca6a1ca', 1],
  ['BQU02', 'Química II', 'Química 2', 5, '14f5df43-5e4c-45af-97ce-b7fbaddb63a8', 2],
  ['BRC01', 'Redacción y Comunicación', 'Redacción', 2, '37b8c08f-9d8d-4a93-b704-289eacb3723d', 1],
  ['BRN01', 'Realidad Nacional, Constitución y Derechos Humanos', 'Realidad nacional', 3, 'dcc87373-8a96-4874-affb-d354e9d3bca9', 6],
  ['EC618', 'Mecánica y Resistencia de los Materiales', 'Resistencia de materiales', 3, 'efecb036-adf9-4016-ab5e-7b07627f0fa4', 6],
  ['EE103', 'Circuitos e Instalaciones Eléctricas Industriales', 'Circuitos eléctricos', 3, '0bbe494e-6b5f-483d-a1d7-6c6bc139ff1b', 6],
  ['EP308', 'Economía y Organización de la Empresa', 'Economía de la empresa', 3, '46b6243c-d7a7-44fb-8f5b-2cf5ab8acce9', 4],
  ['EP818', 'Costos y Presupuestos', 'Costos', 3, '3ba11945-7fc2-486a-8e95-05d931b35333', 8],
  ['MA613', 'Estadística Aplicada', 'Estadística', 4, 'ecdcbec0-baaf-4201-8281-5b66d0cdae0b', 4],
  ['MA713', 'Programación Digital', 'Programación', 3, 'c742eb94-65c2-48f5-a5bc-54fa6695701b', 4],
  ['PA113', 'Ingeniería de Métodos I', 'Ingeniería de métodos 1', 4, '711dc481-ca18-46ff-ae1f-7b6389f3efbf', 7],
  ['PA136', 'Planeamiento y Control de la Producción', 'Planeamiento de producción', 4, '9129ae76-7df4-4cd5-830a-b52733b29518', 10],
  ['PA425', 'Diseño y Evaluación de Proyectos', 'Evaluación de proyectos', 4, '312d31c8-0bb1-40cf-b95e-ea3588af7d15', 23],
  ['PA515', 'Mercadotecnia', 'Marketing', 2, 'dfe98482-7703-400f-9979-580d4455ae75', 23],
  ['PA714', 'Investigación de Operaciones I', 'Investigación operativa 1', 3, '9a43dbf4-d6a4-46f4-a30e-2b918d0adb67', 7],
  ['PI111', 'Balance de Materia y Energía', 'Balance de materia', 3, '7c7c9609-767d-4183-860c-aabfcd080bcb', 5],
  ['PI135', 'Laboratorio de Operaciones Unitarias I', 'Lab de operaciones 1', 2, '10dd3399-d0b2-4e9d-9d09-0ad8d29c79de', 9],
  ['PI136', 'Laboratorio de Operaciones Unitarias II', 'Lab de operaciones 2', 2, 'a4255845-bad9-4111-b24c-563dfc18fa33', 10],
  ['PI140', 'Fenómenos de Transporte', 'Fenómenos', 3, '7e0ce7bc-fef5-48ce-8e14-cde0d31e0f36', 6],
  ['PI142', 'Transferencia de Cantidad de Movimiento', 'Cantidad de movimiento', 3, '6b746f6b-ce38-4019-8120-10c59e07849f', 7],
  ['PI143', 'Transferencia de Calor', 'Transporte de calor', 3, '630a5d61-5f83-4a8a-8d15-a2d17bbf01f6', 8],
  ['PI144', 'Transferencia de Masa', 'Transferencia de masa 1', 3, '49046a61-7db4-4bc9-b91d-a34ae38b405d', 8],
  ['PI146', 'Operaciones en Ingeniería Química I', 'Operaciones 1', 3, 'f5a07a8f-3bec-43e5-80b6-0b2df2d3d913', 8],
  ['PI147', 'Transferencia de Masa II', 'Transferencia de masa 2', 3, 'fdecc930-7480-4605-86e9-f4c6226fd807', 22],
  ['PI216', 'Termodinámica para Ingeniería Química I', 'Termo 1', 3, '1583e2c9-17a8-4216-a3fb-bfb751834e45', 6],
  ['PI217', 'Termodinámica para Ingeniería Química II', 'Termo 2', 3, '7d516f0c-0aa9-4d0b-bddb-73c2692399a0', 7],
  ['PI225', 'Cinética Química y Diseño de Reactores I', 'Reactores 1', 3, 'b4d9684a-a11f-40b5-b3e1-d1228818b44c', 8],
  ['PI226', 'Cinética Química y Diseño de Reactores II', 'Reactores 2', 3, '0a7d4ab8-e530-4e7b-b71b-dd48c5be88ee', 22],
  ['PI318', 'Industria de los Procesos Químicos', 'Industria de procesos', 5, '81b9a490-b6db-45d5-a052-5fba2fd61b7b', 7],
  ['PI322', 'Electroquímica Industrial', 'Electroquímica', 3, '6ec2375e-1d0a-477a-b43a-a698203fc181', 22],
  ['PI345', 'Aceites y Grasas', 'Grasas y aceites', 2, '0f37d3bd-dd73-4fd4-aec7-7d037341a6e5', 22],
  ['PI356', 'Tratamiento de Agua Industrial', 'Tratamiento de agua', 3, 'e8601f71-d6be-460b-954b-09bc0cbdcc55', 22],
  ['PI365', 'Polímeros I', 'Polímeros 1', 3, 'c9c336af-3e91-4499-b90f-08313b23bbe0', 9],
  ['PI366', 'Polímeros II', 'Polímeros 2', 3, '5aa244d2-e3a4-49a7-a69a-a90404fb4673', 22],
  ['PI376', 'Diseño, Selección y Mantenimiento de Equipos', 'Mantenimiento de equipos', 3, 'd64727b2-36f1-4752-a03c-f53fcc72c372', 22],
  ['PI381', 'Conservación de Energía', 'Conservación de la energía', 3, 'f5305a02-f567-402c-b36c-da5550a3218f', 22],
  ['PI415', 'Instrumentos de Control', 'Instrumentación', 3, '8bfe8974-354e-4b95-88e6-4a569ae36a69', 9],
  ['PI426', 'Simulación y Control de Procesos', 'Simulación de procesos', 4, 'd9a2803b-07e3-427e-b04d-3c27949a7cee', 10],
  ['PI475', 'Procesos de Refinación de Petróleo y Gas', 'Refinación de petróleo', 4, 'ee1f767d-1b4d-4230-9eea-b4839df0c221', 22],
  ['PI510', 'Economía de Procesos', 'Economía procesos', 3, '24fd950e-ae83-4c97-9299-d3161ab3a215', 9],
  ['PI514', 'Ciencias de los Materiales', 'Ciencia de materiales', 2, 'c44ce1a1-1a7e-467f-9574-9b6b8153aeea', 7],
  ['PI515', 'Corrosión I', 'Corrosión 1', 3, '8ba9f64a-522e-4a67-9a59-6cc539a33870', 22],
  ['PI520', 'Recursos Químicos en la Biodiversidad', 'Biodiversidad', 3, '95bc9f5c-1af0-47b6-9c20-f75d54e5e07b', 7],
  ['PI521', 'Introducción a la Bioingeniería', 'Bioingeniería', 3, 'a9b064ae-0d93-407a-9228-96fc014e52c0', 8],
  ['PI524', 'Métodos Numéricos para Ingeniería Química', 'Métodos numéricos', 4, '9124306b-6d79-4de2-b66b-fd35b325bb62', 5],
  ['PI525', 'Diseño de Plantas', 'Diseño de planta', 4, 'b3cdfe84-550b-4abc-89d6-0ca8f141e2b1', 10],
  ['PI535', 'Química de los Alimentos', 'Alimentos', 3, '7cc45b1f-3cb4-4036-8026-eb00099e9fc8', 22],
  ['PI555', 'Seguridad en Procesos Químicos Industriales', 'Seguridad de procesos', 3, '9d66cff8-7e71-4df3-a8f6-7a2c88921bbb', 9],
  ['PI721', 'Bioquímica y Microbiología', 'Bioquímica', 3, '99646553-0840-49f1-8d44-808fb585e576', 22],
  ['PI722', 'Procesos Bioquímicos', 'Bioprocesos', 3, 'a4e282dc-b636-471f-91d2-cfbe7b726a3d', 22],
  ['PI823', 'Combustión y Combustibles en Industrias de Procesos', 'Combustión', 3, '44268cdf-74d5-44f5-9748-fec940f773d3', 22],
  ['PI824', 'Gas Natural y Condensados', 'Gas natural', 4, 'ff4e095a-246e-40a9-a76f-3294d19e6c84', 22],
  ['PI826', 'Tratamiento de Efluentes Industriales', 'Efluentes', 3, '87f482d0-0873-4aa7-b304-ebe5b8681420', 22],
  ['PI828', 'Tratamiento de Residuos Sólidos', 'Residuos sólidos', 3, 'f33f4814-663c-4c59-94ec-9bbc33b97e9c', 22],
  ['PI830', 'Aceites y Lubricantes', 'Lubricantes', 4, '46c2a125-b320-4428-ba81-049c17c32bbd', 23],
  ['PI911', 'Gestión Tecnológica y Empresarial', 'Gestión empresarial', 4, '1321e357-be22-47f2-8ef0-5c7e6eacde6c', 9],
  ['PI913', 'Control Estadístico de Procesos', 'Control estadístico', 3, '81f4430e-4032-4484-92bd-c7f1bd5e6d68', 22],
  ['PI914', 'Introducción a la Gestión Ambiental', 'Gestión ambiental', 3, 'affcc855-7c62-499f-b5e3-db562a010ae2', 23],
  ['QT714', 'Taller de Proyecto de Investigación', 'Taller de proyecto', 2, 'da056897-5d1e-4281-8266-10575fb5ee69', 9],
  ['QT715', 'Taller de Investigación', 'Taller de invest', 2, '0f9bee19-66e7-4106-85ae-9dbbe8134cc0', 10],
  ['QU216', 'Química Inorgánica', 'Inorgánica', 5, '5d53aa97-5f26-4424-9532-86816eb6b4a5', 3],
  ['QU328', 'Química Orgánica I', 'Orgánica 1', 5, 'd0d588a3-9e52-4531-8e9a-75442c6f503e', 5],
  ['QU338', 'Química Orgánica II', 'Orgánica 2', 5, '047b5906-663b-4998-95da-f7e0900e0a96', 6],
  ['QU427', 'Fisicoquímica I', 'Fisicoquímica 1', 5, 'd97e67a8-2023-4262-ac06-a44e25279803', 4],
  ['QU428', 'Fisicoquímica II', 'Fisicoquímica 2', 5, 'ed031e3c-ade5-4528-9d60-cf8d38c1604d', 5],
  ['QU518', 'Análisis Químico', 'Analítica', 4, '18d1df14-ae0d-4902-a120-e56abca2f16e', 5],
  ['QU565', 'Análisis Químico Instrumental I', 'Instrumental 1', 5, 'd6b33796-16ee-43c8-85cf-28d8ca3f93ef', 23],
];

export const courses = rows.map(([code, name, shortName, credits, id, sectionId]) => ({
  code, name, shortName, credits, sectionId, path: `/cursos/${id}` as const,
}));

type CatalogPath = `/cursos/${string}` | `/ciclos/${number}`;
export const catalogLinks: Record<CatalogPath, string> = {};
for (const section of sections) catalogLinks[`/ciclos/${section.id}`] = section.name;
for (const course of courses) catalogLinks[course.path] = course.code + ' · ' + course.name;

export const courseAnswers = courses.map(({code, name, shortName, credits, path, sectionId}) => {
  const section = sections.find(item => item.id === sectionId)!;
  const summary = syllabusSummaries[code];
  const description = summary
    ? summary + ' En la ficha, pulsa «Ver sílabo del curso» para consultar el documento completo.'
    : 'Aún no tengo el sílabo de este curso para confirmar su temario. Puedes consultar los docentes y el material disponible en la ficha.';
  return {
    id: 'course-' + code,
    question: `¿En qué sección está ${name} y cuántos créditos tiene?`,
    aliases: [
      code, name, shortName,
      `qué curso es ${code}`, `nombre de la asignatura ${code}`,
      `cuántos créditos tiene ${name}`, `créditos de ${code}`, `cuánto vale ${shortName} en créditos`,
      `código de ${name}`, `cuál es la clave de ${shortName}`,
      `de qué ciclo es ${code}`, `en qué ciclo se lleva ${name}`, `ciclo de ${shortName}`,
      `abrir ficha de ${code}`, `dónde encuentro ${name}`, `ubicar ${shortName} en la malla`,
      `ver profesores de ${code}`, `quién dicta ${shortName}`, `docentes de ${name}`, `material de ${code}`,
      `cuántos créditos tiene ${code}`, `cuántos créditos tiene ${shortName}`, `en qué ciclo está ${name}`,
      `código de ${shortName}`, `qué significa ${code} en mi horario`, `cómo llego a ${name} desde la ruta`,
      `profesores de ${name}`, `sílabos y materiales de ${shortName}`, `ficha docente de ${code}`, `dónde veo el sílabo de ${code}`,
    ],
    answer: `${code} — ${name} figura en «${section.name}» y tiene ${credits} créditos.\n\n${description}`,
    path, enabled: true,
  };
});

export const sectionAnswers = sections.map(({id, name, number}) => {
  const group = courses.filter(course => course.sectionId === id);
  const label = name.toLowerCase();
  const short = number ? 'ciclo ' + number : label.replace('cursos ', '');
  const total = group.reduce((sum, course) => sum + course.credits, 0);
  const listing = group.map(c => c.code + ' · ' + c.name + ' (' + c.credits + ')').join('\n');
  return {
    id: 'section-' + id,
    question: '¿Qué asignaturas aparecen en «' + name + '»?',
    aliases: [
      label, short, `ver ${label}`, `abrir ${short}`, `lista de materias de ${short}`,
      `qué cursos hay en ${label}`, `asignaturas de ${label}`, `cuántas materias hay en ${short}`,
      `qué puedo llevar en ${short}`, `qué cursos llevo en ${short}`, `créditos de ${short}`,
      `cuántos créditos suman las materias de ${label}`, `carga de ${short}`, `malla de ${label}`,
      `códigos de ${short}`, `nombres de las asignaturas de ${short}`, `materias y créditos de ${label}`,
      `dónde encuentro ${short}`, `qué cursos hay en ${short}`, `fichas de ${short}`,
      `qué materias corresponden a ${label}`, `cuántos cursos tiene la sección ${label}`,
      `ver los códigos de ${label}`, `créditos por materia de ${short}`, `qué incluye ${short}`,
      `qué asignaturas puedo consultar en ${short}`, `cuál es la lista completa de ${label}`,
      `cómo llego a ${short} en la ruta académica`, `nombre y código de cada curso de ${short}`, `explorar ${label} en la malla`,
    ],
    answer: `${name} reúne ${group.length} cursos en el catálogo. ${number ? 'Suman ' + total + ' créditos.' : 'Son opciones de la malla. Consulta tu plan para saber cuáles te corresponden.'} Los créditos de cada curso van entre paréntesis.\n\n${listing}`,
    path: `/ciclos/${id}` as const, enabled: true,
  };
});
