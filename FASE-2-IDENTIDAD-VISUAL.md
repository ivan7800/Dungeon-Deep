# Fase 2 — Identidad visual de los doce reinos

Perfiles cromáticos con ambiente, potencia y pulso de luminarias, bruma baja, motivos de pavimento y micro-partículas. Monasterio: luz cálida y polvo ascendente; catacumbas: tonos fríos y polvo descendente; bosque: esporas; minas: chispas; reinos acuáticos: burbujas sobre agua; biblioteca: motas; catedral y abismo: partículas orgánicas/arcanas; reino ciego: polvo metálico; necrópolis: fragmentos; observatorio: motas siderales.

Los dos motores comparten perfiles, pavimentos y partículas (máximo 18, sin sombras adicionales en Three.js); la bruma baja específica se aplica en WebGL, Three.js conserva FogExp2. La preferencia de movimiento reducido desactiva partículas y pulso. Agua y toxicidad mantienen sus materiales y efectos. No se altera mapa, física, guardado, GLB ni catálogo PBR. Los acabados reutilizan el atlas original; no son nuevas texturas artesanales.

Pruebas: perfiles, límites de pulso, superficies peligrosas, partículas deterministas, posición en suelo útil, normales, presupuesto y reducción de movimiento. Suite completa y compilación dual en Actions. Pendiente inspección visual real de las doce regiones en ambos motores y rendimiento en hardware físico; no se afirma niebla volumétrica real ni paridad pixel a pixel.
