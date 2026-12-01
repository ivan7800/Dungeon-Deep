# 8.0.0 — Masterpiece Edition

- Anatomía orgánica, locomoción, arquitectura y encuentros de doce guardianes; coordinación local de veinte criaturas y respuesta de impactos.
- 24 vestigios examinables, 12 escenas arqueológicas, mezcla sonora dinámica, caché de geometría, HUD e iluminación adaptativa.
- Correcciones de paridad Three.js y validación de temporizadores en partidas v7. Regresión de campaña con carga durante combate en los doce reinos superada en Quality 46744578073.
- Promoción de la candidata aprobada por el propietario tras Quality 46749365545 y gate dual 46749365679. Sin migración de formato de guardado. Las pruebas físicas y la valoración audiovisual humana no se certifican como realizadas.

# 7.7 — Narrative & Campaign Polish

- Doce historias complementarias de habitantes y guardianes; consecuencias narrativas individuales de compartir o conservar el testimonio, recuperación de trasfondos tras derrotar a los jefes y objetivos contextuales en el diario. Epílogos personalizados por decisiones previas sin cambiar las cuatro condiciones de final. Compatible con guardados existentes de ambas campañas.

# 7.7 — Performance Excellence

- Búfer dinámico WebGL con capacidad reutilizable y actualización del prefijo activo; conversión de mallas Three sin vistas temporales por vértice, almacenamiento auxiliar reutilizable y búsqueda de instancias lineal. Se conservan geometría, materiales y comportamiento. Pruebas de reutilización, crecimiento, reducción y vaciado.

# 7.7 — Sound & Immersion

- Atenuación y filtrado posterior, tensión acústica gradual ligada a enemigos reales, reducción de nivel de nuevas notas durante peligro, silencios ambientales, doce firmas de fase dos y alertas de ataques pesados, marcas y anillos. Se conserva el mezclador, las preferencias y los límites de voces. Sin cambios de simulación.

# 7.7 — Cinematic Lighting

- Doce perfiles de luz principal, exposición y relleno; haz frontal direccional, contraste hemisférico, realce de silueta y acento de cámara de jefe con visibilidad y atenuación. Ambos motores comparten dirección artística; no se añaden sombras dinámicas costosas. Sin cambios de mapa, simulación ni guardados.

# 7.7 — Combat Excellence: impacto y lectura

- Indicadores de anticipación y recuperación sincronizados con los tiempos efectivos; aviso de ataques imbloqueables y marcas según la zona de daño real. Historial visual transitorio acotado, contraataques, interrupciones, daño efectivo y respuesta arcana. Fragmentos de impacto posicionales en ambos motores, incluso en golpes letales, con reducción de movimiento respetada. Sin rebalanceo ni cambios de guardado.

# 7.7 — Locomoción direccional y reloj de animación

- Apoyo y vuelo de pies según desplazamiento real en bípedos y cuadrúpedos; depredadores y serpentinos orientan su marcha hacia el desplazamiento. Three sincroniza la fase de marcha, anticipación y recuperación con la simulación. Recuperación suave del tamaño visual al salir de pasillos; contracción inmediata conservadora. Sin cambios de IA, ataques o guardados.

# 7.7 — Ajuste final de siluetas

- Nueve perfiles de proporción horizontal y esqueletos adaptados; se mantiene altura, geometría, materiales y lógica. El gate de distribución exige cero vértices en celdas sólidas en las 912 poses iniciales muestreadas.

# 7.7 — Siluetas de tres jefes ajustadas

- Coloso de Obsidiana, Ahogado Eterno y Astrónomo: placas, brazos, báculos y órbitas compactados y rigs adaptados. Regresión de 192 poses en sus ubicaciones iniciales. Sin cambio de IA, colisiones, mapas o guardados.

# 7.7 — Anatomía del Leviatán

- Cuerpo segmentado replegado, diez aletas compactas y esqueleto ajustado. Regresión de 64 poses en su ubicación inicial. Sin cambio de IA, colisiones o guardados.

# 7.7 — Corrección de ajuste visual

- Ajuste proporcional limitado en ambos motores; cap de altura del Rey de la Sal. Se informa y compara la geometría ajustada con la original en CI. Sin cambios de colisión, mapa o guardado.

# 7.7.0-rc.1 — Enemy Authenticity Edition

- Cierre de implementación del bestiario, auditoría ampliada de 1440 poses y geometría WebGL en ubicaciones de campaña. Protecciones ante movimientos extremos. Se mantiene la aceptación manual pendiente.

# 7.7.6 — Surface & Sound

- Materiales literales del nuevo bestiario, ocho acabados procedurales refinados y rugosidad diferenciada en ambos motores. Nueve familias acústicas, ritmo de contacto compartido con la locomoción y capas de material al impactar, atacar y morir.

# 7.7.5 — Creature Intelligence

- 32 políticas tácticas explícitas: memoria, orientación de búsqueda, flanqueo y retirada según criatura. Los dos jefes con anillos intentan salir del centro seguro antes de atacar. Sin nuevos estados serializados ni cambios a daño o alcance.

# 7.7.4 — Organic Animation

- 160 clips regenerados con 17 muestras, cuaterniones multieje, coordinación de extremidades, ciclos continuos, ataque y recuperación enlazados. WebGL usa envolvente de ataque y ambos motores muestran caída transitoria al morir. Sin cambios de simulación ni guardado.

# 7.7.3 — Boss Nightmare Edition

- 12 esculturas originales específicas compartidas por WebGL y la generación GLB de Three. Los 20 enemigos de 7.7.2 y los archivos GLB históricos se conservan. Se mantienen los ataques y la campaña.

# 7.7.2 — Creature Anatomy

- 20 esculturas procedurales nuevas, compartidas por WebGL y la generación GLB de Three. Se conservan los originales de referencia y los 12 jefes. No se modifican reglas de combate.

# 7.7.1 — Natural Motion Engine

- Locomoción visual ligada a desplazamiento real, giros amortiguados, seis familias, cadencia Three.js y zancadas WebGL. Sin cambios de combate ni de guardados.

# 7.1.0-rc.1 — Masterpiece Edition

- Cierre de implementación, versión coherente y gate de distribución; se mantienen ambas campañas y guardado v7.
- Evidencia reproducible de compilación, catálogo y animaciones archivada en CI; aceptación manual pendiente.

# Auditoría 7.5 — jerarquía visual, ayuda y presentación adaptable

# Auditoría 7.4 — validación de entradas y guardados

# Auditoría 7.3 — reutilización de geometría dinámica

# Auditoría 7.2 — matriz de equilibrio de armas y dificultad

# Auditoría 7.1 — validación de animaciones y limpieza de instancias

# 7.0.0-rc.1 — Definitive Edition / fase 6

- Catálogo estricto en el build dual: 32 criaturas, 19 armas y 32 conjuntos PBR; 28 conjuntos procedurales convertidos en 84 PNG durante la compilación.
- Validación de CRC, decodificación, color, normales, rugosidad, reproducibilidad y preservación de activos originales.
- Smoke Chromium requiere los 32 materiales online y offline; versión y caché coherentes, guardado v7 sin migración nueva.
- Candidata: pendiente validación física y artística, no certificación absoluta.

# 6.0 Web Edition RC1 — Fase 5 / inmersión sonora

- 32 perfiles de presencia, preparación y pasos de criaturas, con voces limitadas y fuentes reales.
- 12 paisajes sonoros posicionales junto a muros, reflejos tempranos y reverberación por región y apertura.
- Pausas musicales de exploración y aceleración de segunda fase de jefe. Audio original sintetizado, sin descargas ni cambios en guardados.

# 6.0 Web Edition RC1 — Fase 4 / combate

- Respuesta visual tipada de golpes, bajas, guardia y esquiva, sin cambios de guardado.
- Curvas de armas por familia, retroceso y esquiva visual en ambos motores; impactos sonoros diferenciados.
- Tiempos efectivos compartidos entre IA y animación, rutas laterales alternativas y rechazo de esquivas no finitas.
- No se cambia daño, coste, alcance, recompensas ni duración lógica de combate.

# 6.0 Web Edition RC1 — Fase 3 / criaturas animadas

- 17 GLB de criaturas restantes, con anatomías diferenciadas y cinco clips por criatura. Catálogo 32/32, armas 19/19.
- Conversión de las esculturas existentes y pesos de piel por proximidad; se mantiene lógica de combate, equilibrio, jefes y guardados.
- Verificación binaria y carga/animación del loader oficial durante build. Restan 28 materiales PBR específicos y revisión visual.

# 6.0 Web Edition RC1 — Fase 2 / identidad visual

- Doce perfiles de ambiente, luz, pavimento y partículas locales compartidos por ambos motores.
- Bruma baja diferenciada WebGL, micro-partículas limitadas a 18 y reducción de movimiento respetada.
- Regresiones de perfiles, superficies peligrosas, geometría dinámica y determinismo; no se modifica campaña ni guardado.

# 6.0 Web Edition RC1 — Fase 1 / arquitectura de umbrales y salas

- Acabados de portal específicos de cada reino, revestimiento interior continuo y remates superiores sin estrechar la zona de colisión.
- Cornisas de unión de bóvedas y coronas de cámaras de jefes ancladas a la posición original, con piezas exteriores recortadas en muros y vanos.
- Regresiones de gálibo, mallas, estabilidad espacial y presupuesto geométrico. No cambia la topología, los encuentros, el guardado ni el número de reinos.

# 6.0 Web Edition RC1 — Architecture and combat pass

- Doce estancias de identidad fija, estructura superior y marcas de sello.
- Patrullas sobre celdas conectadas y recuperación de bloqueos.
- Avisos direccionales, perfiles de segunda fase de los doce jefes y respuesta de armas por familia/peso.
- Mapas de relieve y rugosidad derivados en Three.js, leyenda del mapa y respeto parcial de reducción de movimiento.
- Pruebas de geometría, rutas, fases, audio y guardados ampliadas. Ver QA-ARCHITECTURE.md.
- Sin cambio de mapas base ni de esquema de guardado; sin incorporar los modelos GLB ni los materiales de catálogo pendientes.

# 5.2.1 — Graphics Preflight

- Preparación oficial Three.js r180 desde npm o tarball local.
- Verificación de versión, archivos y SHA256 opcional; sin scripts de instalación.
- Validación de importación y GLB real antes de sustituir dist-three; no ejecutada aquí por dependencia ausente.
- Prueba Chromium exige draw call, mapas PBR y recoge errores de consola y HTTP.
- Prueba de materiales compatible con catálogos ampliados.
- Sin cambios de juego, arte o guardados.

# Graphics Preview 5.0 (base 4.0)

- Backend Three.js experimental y contrato de activos GLB/PBR.
- Compilación y lanzadores separados; catálogo vacío y validación estricta.
- Prueba de navegador parametrizada y CI manual.
- Limitación: dependencia no descargada, nuevo backend no ejecutado.

# 4.0.0-rc.1 — Reborn

- Nuevo atlas de 32 superficies y shader con luz lineal, microrelieve, brillo y niebla.
- Mallas suavizadas, arcos y detalles diferenciados; cuatro jefes rediseñados, materiales de todas las criaturas revisados.
- Gradientes de armas en Canvas, CSS y escalado gráfico revisados.
- Cinco pruebas nuevas; seis renders nativos; comparativa con 3.0.
- No se cambia la lógica, los guardados ni el motor WebGL por Three.js. Calidad artística comercial pendiente.

# 3.0.0-rc.1 — Definitive Edition
- Doce puertas físicas opcionales en muros internos, desbloqueadas por las palancas. Proyección compartida por IA, colisión, mapa, render y validación de guardados; mapa base conservado.
- Cuatro nuevos diseños específicos de jefes ampliados y extremidades articuladas por segmentos orientados. Luz mural, selección limitada a dos fuentes visibles cercanas, marcos de puertas, mejoras de interfaz y doce notas ambientales.
- Corrección crítica de precisión GLSL ES: misma precisión de cámara y varyings entre ambas etapas. Enlazado y renderizado comprobados mediante EGL/Mesa llvmpipe.
- 12 nuevas pruebas específicas; 234 en total y 12 campañas de regresión (162.126 pasos). 6 escenas renderizadas en prueba nativa. Distribución PWA 3.0 de 30 archivos.
- Sin cambios de estadísticas, número de encuentros, regiones, finales o audio. Sin certificación del navegador real ni rendimiento físico. Se mantiene la condición RC1.

# 2.5.0-rc.1 — Masterpiece Edition
- Economía persistente: óbolos, compra/venta y existencias finitas por región.
- Cuatro armas legendarias obtenidas al derrotar sus jefes, con siluetas, daño y estadísticas propias.
- Cuatro nuevos puzles ambientales con requisitos diferenciados y 16 objetos interactivos.
- Ataques de segunda fase diferenciados para los cuatro jefes ampliados y sincronización de anticipaciones.
- Corrección de material de NPC IX–XII y contador de jefes de la campaña ampliada.
- Estilos de interfaz de comercio, compatibilidad 2.4 y 12 nuevas pruebas específicas. Campaña adicional con compra e impactos legendarios comprobados.
- Distribución PWA 2.5. Sin validación de navegador real por política del entorno.

# 2.4.0-rc.1 — The Lost Kingdoms

- Campaña opcional de doce regiones y doce jefes, con diecisiete enemigos normales nuevos y 610 casillas adicionales; preserva la campaña clásica y los guardados 2.3.
- Cuatro capítulos, personajes, testimonios, encargos, temas y motivos musicales adicionales; cuatro finales conservados.
- Cinco familias de comportamiento, cinco arquetipos geométricos nuevos con variaciones, avisos de ataques de área y validación de guardados de ambas campañas.
- 11 recorridos automatizados de campaña; smoke Chromium bloqueado antes de cargar. Sin mercaderes ni economía, sin validación visual real.

# 2.3.0-rc.1 — Abyssal Expansion (arsenal)

- 12 armas adicionales con estadísticas y siluetas propias; 5 armaduras adicionales; 9 hechizos y 9 consumibles adicionales. 40 recetas totales.
- Propiedad de equipo independiente, selección de arsenal en inventario y compatibilidad con guardados 2.2.
- 12 grupos de pruebas específicos, regresión de seis campañas y build web de 27 archivos.
- No incluye todavía las cuatro nuevas regiones ni nuevos enemigos/jefes, mercaderes o economía. Prueba visual real bloqueada por política Chromium.

# 2.2.0-rc.1 — Living World
- NPC tridimensionales en los ocho campamentos con interacción de manuscrito.
- 16 palancas, ocho relicarios con recompensa única y ocho vasijas rompibles. Pistas y estado en diario.
- Pasos regionales de retorno/avance a pie hasta umbral, con transición de mapa y persistencia.
- Control V / cruceta derecha, HUD contextual, símbolos en mapa, validación y precaché del módulo `living.mjs`.
- 12 pruebas específicas nuevas y seis campañas de regresión. Chromium bloqueado; sin validación visual, audio o mando físico.

# 2.1.0-rc.1 — Art & Immersion

- Nuevo módulo `art.mjs`: 16 materiales pixelados y 11 diseños de criaturas. Sustituye la anatomía genérica anterior por perfiles específicos; conserva avisos de área.
- Nuevo módulo `weapon-art.mjs`: tres dibujos originales y animaciones de primera persona, sin cambiar estadísticas.
- Ornamentación de muros y ajuste de luz y niebla en `renderer.mjs`.
- `test-art.mjs`: seis comprobaciones nuevas; incluidos en la CI y `npm test`.
- Cache PWA versionada 2.1; módulos nuevos incluidos. Mismas ranuras y formato de guardado.
- Pendiente: verificación visual en navegador real, calidad artística y rendimiento.

# Registro de cambios

## 1.0.0-rc.2
- Corrige invalidación de barras HUD, pausa al perder visibilidad, guardia al soltar captura y filtro de visibilidad de objetivos.
- Navegación IA con radio físico, validación de posiciones al cargar y protección frente a entradas de movimiento no finitas.
- Premios narrativos acotados a la capacidad del inventario.
- Mallas facetadas con siluetas y animación revisadas; indicadores de área para ataques de jefes; iluminación y niebla ajustadas.
- Lanzadores sirven solo dist/ y conservan el origen localhost:8080.
- Nueve pruebas adversariales y cuatro campañas automatizadas con enemigos activos. Conserva formato v7 y mapas.
- Chromium local bloqueado: no certificación visual, acústica ni rendimiento real.

## 1.0.0-rc.1
- Menú renovado con ilustración vectorial original y cartel promocional.
- HUD con barras de salud, resistencia, saciedad y maná.
- Exportación e importación portátil de partidas JSON, validadas antes de cargar; las ranuras existentes no se sobrescriben inmediatamente al importar.
- Estado visible de las ranuras, corrección de guardia al soltar el ratón, normalización de ángulo.
- Ajustes de iluminación, siluetas y detalles de enemigos y jefes; culling conservador de geometría dinámica.
- 18 pruebas nuevas y nueva puerta de calidad de navegador en CI (pendiente de ejecución real).
- Versionado de caché actualizado, build estático preparado. No se han cambiado mapas, progresión, guardados v7 ni reglas de equilibrio.

## 0.9.0
Autoguardado, copia local, perfiles gráficos, menús de mando, PWA, optimización de geometría, workflows.

## 0.1–0.8
Motor, WebGL, combate, supervivencia, ocho regiones, RPG/jefes, historia/cuatro finales y sonido adaptativo. Véase documentación histórica en README y QA-v0.8.md / QA-v0.9.md.

## 2.0.0-rc.1 — Premium Edition
- Ocho anexos artesanales, 558 casillas nuevas, ocho encuentros y ocho testimonios.
- Viaje desde campamentos, persistencia y validación de regiones archivadas.
- Cuatro recetas y modo Abismo opcional.
- Detalles de materiales, geometría, campamentos y criaturas; sin sustituir motor.
- Ranuras nuevas con lectura de guardados clásicos; no se reconstruye estado desconocido.
- Diez pruebas nuevas y dos campañas adicionales (viaje y dificultad). Navegador bloqueado; candidato no certificado.

## 5.1 — Art pipeline (preview de preparación)
- Descarga comprobada por hashes de tres conjuntos PBR Poly Haven CC0, con recibo, validación y rollback.
- Nuevo perfil de compilación de materiales y comprobación de carga en navegador.
- Lanzadores de preparación para Windows y Linux y workflow manual de CI.
- Sin recursos descargados en este entorno; no se ha ejecutado Three.js ni se han creado modelos.

## 5.2 Material Preview
- 4 materiales originales generados para el proyecto, 12 mapas PNG y fuente conservada; normales y rugosidad estimadas.
- Colores integrados en el renderizador clásico; atlas 2048×1024, versión PWA actualizada.
- Perfil Three de materiales usa recursos locales y comprobación de hashes; sin descarga Poly Haven obligatoria.
- 6 renders GLES y batería específica correctos. Three y navegador bloqueados; sin modelos nuevos ni certificación premium.

## 6.0.0-rc.1 — Web Edition

- Ensamblado WebGL/Three.js, rutas relativas, guardado compartido y caché PWA versionada.
- GitHub Actions con perfiles dual y clásico, smoke antes del despliegue.
- Distribución local clásica; Three.js experimental pendiente. Sin nuevas mejoras artísticas.
