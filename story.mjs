import {campaignSize} from './lost.mjs';
import {grant} from './survival.mjs';
// Authored narrative, independent of DOM and rendering. One record per region.
export const CHAPTERS=[
 {title:'I · La campana bajo tierra',person:'Hermana Elia',voice:'No fui la última en salir. Fui la primera en olvidar por qué habíamos entrado.',document:'Registro de maitines: cuando la campana de bronce cayó, la orden guardó silencio antes de descender.',question:'¿Qué precedió al descenso?',answers:['La caída de la campana','La llegada del rey','El incendio de las celdas'],correct:0,quest:'Recupera el alijo de las celdas para Elia.',protect:'Devolver los nombres a Elia',keep:'Conservar el registro para ti',reveal:'La orden no invocó al abismo: lo encontró bajo los cimientos.'},
 {title:'II · Los nombres en sal',person:'Nerio, sepulturero',voice:'Enterré a mi hijo dos veces. La segunda tumba estaba vacía y aun así me llamó padre.',document:'Lápida de los tres juramentos: el nombre se escribió en sal, no en piedra ni en cera.',question:'¿Dónde preservaban los nombres?',answers:['Cera','Sal','Piedra'],correct:1,quest:'Recupera el alijo de las criptas.',protect:'Ayudar a Nerio a recordar',keep:'Guardar los nombres como moneda',reveal:'La sal conserva recuerdos, pero no devuelve a sus dueños.'},
 {title:'III · El bosque invertido',person:'Mara, herbolaria',voice:'Las raíces no buscan agua. Buscan las voces que abandonamos.',document:'Cuaderno de Mara: las raíces sanas crecen hacia la luz; las del abismo se inclinan hacia el sonido.',question:'¿Qué atrae a las raíces corruptas?',answers:['El calor','El agua','El sonido'],correct:2,quest:'Rescata el alijo entre las raíces.',protect:'Compartir el remedio con Mara',keep:'Reservarte el remedio',reveal:'La entidad escucha a través de todos los organismos unidos a la roca.'},
 {title:'IV · El mineral que sueña',person:'Bram, capataz',voice:'Cada golpe de pico repetía un recuerdo mío. Dejé de trabajar cuando empezó a repetir recuerdos de otros.',document:'Parte de excavación: el mineral negro reaccionó primero al tercer golpe de la herramienta.',question:'¿Qué golpe despertó el mineral?',answers:['Primero','Tercero','Séptimo'],correct:1,quest:'Recupera el alijo de los mineros.',protect:'Entregar a Bram el parte de los muertos',keep:'Ocultar el parte',reveal:'La piedra registra memoria; la mina convirtió esa propiedad en una herida.'},
 {title:'V · La ciudad sin orillas',person:'Iria, barquera',voice:'Mi ciudad no se hundió en el agua. El agua subió desde un recuerdo.',document:'Carta náutica: la única puerta que resistió la marea llevaba el signo de una luna menguante.',question:'¿Qué signo protegió la puerta?',answers:['Luna menguante','Sol doble','Ojo abierto'],correct:0,quest:'Recupera el alijo de la plaza inundada.',protect:'Resguardar la carta de Iria',keep:'Apropiarte de la carta',reveal:'La inundación fue una memoria colectiva materializada, no una catástrofe natural.'},
 {title:'VI · El libro que falta',person:'Silas, copista',voice:'Escribí una página en blanco. Al día siguiente nadie recordaba a mi hermana.',document:'Índice mutilado: solo el volumen sin título podía contener palabras borradas del mundo.',question:'¿Qué volumen guardaba lo borrado?',answers:['El de cuero rojo','El de las mareas','El volumen sin título'],correct:2,quest:'Recupera el alijo de los archivos.',protect:'Restituir la página de Silas',keep:'Quedarte la página',reveal:'Los sellos separan la memoria humana de una conciencia que quiere poseerla.'},
 {title:'VII · La liturgia de la carne',person:'Ada, antigua novicia',voice:'Me prometieron que nadie volvería a morir. No dijeron que nadie podría dejar de sentir.',document:'Liturgia tachada: la unión exigía una renuncia voluntaria; las víctimas forzadas deshicieron el rito.',question:'¿Qué condición hacía posible el rito?',answers:['La sangre real','La renuncia voluntaria','El ayuno'],correct:1,quest:'Rescata el alijo de la sacristía.',protect:'Liberar el testimonio de Ada',keep:'Guardar su confesión',reveal:'La unión forzada convirtió a los devotos en criaturas. La voluntad sigue siendo la defensa.'},
 {title:'VIII · La garganta del mundo',person:'El testigo sin nombre',voice:'No soy tu enemigo. Soy todo aquello que quisiste olvidar. Pero no sé distinguir un recuerdo de una vida.',document:'Último pacto: el límite entre ambas conciencias se mantiene mediante el consentimiento, no mediante el sacrificio.',question:'¿Qué sostiene el límite?',answers:['El consentimiento','El sacrificio','La obediencia'],correct:0,quest:'Recupera el último alijo antes de elegir.',protect:'Reconocer al testigo sin entregarte',keep:'Rechazar su testimonio',reveal:'Es posible separar las conciencias sin destruir los recuerdos si se conoce su origen.'}
];
CHAPTERS.push(
{title:'IX · El trono de las voces',person:'Leto, campanero',voice:'Aprendimos a escuchar el nombre antes que la voz.',document:'El registro indica que la campana menor anuncia la llegada del monarca.',question:'¿Qué campana anuncia al monarca?',answers:['La menor','La mayor','La rota'],correct:0,quest:'Recupera el alijo de los campaneros.',protect:'Entregar el registro a Leto',keep:'Conservar el registro',reveal:'Los ojos del monarca son recuerdos robados.'},
{title:'X · La marea de los ausentes',person:'Nara, buceadora',voice:'El agua devuelve a quien recuerdas, pero no a quien perdiste.',document:'La carta de navegación recomienda seguir los corredores secos durante la bajamar.',question:'¿Cuándo cruzar los corredores secos?',answers:['Pleamar','Bajamar','Medianoche'],correct:1,quest:'Recupera las provisiones de Nara.',protect:'Compartir las provisiones',keep:'Reservar las provisiones',reveal:'La marea es el límite entre memoria y deseo.'},
{title:'XI · El vidrio de las despedidas',person:'Oren, tallador',voice:'La reina guarda el último adiós de todos sus súbditos.',document:'El tallador anotó que el cristal opaco protege una despedida de la corrupción.',question:'¿Qué cristal protege la despedida?',answers:['Rojo','Transparente','Opaco'],correct:2,quest:'Recupera el alijo del tallador.',protect:'Restituir el alijo a Oren',keep:'Conservar el alijo',reveal:'Los nombres no pertenecen a las estatuas.'},
{title:'XII · El cielo enterrado',person:'Vera, astrónoma',voice:'No miramos hacia el futuro. Miramos al instante en que alguien nos recuerda.',document:'La carta celeste señala que el último umbral se abre con el consentimiento.',question:'¿Qué abre el último umbral?',answers:['Consentimiento','Sangre','Obediencia'],correct:0,quest:'Recupera las notas de Vera.',protect:'Devolver las notas',keep:'Guardar las notas',reveal:'El límite solo existe si ambas conciencias pueden elegir.'});
export const ENDINGS={dawn:{title:'El alba de los nombres',text:'Cierras la herida sin borrar lo que aprendiste. Los nombres vuelven a sus dueños y la superficie recuerda a quienes perdió. La tierra, por primera vez, calla.'},silence:{title:'El precio del silencio',text:'Sellas la garganta, pero ignoras cómo separar los recuerdos. El reino sobrevive. Nadie recuerda a los desaparecidos, ni siquiera tú.'},witness:{title:'El guardián del umbral',text:'Aceptas permanecer entre las dos conciencias, sin entregarle tu voluntad. Los recuerdos atraviesan el umbral solo cuando sus dueños lo permiten. Tu nombre se convierte en una promesa.'},hollow:{title:'La corona vacía',text:'Abres la garganta sin comprender su naturaleza. Mil voces pronuncian tu nombre. Ninguna es la tuya. La superficie sueña con una figura que ya no sabe despertar.'}};
// Companion texts are revealed from existing flags only. No new save schema.
export const CHAPTER_LORE=[
  {
    "guardian": "abbot",
    "context": "Elia conserva una llave de la celda del abad. Cuando la orden escuchó por primera vez la campana bajo los cimientos, él mandó registrar a los monjes por su oficio, no por su nombre. Quiso protegerlos de aquello que respondía a cada nombre pronunciado.",
    "defeat": "Bajo la capucha del abad ya no quedaba un rostro. Su último voto había sido olvidar el propio nombre para que los demás pudieran conservar los suyos.",
    "protect": "Elia escribe los nombres recuperados en el reverso de su llave. No volverá a llamar hermanos a los muertos por sus números.",
    "keep": "Elia devuelve la llave al bolsillo. En adelante serás tú quien custodie aquel registro."
  },
  {
    "guardian": "saltking",
    "context": "Nerio recuerda a un enterrador que gravaba cada sepultura con un puñado de sal. Cuando las familias empezaron a olvidar a sus muertos, el encargado abrió las criptas y guardó los nombres bajo su corona.",
    "defeat": "El rey no gobernaba a los muertos, sino sus nombres. Cada onda de sal dispersaba un recuerdo que había jurado conservar.",
    "protect": "Nerio deja un nombre sobre la tumba vacía de su hijo. Por primera vez no espera una respuesta.",
    "keep": "Nerio sella la lápida sin escribir el nombre. Te encomienda la memoria de su hijo."
  },
  {
    "guardian": "rootmother",
    "context": "Mara había sembrado raíces en las grietas para que las voces de los desaparecidos pudieran llegar al campamento. Las primeras plantas repetían palabras sueltas; las últimas pedían que alguien descendiera.",
    "defeat": "La madre de las raíces creció alrededor de una voz humana que ya no podía callar. Sus brotes venenosos protegían esa voz de cuantos intentaban arrancarla.",
    "protect": "Mara aparta las semillas sanas y prepara un remedio para quien venga detrás de ti.",
    "keep": "Mara conserva las semillas enfermas, pero el remedio viaja contigo. Su jardín deberá esperar."
  },
  {
    "guardian": "colossus",
    "context": "Bram encontró huellas dentro de un bloque de obsidiana recién abierto. Los mineros habían comenzado a tallar una figura para contener los recuerdos que la veta devolvía. El mineral completó la obra desde dentro.",
    "defeat": "El coloso repetía el último movimiento de sus talladores. Sus puños guardaban los golpes que nadie se atrevió a dar cuando la mina se cerró.",
    "protect": "Bram anota a los mineros por su nombre, no por el número de su turno.",
    "keep": "Bram rompe el registro de turnos vacío. El único parte completo queda en tu equipaje."
  },
  {
    "guardian": "drownedking",
    "context": "Iria transportó durante semanas a vecinos que no recordaban sus propias calles. Un hombre se negó a abandonar el muelle y ordenó que las puertas se cerrasen para mantener la ciudad intacta en su memoria.",
    "defeat": "El ahogado eterno defendía una ciudad que solo existía en el agua. La marea que alzaba era la misma despedida, repetida sin fin.",
    "protect": "Iria marca en su carta el camino de salida y deja espacio para los nombres de los pasajeros.",
    "keep": "Iria aparta su barca del embarcadero. Tú llevas ahora la última carta de su ciudad."
  },
  {
    "guardian": "scribe",
    "context": "Silas había ayudado a encuadernar el volumen sin título. El escriba le aseguró que borrar una palabra del índice bastaba para librar al mundo de su dolor. Después comenzaron a desaparecer personas.",
    "defeat": "El escriba había confundido recordar con poseer. Cada sello maldito fijaba una vida en el margen de un libro que nunca debía cerrarse.",
    "protect": "Silas deja una página en blanco a propósito. Esta vez no escribe sobre la vida de nadie más.",
    "keep": "Silas te entrega la página, pero se niega a pronunciar el nombre de su hermana."
  },
  {
    "guardian": "fleshsaint",
    "context": "Ada fue una de las novicias que escucharon la promesa de una vida sin muerte. Vio al celebrante ofrecer su propia carne; cuando otros se negaron, el rito continuó sin pedirles permiso.",
    "defeat": "El santo de carne era el celebrante y quienes habían sido arrastrados al rito. Su hambre no podía distinguir entre una plegaria y otra víctima.",
    "protect": "Ada deja su confesión al lado de la hoguera para que nadie vuelva a confundir obediencia con consentimiento.",
    "keep": "Ada te confía la confesión. No quiere que la leas en voz alta mientras permanezca bajo tierra."
  },
  {
    "guardian": "boss",
    "context": "El testigo distingue el umbral de aquello que lo custodia: la garganta aprendió a imitar las voces que recibió, pero nunca aprendió a preguntar si podía hacerlo. No todas las voces que la habitan desean regresar.",
    "defeat": "Al vencer a la garganta, sus fauces dejan de repetir los nombres. El silencio permite por fin distinguir una voluntad de la otra.",
    "protect": "El testigo conserva una voz propia sin pedirte la tuya. Es la primera conversación que no termina en una exigencia.",
    "keep": "El testigo guarda silencio. El recuerdo de su advertencia queda contigo."
  },
  {
    "guardian": "eyeking",
    "context": "Leto cuenta que la campana menor no convocaba a la corte: advertía de que alguien había entregado su mirada al monarca. Cada súbdito cedía un recuerdo para que el reino pudiera ver.",
    "defeat": "El monarca llevaba las miradas de quienes habían olvidado cómo ver por sí mismos. Sus pupilas se cierran sin reclamar las tuyas.",
    "protect": "Leto vuelve a tocar la campana menor, esta vez para quienes quieran regresar por voluntad propia.",
    "keep": "Leto deja la campana inmóvil. El registro viaja contigo, lejos del trono."
  },
  {
    "guardian": "leviathan",
    "context": "Nara oyó la voz de una persona que nunca había conocido en el fondo de una poza. Comprendió que el mar también guardaba los futuros que los vivos habían deseado y que no llegaron a existir.",
    "defeat": "El leviatán se alimentaba de recuerdos posibles. Su derrota no hace verdaderas las vidas imaginadas, pero devuelve a los vivos la libertad de no perseguirlas.",
    "protect": "Nara divide las provisiones y prepara una bolsa para el siguiente viajero.",
    "keep": "Nara guarda una cantimplora vacía. Te deja las provisiones para el tramo que falta."
  },
  {
    "guardian": "glassqueen",
    "context": "Oren tallaba lápidas transparentes hasta descubrir que sus reflejos repetían el último adiós de los muertos. La reina hizo levantar una necrópolis donde ninguna despedida pudiera terminar.",
    "defeat": "La reina fracturada era la carcelera de despedidas que habían durado demasiado. Al caer, los reflejos dejan de perseguir a quienes se alejaban de ellos.",
    "protect": "Oren deja sin pulir el último cristal. Una despedida también puede permanecer fuera de la vista.",
    "keep": "Oren envuelve el cristal y te lo confía. No intentará restaurar el reflejo."
  },
  {
    "guardian": "astronomer",
    "context": "Vera encontró en la carta celeste un nombre escrito antes de que existiera su portador. El astrónomo había intentado fijar cada recuerdo en una órbita eterna, convencido de que así nadie podría perderse.",
    "defeat": "El astrónomo confundió permanencia con libertad. Sus órbitas se detienen y el último umbral vuelve a admitir una elección que no estaba escrita.",
    "protect": "Vera deja una órbita sin marcar en su carta. Quien atraviese el límite tendrá derecho a cambiar de rumbo.",
    "keep": "Vera te entrega la carta sin terminar. El último rumbo queda por escribir."
  }
];
export function chapterNarrative(s,level=s.level){
 const c=s.story?.chapters?.[level],d=CHAPTER_LORE[level];if(!c||!d)return null;
 const defeated=(s.bossesDefeated??[]).includes(d.guardian);
 return {context:c.read?d.context:null,defeat:c.read&&defeated?d.defeat:null,choice:c.choice==='protect'?d.protect:c.choice==='keep'?d.keep:null};
}
// Give the player a useful next action, without spoiling a solution or forcing side quests.
export function chapterObjective(s,{safe=false,near=false,clear=false}={}){
 const c=s.story.chapters[s.level],last=s.level===campaignSize(s)-1,opened=s.level<s.seals;
 if(opened)return 'Sello abierto. Regresa al campamento para viajar; puedes completar los testimonios que dejaste atrás.';
 if(!c.read)return safe?'Habla con el habitante de la hoguera y lee el manuscrito.':'Localiza una hoguera segura. El manuscrito es opcional, pero ayudará a comprender el abismo.';
 if(!clear)return 'Derrota a las criaturas de este reino para liberar el sello. Explora sus alijos y testimonios si necesitas ayuda.';
 if(!c.solved)return near?'Descifra la inscripción si quieres comprender el origen. Puedes continuar sin hacerlo.':'Acércate al sello. Allí puedes descifrar la inscripción o continuar.';
 if(last&&!s.story.decision)return 'Elige tu destino ante el último sello en el diario.';
 return near?'Activa el sello con E para '+(last?'confirmar tu decisión.':'descender.'):'El camino está libre. Regresa al sello para '+(last?'confirmar tu decisión.':'descender.');
}
// The four outcomes remain unchanged; local choices personalize only the epilogue.
export function endingEpilogue(s){
 const ending=s.story?.ending,base=ENDINGS[ending];if(!s.won||!base)return '';
 const choices=s.story.chapters.map((c,i)=>({choice:c.choice,person:CHAPTERS[i].person})).filter(c=>c.choice);
 if(!choices.length)return base.text;
 const protectedCount=choices.filter(c=>c.choice==='protect').length,last=choices.at(-1),person=last.person;
 const echo=ending==='silence'?'En la superficie queda una huella sin nombre de quienes ayudaste o de quienes te confiaron sus recuerdos.':ending==='hollow'?'Entre las voces que te reclaman, ya no distingues a quienes ayudaste de quienes dejaron su testimonio en tus manos.':last.choice==='protect'?(ending==='dawn'?'Una de las primeras voces que vuelve a la memoria es la de '+person+'.':'A través del umbral reconoces la voz de '+person+'. No la retienes.'):(ending==='dawn'?'Recuerdas el testimonio que '+person+' dejó a tu cuidado. Ahora puedes decidir qué hacer con él.':'El testimonio de '+person+' permanece a tu cuidado; no es una deuda que obligue a nadie a cruzar.');
 return base.text+' '+echo+' Testimonios compartidos: '+protectedCount+' de '+choices.length+' decisiones locales.';
}

export function initStory(s){s.story={chapters:Array.from({length:campaignSize(s)},()=>({read:false,solved:false,cache:false,choice:null})),decision:null,ending:null};return s;}
export function carryStory(from,to){to.story=structuredClone(from.story);return to;}
export const insight=s=>s.story.chapters.filter(c=>c.solved).length;
export const endingFor=s=>s.story.decision==='seal'?(insight(s)>=4?'dawn':'silence'):(insight(s)>=4?'witness':'hollow');
export function storyAction(s,a,{camp=false,seal=false,clear=false}={}){const c=s.story.chapters[s.level],d=CHAPTERS[s.level];if(a==='story:read'){if(!camp)return 'Acércate a una hoguera segura para leer el manuscrito.';if(c.read)return 'El manuscrito ya está en tu diario.';c.read=true;return d.document;}
 if(a.startsWith('story:answer:')){if(!seal||!clear)return 'Acércate al sello y derrota a las criaturas.';if(!c.read)return 'Lee primero el manuscrito del campamento.';if(c.solved)return 'El testimonio ya está descifrado.';const answer=a.slice(13);if(!['0','1','2'].includes(answer))return 'Respuesta inválida.';if(Number(answer)!==d.correct)return 'La inscripción no responde. Revisa el manuscrito.';c.solved=true;return d.reveal;}
 if(a.startsWith('story:choice:')){const choice=a.slice(13);if(!camp||!c.read||!c.cache)return 'Habla en el campamento tras recuperar el alijo y leer el manuscrito.';if(c.choice)return 'La decisión ya está registrada.';if(!['protect','keep'].includes(choice))return 'Decisión inválida.';c.choice=choice;if(choice==='protect'){grant(s,'food');return 'Compartes el testimonio. Recibes una provisión.';}grant(s,'wood');return 'Conservas el testimonio. Recibes una madera.';}
 if(a.startsWith('story:decision:')){const choice=a.slice(15);if(s.level!==campaignSize(s)-1||!seal||!clear)return 'La decisión solo es posible ante el último sello, sin enemigos.';if(!['seal','remain'].includes(choice))return 'Decisión inválida.';s.story.decision=choice;return 'Decisión preparada. Activa el último sello para confirmarla.';}return 'Acción narrativa desconocida.';}
export function validateStory(s,frontier=s.level){const t=s.story;if(!t||!Array.isArray(t.chapters)||t.chapters.length!==campaignSize(s)||![null,'seal','remain'].includes(t.decision)||![null,...Object.keys(ENDINGS)].includes(t.ending))throw Error('Diario inválido');for(const [i,c] of t.chapters.entries()){if(!c||!['read','solved','cache'].every(k=>typeof c[k]==='boolean')||![null,'protect','keep'].includes(c.choice)||(c.solved&&!c.read)||(c.choice&&(!c.read||!c.cache))||(i>frontier&&(c.read||c.solved||c.cache||c.choice)))throw Error('Capítulo inválido');}if(t.chapters[s.level].cache!==s.objects.some(o=>o.type==='?'&&!o.alive))throw Error('Alijo y diario incompatibles');if(t.decision&&(s.level!==campaignSize(s)-1||s.objects.some(o=>o.kind&&o.alive)))throw Error('Decisión prematura');if(s.won?(!t.decision||t.ending!==endingFor(s)):t.ending!==null)throw Error('Final inválido');return s;}
