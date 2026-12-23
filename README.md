# La luna que te vio nacer

**¿Qué pasó el día que naciste?** Pon tu fecha y un calendario de taco vuelve hasta tu día. Al bajar, cada hoja cuenta algo de **ese día y solo de ese día**: qué se estrenó, qué pasó, qué canción era número uno, quién nació contigo y cómo estaba el cielo.

Si eliges tu país, verás también cuántos bebés nacían allí cada día. Y puedes juntar tu luna con la de otra persona.

Gratis, sin cuenta y sin anuncios.

**[Abrir la página](https://anapepitotuins71-boop.github.io/la-luna-que-te-vio-nacer/)**

## Tu fecha no sale de tu dispositivo

- No hay servidor propio, cuentas, base de datos, analítica ni cookies. La fecha no se guarda.
- La página declara `connect-src 'none'` y `form-action 'none'`: el navegador le bloquea el envío de datos.
- Los hechos de todas las fechas se cargan juntos y siempre. Así ni el archivo que se pide revela la tuya.
- La imagen se dibuja en tu dispositivo.
- Como en cualquier web, quien la aloja ve la visita (tu IP), pero no tu fecha.

Para comprobarlo: abre las herramientas del navegador, pestaña *Red*, y pon tu fecha. No aparece ninguna petición nueva.

## De dónde sale cada cosa

- **La luna:** se calcula para las 12:00 UTC con fórmulas de Jean Meeus (*Astronomical Algorithms*). Según la hora real puede variar un poco. Las pruebas la comparan con eclipses conocidos.
- **El eclipse:** solo sale si hubo uno ese mismo día. No significa que se viera desde donde naciste.
- **Las lluvias de estrellas:** fechas habituales de máximo; pueden moverse un día.
- **El dibujo de la luna:** mares y cráteres principales en su posición real; los cráteres pequeños son inventados. Si naciste en un país del hemisferio sur, se gira.
- **Los hechos, estrenos, canciones y nacimientos:** resumen automático de Wikipedia y Wikidata ([fuentes, licencias y cambios](js/facts.LICENSE.md)). Se apartan guerras, atentados y desgracias. Pueden quedar errores.
- **La canción número uno:** la de la lista semanal que incluye ese día.
- **Los bebés:** media diaria de ese año, no el recuento exacto de ese día.
- Si de un tema no hay nada de ese día, esa hoja no sale. No se rellena con fechas cercanas.

## Desarrollo

Sin dependencias ni compilación.

```bash
npm start   # http://localhost:8322
npm test    # luna, eclipses, fechas y hechos (Node 20+)
```

Código con licencia MIT. Datos de `js/facts.js`, `js/people.js` y `js/charts.js`, CC BY-SA 4.0. Fuente Google Sans Flex, SIL OFL 1.1.
