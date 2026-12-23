# La luna que te vio nacer

**¿Qué pasó el día que naciste?** Pon tu fecha y un calendario de taco vuelve hasta tu día. Al bajar, cada hoja cuenta algo: tu día exacto, quién nació contigo y lo que pasaba entonces en el cielo, la política, la sociedad y la cultura. Si no hay nada de ese mismo día, dice cuántos días antes o después fue.

También verás la luna que había, el día de la semana y cuántos días has vivido, y puedes juntar tu luna con la de otra persona.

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
- **El eclipse más cercano:** también calculado. No significa que se viera desde donde naciste. Se dejan fuera los eclipses penumbrales de luna, que casi no se notan.
- **Las lluvias de estrellas:** fechas habituales de máximo; pueden moverse un día.
- **El dibujo de la luna:** mares y cráteres principales en su posición real; los cráteres pequeños son inventados. La opción «hemisferio sur» la gira.
- **Los hechos y nacimientos:** resumen automático de Wikipedia en español ([licencia y cambios](js/facts.LICENSE.md)). Se apartan violencia, desgracias y redacciones polémicas. Pueden quedar errores.

## Desarrollo

Sin dependencias ni compilación.

```bash
npm start   # http://localhost:8322
npm test    # luna, eclipses, fechas y hechos (Node 20+)
```

Código con licencia MIT. `js/facts.js` y `js/people.js`, CC BY-SA 4.0. Fuente Google Sans Flex, SIL OFL 1.1.
