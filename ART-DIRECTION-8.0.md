# Masterpiece Art Direction

Piloto 8.1: Rootmother: raíces continuas con conicidad y ramificación, núcleo vegetal y fibras. Glass Queen: placas cristalinas irregulares con nervaduras continuas, anatomía regia y manos articuladas. Astronomer: marco orbital unido a vestidura y estructura ritual, anillos continuos y brazos cónicos. Mantener proporciones dentro de límites actuales, materiales 0–31, identidad narrativa, legibilidad de ataques y ambos motores. No usar brillo o número de polígonos como sustituto de aceptación artística. No se añade IK real ni se elimina el ajuste de tamaño en este piloto. Validación visual pendiente.

## Guardianes restantes

Refinamiento de continuidad en cadenas de tejido, raíces y aletas, brazos y piernas con perfiles musculares, miembros minerales facetados, miembros orgánicos del santo de carne y tronco continuo del leviatán. Mantener el lenguaje visual existente, materiales y los límites espaciales; no equiparar continuidad de mallas con aceptación artística. No se reemplaza aún el rig ni se implementa IK.

## Criaturas normales

Extremidades continuas con transición de masa proximal, articulación estrecha y sección distal cónica; materiales minerales facetados, miembros de bestias y crustáceos, apéndices de tejido, anillos cerrados y cuerpo ondulante del eel. Prism conserva su naturaleza mineral flotante con perfil facetado revisado. Se preserva el diseño base y los rigs; no se afirma aceptación visual ni IK.

## Locomoción 8.1

IK analítica de dos segmentos, plano de flexión anatómico derivado de pose neutra, objetivo limitado al alcance. WebGL aplica el solver a piernas bípedas y cuadrúpedas donde existe contacto direccional; GLB de distribución genera curvas de marcha para pares leg/foot reales. No es un sistema de foot locking global: mantiene el ciclo ligado al desplazamiento y evita estirar los segmentos, pero el GLB conserva una marcha sagital precalculada. No se toca simulación ni guardado.

## Arquitectura 8.2

Dos relieves explícitos por reino, uno en la sala existente y otro en la aproximación. Retablos, lápidas, raíces, herramientas, compuertas, archivos, exvotos, mandorlas, campanas, válvulas, espejos y meridianos, con lenguaje material local. Sustituyen el detalle mural anterior en puntos concretos; no cambian topología ni colisión. Son composiciones murales dentro de salas existentes, no 24 salas nuevas. Revisión visual pendiente.

## Master Rooms: pavimentos y arenas

Doce motivos de suelo específicos del reino, doce emblemas de arena anclados al guardián original; sustituye los círculos genéricos de arena en world(). No se usan materiales emisivos ni se cubren celdas de agua, veneno, muros o umbrales. El acabado queda por debajo de los avisos de ataque. Se mantienen las bóvedas, coronas y relieves anteriores. No se crean salas nuevas ni se altera la altura física. La aceptación visual sigue pendiente.

## Guardianes 8.3

Presentaciones textuales al detectar por primera vez al guardián visible, transiciones de fase con proporciones acotadas, seis familias de colapso con doce perfiles de materiales y títulos propios. Sin bloquear control, ampliar colisiones ni modificar ataques. No son cinemáticas de cámara ni nuevas animaciones esqueléticas de muerte; Three y WebGL comparten transformaciones y fragmentos. Revisión visual pendiente.

## Guardianes: lectura de ataques

Transición de proporciones durante 0.65 segundos en ambos motores; una partida cargada en fase dos mantiene su forma. Doce perfiles de glifos, con cinco formas rituales. Son marcas complementarias dentro de la zona de daño, no límites nuevos. Se mantiene el contorno previo y la señal de peligro del HUD. El generador comprueba esquinas, centros y puntos medios con attackContains y celdas libres; no representa todo el interior del área. Caché por objeto, mapa, fase y coordenadas del ataque. No se modifican ataques ni daño.
