# 7.7 — Ajuste de tres jefes

Base 8ba88d8: Quality, Deploy y Pages correctos. Informe CI de 912 poses: 27396 muestras de vértices en celdas sólidas, 17 actores afectados, cero techo/suelo. Se ajustan las esculturas y los rigs de distribución de colossus, drownedking y astronomer, preservando la identidad y los recursos originales. Comparativa aislada con geometría y mapa reales, reconstrucción de actor, no partida real:

```json
[
  {
    "level": 3,
    "id": "colossus",
    "prev": {
      "wall": 5372,
      "maxRadius": 1.2064570104627546,
      "minY": 0.02174999937415123,
      "maxY": 1.5551249980926514,
      "poses": 16,
      "fit": 0.75
    },
    "next": {
      "wall": 0,
      "maxRadius": 0.6526412196768192,
      "minY": 0.02174999937415123,
      "maxY": 1.5551249980926514,
      "poses": 16,
      "fit": 0.75
    },
    "expanded": {
      "wall": 0,
      "maxRadius": 0.6526412196768192,
      "minY": 0.02174999937415123,
      "maxY": 1.5551249980926514,
      "poses": 64,
      "fit": 0.75
    },
    "height": 2.044499918818474,
    "joints": 14,
    "clips": 5
  },
  {
    "level": 4,
    "id": "drownedking",
    "prev": {
      "wall": 4560,
      "maxRadius": 0.836086962049537,
      "minY": 0.04218750074505806,
      "maxY": 1.8025760650634766,
      "poses": 16,
      "fit": 0.75
    },
    "next": {
      "wall": 0,
      "maxRadius": 0.5964102028442978,
      "minY": 0.04330357164144516,
      "maxY": 1.8499726057052612,
      "poses": 16,
      "fit": 0.7698412698412698
    },
    "expanded": {
      "wall": 0,
      "maxRadius": 0.5971290940301338,
      "minY": 0.04330357164144516,
      "maxY": 1.8499726057052612,
      "poses": 64,
      "fit": 0.7698412698412698
    },
    "height": 2.3464113250374794,
    "joints": 14,
    "clips": 5
  },
  {
    "level": 11,
    "id": "astronomer",
    "prev": {
      "wall": 7444,
      "maxRadius": 0.9034332502259829,
      "minY": 0.04218750074505806,
      "maxY": 1.764186143875122,
      "poses": 16,
      "fit": 0.75
    },
    "next": {
      "wall": 0,
      "maxRadius": 0.6005625694388915,
      "minY": 0.04330357164144516,
      "maxY": 1.7995039224624634,
      "poses": 16,
      "fit": 0.7698412698412698
    },
    "expanded": {
      "wall": 0,
      "maxRadius": 0.6012856554235595,
      "minY": 0.04330357164144516,
      "maxY": 1.7995039224624634,
      "poses": 64,
      "fit": 0.7698412698412698
    },
    "height": 2.2812500968575478,
    "joints": 15,
    "clips": 5
  }
]
```

La prueba de regresión usa world.create y exige cero vértices en celdas sólidas en 64 poses por jefe. El informe de distribución verifica las poses comparables. Los radios se recalibran a partir de las muestras y se mantiene el ajuste proporcional máximo previo. Las muestras no son prueba de colisión completa de triángulos, ni de navegación o skinning en todos los pasillos. Todavía quedan otros contactos; aceptación visual y nuevo CI pendientes.
