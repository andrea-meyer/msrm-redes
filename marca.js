// =========================================================================
// CONTENIDO DE LA MARCA · DRA. ROMERO MEYER (editable)
// =========================================================================
// Todo lo que la app sabe de la doctora: datos, forma de hablar, temas,
// textos de ejemplo, hashtags y estilo de fotos. Gemini lo usa para escribir.
//
// Para editar:
// - Respetar comas y comillas. Cada elemento de una lista termina en coma.
// - Los "id" no llevan espacios ni tildes.
// - En los títulos, **palabra** es lo que sale en letra serif y en color.
// - Los textos de ejemplo tiene que revisarlos la doctora antes de publicar.
// =========================================================================

window.MSRM_MARCA = {
  nombre: 'Dra. María Silvia Romero Meyer',
  corto: 'Dra. Romero Meyer',
  especialidad: 'Ginecología, obstetricia y sexología clínica',

  // Datos que aparecen en las piezas. Se pueden cambiar en cada celular desde "Mis datos".
  datos: {
    direccion: 'Espora 43, Ramos Mejía',
    horario: 'Lunes de 13:30 a 16:30 h',
    matricula: 'MP 331522 | MN 106043'
  },

  voz: [
    'Español rioplatense, con voseo (consultá, animate, podés).',
    'Cálida, cercana y clara. Habla una médica con experiencia, sin tono de reto ni de alarma.',
    'Sin tabúes y sin juicios. Nombra el cuerpo y la sexualidad con palabras correctas y respeto.',
    'Inclusiva: contempla distintas edades, cuerpos, orientaciones y formas de vincularse.',
    'Frases cortas. Si usa un término médico, lo explica en pocas palabras.',
    'Emojis con moderación (máximo 3 en todo el texto). Preferir 🌸 🌿 💗 💬 📍 📅.'
  ],

  // Límites de contenido médico. No sacar.
  cuidados: [
    'No diagnosticar, no indicar medicamentos ni dosis, no prometer resultados.',
    'No inventar estadísticas, estudios, fechas, precios, coberturas ni datos de la doctora.',
    'Solo información con consenso médico. Ante la duda, decirlo de forma general e invitar a consultar.',
    'Aclarar que cada caso es distinto cuando el tema lo pida. La publicación no reemplaza la consulta.',
    'No nombrar hospitales ni otros lugares de trabajo, y no decir que atiende en un hospital: el único lugar que se menciona es Consultorios de la Pérgola.',
    'No contar casos de pacientes ni inventar testimonios.',
    'Nada explícito ni con doble sentido: tiene que poder publicarse en Instagram.'
  ],

  hechos: [
    'Médica egresada de la Universidad de Buenos Aires, con más de 20 años de trayectoria.',
    'Se dedica a ginecología, obstetricia y sexología clínica.',
    'Hizo la residencia completa en tocoginecología, con formación en embarazo de alto riesgo.',
    'Tiene capacitación en terapia cognitiva. Es un complemento: mencionarla solo si ayuda al tema (ansiedad, autoexigencia, miedos, hábitos).',
    'Atiende en Consultorios de la Pérgola, Espora 43, Ramos Mejía, Buenos Aires.',
    'En La Pérgola también atiende consultas y controles de embarazo.',
    'La Pérgola es solo consultorio, no una clínica: ahí no se hacen partos, internaciones ni guardia. En temas de obstetricia, informar e invitar a consultar, sin ofrecer partos ni decir dónde atiende partos.',
    'Los turnos de La Pérgola y las recetas se piden desde el link de la bio de Instagram, no por mensaje directo.',
    'Atención empática, inclusiva y basada en la evidencia científica.'
  ],

  // En cada publicación van 5 como máximo: estos 2 y 3 del tema ("tags" en cada tema).
  hashtagsFijos: ['#DraRomeroMeyer', '#RamosMejía'],
  hashtagsSugeridos: [
    '#SaludDeLaMujer', '#SaludSexual', '#Ginecóloga', '#Sexóloga', '#EducaciónSexual',
    '#TerapiaCognitivaConductual', '#Bienestar', '#Prevención', '#Menopausia', '#Anticoncepción',
    '#SaludMental', '#Obstetricia', '#Embarazo', '#Posparto', '#Ginecología', '#SexologíaClínica', '#ZonaOeste', '#BuenosAires'
  ],

  cierres: [
    'Pedí tu turno desde el link de la bio 📅',
    'Si te pasa, consultá. Hablarlo es el primer paso 💬',
    'Guardá esta publicación y compartila con quien la necesite 🌸'
  ]
};

// -------------------------------------------------------------------------
// ÁREAS Y TEMAS → primera pantalla
// - diseno / tono: con qué diseño arranca (floral, puntos, frase, arco, entera, tarjeta)
//   y qué color (salvia, crema, rosa, verde).
// - "mas": temas sugeridos sin texto de ejemplo (los escribe Gemini). Se pueden sumar o sacar.
// - Cada tema trae textos de ejemplo, que se pueden usar sin Gemini.
// -------------------------------------------------------------------------
window.MSRM_AREAS = [
  { id: 'gineco', tags: ['#Ginecología', '#SaludDeLaMujer', '#Prevención'], label: 'Ginecología', diseno: 'floral', tono: 'salvia',
    escenas: ['Flores rosadas y hojas verdes sobre una mesa clara con luz de ventana', 'Mujer adulta sonriendo junto a una ventana, luz suave', 'Agenda abierta, taza de té y una flor sobre lino'],
    mas: ['Climaterio', 'Ansiedad en el climaterio', 'Dormir mejor en el climaterio', 'Endometriosis', 'Ovario poliquístico', 'Infecciones vaginales', 'Infecciones de transmisión sexual', 'Salud mamaria', 'Miomas', 'Sangrado irregular', 'DIU e implante', 'Vacuna contra el HPV', 'Suelo pélvico', 'Incontinencia urinaria', 'Salud ósea', 'Adolescencia'],
    temas: [
      { id: 'control', tags: ['#Ginecología', '#ControlGinecológico', '#Prevención'], label: 'Control anual', titulo: 'Tu control anual **también es cuidarte**', bajada: 'Una vez al año, aunque te sientas bien.',
        puntos: ['Revisar tu salud ginecológica', 'Ver qué estudios te corresponden', 'Hacer todas tus preguntas'],
        copy: 'El control ginecológico no es solo para cuando algo molesta 🌿\n\nEs un espacio para revisar cómo estás, ver qué estudios te corresponden según tu edad y tu historia, y preguntar todo lo que quieras.\n\n¿Hace cuánto que no te hacés un control? Pedí tu turno desde el link de la bio 📅' },
      { id: 'pap', tags: ['#PAP', '#HPV', '#Prevención'], label: 'PAP y HPV', titulo: 'PAP y HPV: **prevenir** es simple', bajada: 'Un control a tiempo hace la diferencia.',
        puntos: ['El HPV es muy frecuente', 'Casi siempre no da síntomas', 'El PAP y el test de HPV ayudan a detectar a tiempo'],
        copy: 'El HPV es un virus muy frecuente y la mayoría de las veces no da síntomas. Por eso los controles son tan importantes.\n\nEl PAP y el test de HPV permiten detectar lesiones a tiempo, antes de que se conviertan en un problema mayor. Cuál te corresponde y cada cuánto depende de tu edad y de tu historia.\n\nConsultá y lo vemos juntas 🌸' },
      { id: 'anticoncepcion', tags: ['#Anticoncepción', '#SaludSexual', '#Ginecología'], label: 'Anticoncepción', titulo: 'El mejor método es **el que va con vos**', bajada: 'Informarte también es elegir.',
        puntos: ['Tu salud y tus antecedentes', 'Tu momento y tus planes', 'Tu comodidad en el día a día'],
        copy: 'No hay un método anticonceptivo ideal para todas las personas. Hay uno que va mejor con tu salud, tu momento y tus planes.\n\nEn la consulta repasamos las opciones, cómo funciona cada una y qué esperar. Y recordá: el preservativo es el que además protege de infecciones de transmisión sexual.\n\n¿Tenés dudas? Escribime 💬' },
      { id: 'menopausia', tags: ['#Menopausia', '#Climaterio', '#Ginecología'], label: 'Menopausia', titulo: 'Menopausia: una etapa, **no un final**', bajada: 'Hay mucho para hacer por tu bienestar.',
        puntos: ['Calores y cambios en el sueño', 'Cambios en el ánimo', 'Sequedad y molestias íntimas'],
        copy: 'La menopausia se vive de maneras muy distintas 🌿\n\nCalores, cambios en el sueño, en el ánimo o en la sexualidad: no hace falta atravesarlos en silencio.\n\nHay opciones para sentirte mejor, y se eligen según tu salud y lo que necesitás.\n\nSi estás en esta etapa, consultá 💬' },
      { id: 'dolor-menstrual', tags: ['#DolorMenstrual', '#Menstruación', '#Ginecología'], label: 'Dolor menstrual', titulo: 'Si te frena el día, **no es normal**', bajada: 'El dolor menstrual intenso se consulta.',
        puntos: ['Te impide hacer tu rutina', 'No cede o es cada vez más fuerte', 'También aparece fuera del período'],
        copy: 'Nos enseñaron que menstruar duele y hay que aguantar. Pero un dolor que te impide trabajar, estudiar o descansar merece una consulta.\n\nPuede tener distintas causas y es importante buscarlas.\n\nNo lo naturalices. Hablarlo es el primer paso 💗' }
    ] },
  { id: 'obstetricia', tags: ['#Obstetricia', '#Embarazo', '#SaludDeLaMujer'], label: 'Obstetricia', diseno: 'puntos', tono: 'crema',
    escenas: ['Mujer adulta embarazada con vestido de lino junto a una ventana, manos sobre la panza', 'Escarpines tejidos y flores rosadas sobre lino claro', 'Cuaderno abierto, vaso de agua y una rama verde sobre una mesa clara'],
    mas: ['Primer trimestre', 'Segundo trimestre', 'Tercer trimestre', 'Ecografías del embarazo', 'Alimentación en el embarazo', 'Actividad física en el embarazo', 'Vacunas en el embarazo', 'Náuseas y malestares', 'Presión alta en el embarazo', 'Diabetes gestacional', 'Embarazo después de los 35', 'Pérdida de un embarazo', 'Prepararse para el parto', 'Parto y cesárea', 'Parto respetado', 'Lactancia', 'Ansiedad en el embarazo', 'Miedo al parto', 'Emociones en el posparto', 'Anticoncepción después del parto', 'Sexualidad en el embarazo'],
    temas: [
      { id: 'buscar-embarazo', tags: ['#BuscandoUnEmbarazo', '#Embarazo', '#Obstetricia'], label: 'Buscar un embarazo', titulo: '¿Pensando en **un embarazo**?', bajada: 'La primera consulta puede ser antes.',
        puntos: ['Revisar tu salud y tus antecedentes', 'Ver estudios y vacunas', 'Consultar por el ácido fólico'],
        copy: 'Si estás pensando en un embarazo, podés consultar antes de empezar a buscarlo 🌿\n\nEs un buen momento para revisar tu salud y tus antecedentes, ver qué estudios y vacunas te corresponden, contar qué medicación tomás y preguntar por el ácido fólico.\n\nCada historia es distinta. Consultá y lo vemos juntas 💬' },
      { id: 'control-embarazo', tags: ['#Embarazo', '#ControlPrenatal', '#Obstetricia'], label: 'Control del embarazo', titulo: 'Controles que **acompañan** tu embarazo', bajada: 'Mejor si empiezan temprano.',
        puntos: ['Seguir tu salud y la del bebé', 'Hacer los estudios de cada etapa', 'Hablar de dudas y emociones'],
        copy: 'Los controles del embarazo permiten seguir tu salud y la del bebé, y detectar a tiempo lo que necesite atención.\n\nLo ideal es empezar apenas sabés que estás embarazada. Cada cuánto y con qué estudios depende de la etapa y de tu historia.\n\nTambién son un espacio para preguntar todo. Anotá tus dudas y traelas 🌸' },
      { id: 'alarma-embarazo', tags: ['#Embarazo', '#Embarazadas', '#Obstetricia'], label: 'Signos de alarma', titulo: 'En el embarazo, **no esperes** si notás esto', bajada: 'Ante estos signos, andá a la guardia.',
        puntos: ['Sangrado o pérdida de líquido', 'Dolor de cabeza fuerte o visión borrosa', 'Fiebre o dolor intenso', 'El bebé se mueve menos'],
        copy: 'Signos de alarma en el embarazo que necesitan atención en el momento:\n\n• Sangrado o pérdida de líquido\n• Dolor de cabeza fuerte, visión borrosa o hinchazón repentina\n• Fiebre o dolor intenso en la panza\n• Contracciones regulares antes de término\n• Sentir que el bebé se mueve menos\n\nSi aparece alguno, no esperes una respuesta por mensaje: andá a la guardia. Ante la duda, siempre es mejor consultar.\n\nGuardá esta publicación y compartila con quien la necesite 🌸' },
      { id: 'posparto', tags: ['#Posparto', '#Puerperio', '#Obstetricia'], label: 'Posparto', titulo: 'En el posparto, **vos también** importás', bajada: 'Tu cuerpo y tus emociones necesitan cuidado.',
        puntos: ['No saltees tu control', 'Pedí y aceptá ayuda', 'Contá cómo te sentís'],
        copy: 'Después del parto, las miradas suelen ir al bebé. Pero vos también necesitás cuidado 💗\n\nEl control posparto sirve para ver cómo se recupera tu cuerpo, hablar de lactancia y anticoncepción, y contar cómo te sentís.\n\nEstar sensible los primeros días es frecuente. Si la tristeza o la angustia siguen, son muy intensas o te asustan, pedí ayuda enseguida. No tenés que atravesarlo sola.' }
    ] },
  { id: 'sexo', tags: ['#SexologíaClínica', '#SaludSexual', '#Bienestar'], label: 'Sexología', diseno: 'arco', tono: 'rosa',
    escenas: ['Pareja adulta tomada de la mano, plano cercano de las manos, luz cálida', 'Sábanas de lino claro con una rama de flores rosadas', 'Dos tazas de café y flores en una mesa, luz de mañana'],
    mas: ['Sexualidad en el climaterio', 'Orgasmo', 'Sequedad y lubricación', 'Vaginismo', 'Sexualidad después del parto', 'Autoconocimiento', 'Cuerpo y autoestima', 'Autoexigencia y disfrute', 'Consentimiento', 'Mitos sobre sexualidad', 'Sexualidad en la adultez mayor', 'Diversidad', 'Rutina en la pareja'],
    temas: [
      { id: 'deseo', tags: ['#DeseoSexual', '#SexologíaClínica', '#SaludSexual'], label: 'Deseo', titulo: 'El deseo **cambia**, y está bien', bajada: 'Entenderlo es empezar a cuidarlo.',
        puntos: ['Estrés y cansancio', 'Cambios hormonales', 'El vínculo y la comunicación'],
        copy: 'El deseo no es una línea recta. Cambia con el estrés, el cansancio, las hormonas, los vínculos y las etapas de la vida.\n\nQue baje no significa que algo esté roto. Pero si te preocupa o te hace sufrir, se puede trabajar.\n\nLa sexología clínica es un espacio para hablarlo sin juicios 💬' },
      { id: 'dolor-relaciones', tags: ['#DolorEnLasRelaciones', '#SexologíaClínica', '#SaludSexual'], label: 'Dolor en las relaciones', titulo: 'El placer **no debería doler**', bajada: 'Si hay dolor, hay algo para consultar.',
        puntos: ['Es más frecuente de lo que se habla', 'Puede tener causas físicas y emocionales', 'Tiene tratamiento'],
        copy: 'Sentir dolor en las relaciones sexuales es más frecuente de lo que se habla, y muchas personas lo viven en silencio.\n\nPuede tener causas físicas, emocionales o las dos. Por eso ayuda una mirada integral.\n\nNo tenés que acostumbrarte. Consultá 🌸' },
      { id: 'pareja', tags: ['#Pareja', '#SexologíaClínica', '#Comunicación'], label: 'Hablar en pareja', titulo: 'Hablar de sexo **también es intimidad**', bajada: 'Tres ideas para empezar la charla.',
        puntos: ['Elegí un momento tranquilo', 'Hablá de lo que sentís, sin acusar', 'Escuchá con curiosidad'],
        copy: 'Muchas parejas hablan de todo, menos de su sexualidad.\n\nPara empezar: elegí un momento tranquilo, contá lo que sentís sin acusar y escuchá con curiosidad. No hace falta resolver todo en una charla.\n\nSi cuesta, un espacio profesional puede ayudar 💗' },
      { id: 'ansiedad-sexual', tags: ['#Ansiedad', '#SexologíaClínica', '#SaludSexual'], label: 'Ansiedad e intimidad', titulo: 'Cuando la cabeza **no se apaga**', bajada: 'La ansiedad también llega a la intimidad.',
        puntos: ['Ponerle nombre a lo que pasa', 'Volver la atención al cuerpo', 'Bajar la exigencia'],
        copy: 'Ansiedad en la intimidad: ¿te pasa de no poder dejar de pensar?\n\nLa ansiedad y la autoexigencia pueden interferir con el disfrute. Ponerle nombre a lo que pasa, volver la atención al cuerpo y bajar la exigencia son buenos primeros pasos.\n\nY si se repite, se puede trabajar en la consulta, con herramientas de la terapia cognitiva 🌿' },
      { id: 'primera-sexo', tags: ['#Sexología', '#Sexóloga', '#SaludSexual'], label: '¿Qué es la sexología?', titulo: '¿Qué pasa en una consulta de **sexología**?', bajada: 'Se conversa, se escucha y se orienta.',
        puntos: ['Es una charla confidencial', 'Se trabaja a tu ritmo', 'Podés venir sin pareja o en pareja'],
        copy: 'Consultar en sexología genera dudas, y es lógico 🌿\n\nEs una charla confidencial, a tu ritmo y sin juicios. Hablamos de lo que te preocupa, revisamos si hay causas físicas y pensamos juntas cómo seguir. Podés venir sin pareja o en pareja.\n\n¿Te quedó alguna pregunta? Te leo en los mensajes.' }
    ] },
  { id: 'consultorio', tags: ['#Ginecóloga', '#Sexóloga', '#ZonaOeste'], label: 'Consultorio', diseno: 'tarjeta', tono: 'salvia',
    escenas: ['Consultorio luminoso y blanco con una planta y flores rosadas', 'Escritorio ordenado con flores, luz natural'],
    mas: ['Cómo pedir turno', 'Qué traer a la consulta', 'Turnos disponibles', 'Cambio de horario', 'Vacaciones', 'Confidencialidad'],
    temas: [
      { id: 'turnos', tags: ['#Ginecóloga', '#Sexóloga', '#ZonaOeste'], label: 'Turnos y horarios', titulo: 'Ginecología, obstetricia **y sexología**', bajada: 'Pedí tu turno desde el link de la bio.', puntos: ['Control ginecológico', 'Control del embarazo', 'Sexología clínica'],
        copy: 'Turnos de ginecología, obstetricia y sexología en Ramos Mejía 🌸\n\n📍 Espora 43, Ramos Mejía\n📅 Lunes de 13:30 a 16:30 h\n\nControles ginecológicos, consultas de embarazo y sexología clínica, en un espacio de escucha y sin juicios.\n\nPedí tu turno desde el link de la bio.' },
      { id: 'quien-soy', tags: ['#Ginecóloga', '#Obstetra', '#Sexóloga'], label: 'Quién soy', titulo: 'Hola, soy **María Silvia**', bajada: 'Ginecóloga, obstetra y sexóloga clínica.', foto: 'dra-escritorio', diseno: 'arco', puntos: ['Médica de la UBA', 'Más de 20 años de trayectoria', 'Una mirada integral y sin juicios'],
        copy: 'Hola, soy María Silvia Romero Meyer 🌿\n\nSoy médica egresada de la UBA y hace más de 20 años que acompaño la salud de las mujeres. Me formé en ginecología, obstetricia y sexología clínica, y sumé la terapia cognitiva porque creo en una mirada integral: cuerpo, emociones y vínculos.\n\nEn esta cuenta vas a encontrar información clara y sin tabúes. ¿De qué tema te gustaría que hable?' },
      { id: 'primera-consulta', tags: ['#PrimeraConsulta', '#Ginecóloga', '#SaludDeLaMujer'], label: 'Primera consulta', titulo: 'Tu primera consulta, **sin nervios**', bajada: 'Todo se conversa antes.', diseno: 'puntos', puntos: ['Traé tus estudios anteriores', 'Anotá tus dudas', 'Contame qué necesitás, a tu ritmo'],
        copy: '¿Es tu primera consulta ginecológica? Es normal tener un poco de nervios 🌸\n\nTraé tus estudios anteriores si tenés, anotá tus dudas y contame lo que necesites, a tu ritmo. Todo se conversa antes y nada se hace sin tu acuerdo.\n\nTe espero.' }
    ] },
  { id: 'fechas', tags: ['#SaludDeLaMujer', '#Ginecología', '#Prevención'], label: 'Fechas especiales', diseno: 'floral', tono: 'verde',
    escenas: ['Ramo de flores rosadas y hojas verdes sobre fondo salvia', 'Grupo de mujeres adultas de distintas edades sonriendo al aire libre'],
    mas: ['14 de marzo: endometriosis', '28 de mayo: salud de las mujeres', '18 de octubre: menopausia', '25 de noviembre: no más violencia', '1 de diciembre: VIH', 'Día de la Madre', 'Fin de año'],
    temas: [
      { id: '8m', tags: ['#8M', '#DíaDeLaMujer', '#SaludDeLaMujer'], label: '8 de marzo', titulo: 'Tu salud **es un derecho**', bajada: '8 de marzo · Día Internacional de la Mujer', puntos: ['Información clara', 'Atención sin juicios', 'Decisiones propias'],
        copy: '8 de marzo, Día Internacional de la Mujer 💗\n\nCuidar la salud también es un derecho: recibir información clara, atención sin juicios y poder decidir sobre el propio cuerpo.\n\nHoy y todos los días.' },
      { id: 'lactancia-semana', tags: ['#LactanciaMaterna', '#SemanaDeLaLactancia', '#Posparto'], label: '1 al 7 de agosto', titulo: 'Amamantar **también se acompaña**', bajada: '1 al 7 de agosto · Semana Mundial de la Lactancia Materna', puntos: ['Información clara', 'Ayuda a tiempo', 'Apoyo sin juicios'],
        copy: 'Del 1 al 7 de agosto es la Semana Mundial de la Lactancia Materna 🌸\n\nAmamantar no siempre sale fácil desde el primer día. Si hay dolor, grietas o dudas, pedir ayuda a tiempo puede cambiar la experiencia.\n\nCada historia es distinta. Acompañar es informar y sostener, sin culpas ni presiones.\n\n¿Qué te hubiera gustado que te contaran sobre la lactancia? 💬' },
      { id: 'dia-obstetricia', tags: ['#Embarazo', '#Obstetricia', '#DíaDeLaObstetricia'], label: '31 de agosto', titulo: 'Cada embarazo **merece ser acompañado**', bajada: '31 de agosto · Día de la Obstetricia y la Embarazada', puntos: ['Controles desde el comienzo', 'Información para decidir', 'Un trato respetuoso'],
        copy: '31 de agosto, Día de la Obstetricia y la Embarazada 💗\n\nUn saludo a quienes están esperando un bebé y a todo el equipo de salud que las acompaña.\n\nControles desde el comienzo, información clara y un trato respetuoso: eso merece cada embarazo.\n\nCompartilo con una embarazada que quieras 🌿' },
      { id: 'salud-sexual', tags: ['#SaludSexual', '#DíaDeLaSaludSexual', '#SexologíaClínica'], label: '4 de septiembre', titulo: 'La salud sexual **también es salud**', bajada: '4 de septiembre · Día Mundial de la Salud Sexual', puntos: ['Información', 'Respeto', 'Bienestar'],
        copy: '4 de septiembre, Día Mundial de la Salud Sexual 🌸\n\nLa salud sexual no es solo la ausencia de enfermedad. También es bienestar, respeto, información y placer sin culpa.\n\nHablemos más y con menos tabúes.' },
      { id: 'dia-anticoncepcion', tags: ['#Anticoncepción', '#DíaDeLaAnticoncepción', '#SaludSexual'], label: '26 de septiembre', titulo: 'Elegir **también es cuidarte**', bajada: '26 de septiembre · Día Mundial de la Anticoncepción', puntos: ['Conocé las opciones', 'Preguntá todas tus dudas', 'Decidí según tu momento'],
        copy: '26 de septiembre, Día Mundial de la Anticoncepción 🌿\n\nElegir si querés tener hijos, cuándo y cómo cuidarte empieza por tener buena información.\n\nHay distintos métodos y no todos van con todas las personas. Depende de tu salud, tu momento y tus planes. Y recordá: el preservativo es el que además protege de infecciones de transmisión sexual.\n\n¿Tenés dudas? Consultá 💬' },
      { id: 'octubre-rosa', tags: ['#OctubreRosa', '#CáncerDeMama', '#Prevención'], label: '19 de octubre', titulo: 'Octubre rosa: **date un turno**', bajada: 'Mes de concientización sobre el cáncer de mama', puntos: ['Conocé tus mamas', 'Consultá ante cualquier cambio', 'Preguntá cuándo hacer tu mamografía'],
        copy: 'El 19 de octubre es el Día Mundial contra el Cáncer de Mama 💗\n\nDetectarlo a tiempo cambia el pronóstico. Conocé tus mamas, consultá ante cualquier cambio y preguntá desde cuándo te corresponde la mamografía según tu historia.\n\nCompartilo con alguien que quieras.' }
    ] },
  { id: 'frase', tags: ['#Bienestar', '#Autocuidado', '#SaludDeLaMujer'], label: 'Frase', diseno: 'frase', tono: 'crema',
    escenas: ['Rama de flores rosadas sobre papel color crema'],
    mas: ['Autocuidado', 'Amor propio', 'Confianza', 'Descanso', 'Placer sin culpa', 'Nuevos comienzos'],
    temas: [
      { id: 'escuchar', tags: ['#Autocuidado', '#Bienestar', '#SaludDeLaMujer'], label: 'Escuchar tu cuerpo', titulo: 'Escuchar tu cuerpo **es una forma de quererte**', bajada: '', puntos: [], copy: 'Escuchar tu cuerpo es una forma de quererte 🌸\n\n¿Qué te está pidiendo hoy?' },
      { id: 'sin-tabu', tags: ['#SinTabúes', '#SaludSexual', '#Bienestar'], label: 'Sin tabúes', titulo: 'Lo que se nombra **deja de dar miedo**', bajada: '', puntos: [], copy: 'Lo que se nombra deja de dar miedo 🌿\n\nPreguntar, contar y pedir ayuda también es cuidar la salud. Acá podés hacerlo sin juicios.' }
    ] }
];

window.MSRM_FOTOS = [
  { id: 'dra-escritorio', label: 'La doctora', encuadre: { x: 50, y: 30 } },
  { id: 'consultorio-ventana', label: 'Consultorio', encuadre: { x: 30, y: 60 } },
  { id: 'consultorio-escritorio', label: 'Escritorio', encuadre: { x: 50, y: 50 } }
];

// Estilo de las fotos que se piden a Gemini (en inglés: los modelos lo siguen mejor)
window.MSRM_ESTILO_FOTO = {
  base: 'Photorealistic editorial lifestyle photograph for a gynecologist and clinical sexologist. Soft natural window light, airy and calm. ' +
        'Color palette: sage green, off-white, blush pink and a touch of deep rose. Real textures: linen, paper, fresh pink flowers, green leaves. ' +
        'If people appear they are adults, fully clothed, natural skin, diverse ages and bodies, relaxed and dignified. Shallow depth of field, 50mm lens.',
  evitar: 'No text, letters, logos or watermarks. No nudity, nothing sexually suggestive, no medical procedures, no surgical instruments, no blood, no diplomas or certificates, no cartoon style, no distorted hands.',
  regla: 'Si en la foto hay una persona, dejá exactamente igual su cara, su cuerpo, su expresión, su pose y su ropa. Cambiá solo la luz, el color o el fondo.',
  retoques: [
    { id: 'luz', label: 'Mejorar la luz', pedido: 'Mejorá la luz: natural, suave y pareja, con colores limpios y cálidos. Misma escena y mismo encuadre.' },
    { id: 'fondo', label: 'Fondo despejado', pedido: 'Ordená y despejá el fondo: pared clara en tono salvia muy suave, desenfocada.' },
    { id: 'flores', label: 'Sumar flores', pedido: 'Sumá un florero con flores rosadas y hojas verdes en el fondo, desenfocado y sin tapar a nadie.' }
  ]
};
