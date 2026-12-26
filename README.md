# Arbor vitae

Juego de adivinar la especie oculta en el árbol de la vida. Cada intento revela, en latín, el grupo más pequeño que tu especie comparte con la oculta.

**Jugar: https://sepietta.github.io/arbor-vitae/**

1441 especies en varios modos: bacterias y arqueas, plantas, animales, hongos, árbol completo y otros más concretos. Es una web estática: basta con abrir `index.html` desde cualquier servidor.

## Archivos

- `index.html`, `juego.js`, `grabado.js`: página, lógica del juego y ornamentos dibujados por código.
- `datos.js`, `fichas.js`, `edades.js`: taxonomía, fichas de especie y tiempos de divergencia.
- `fotos.js`: autor, licencia y página de origen de cada fotografía. `fotosg.js` indica en qué tira de `fotos/` está.
- `laminas/`: láminas antiguas.

## Fuentes y créditos

- **Fotografías**: Wikimedia Commons, reducidas a un máximo de 960 px de ancho. Cada una conserva la licencia de su autor, que figura en su ficha dentro del juego y en `fotos.js`.
- **Láminas**: Ernst Haeckel, *Kunstformen der Natur* (1899 a 1904), Anna Maria Hussey y Antoine Magnin, tomadas de Wikimedia Commons. El detalle está en el botón «Criterios».
- **Siluetas**: [game-icons.net](https://game-icons.net) (Lorc, Delapouite y colaboradores, CC BY 3.0), modificadas.
- **Taxonomía**: [NCBI Taxonomy](https://www.ncbi.nlm.nih.gov/taxonomy), con correcciones explicadas en «Criterios».
- **Conservación y distribución**: [GBIF](https://www.gbif.org) y Lista Roja de la UICN. **Edades**: [TimeTree](https://timetree.org).
- Mecánica inspirada en Metazooa, de Trainwreck Labs.
