# Feliz cumpleaños, mi amor

Un pequeño rincón del mundo hecho solamente para Valentina.

Página de una sola vista hecha solo con **HTML, CSS y JavaScript** (sin librerías ni build), publicada con GitHub Pages.

## Recorrido

1. **Sobre sellado**: Valentina lo abre y aparece la página.
2. **Hero**: "Feliz cumpleaños, mi amor" escrito a mano, con un collage de polaroids.
3. **Carta a voz**: carta escrita + reproductor. Al darle play se abre el **modo recuerdos**: las fotos van cayendo una sobre otra formando un collage, sincronizadas con el audio.
4. **Nuestros momentos**: galería de polaroids con visor a pantalla completa.
5. **Bendición** y **lo que eres para mí**.
6. **Pide un deseo**: torta con vela que se sopla.
7. **Pie**: "Gracias a Dios por tu vida y por permitirnos coincidir."

## Estructura

```
index.html
css/
  tokens.css       colores, tipografía, espaciado y movimiento
  base.css         reset, botones, utilidades, revelado al hacer scroll
  polaroid.css     componente de foto compartido
  gate.css hero.css letter.css moments.css feelings.css wish.css overlays.css
js/
  core/utils.js    utilidades compartidas
  config.js        tiempos del modo recuerdos y del sobre
  data/photos.js   lista de fotos con sus textos (editar aquí)
  modules/         un módulo por funcionalidad
  main.js          conecta los módulos
assets/
  img/fotos/full   fotos grandes (WebP)
  img/fotos/thumb  miniaturas (WebP)
  audio/           aquí va la carta a voz (carta.mp3)
```

## Carta a voz

El audio está en `assets/audio/carta.mp3` (MP3 mono 64 kbps, convertido desde la nota de voz para que suene también en iPhone). Si el archivo faltara, la página funciona en modo vista previa (las fotos avanzan solas cada 5 segundos).

Cada foto dura `duración del audio / número de fotos` (entre 4 y 16 segundos, ajustable en `js/config.js`), así la última foto coincide con el final de la voz.

## Ver en local

Basta con abrir `index.html` en el navegador. También se puede servir con:

```
python -m http.server 8000
```

## Decisiones de diseño

- Paleta "romantic pink + elegant gold" y tipografías Great Vibes / Cormorant Infant (sistema de diseño de ui-ux-pro-max), con Caveat para los textos de las polaroids.
- Íconos SVG propios en un sprite (sin emojis).
- Respeta `prefers-reduced-motion`, foco visible en todos los controles y áreas táctiles de al menos 44 px.
- Fotos en WebP en dos tamaños, con carga diferida y sin metadatos.
- `noindex` para que la página no aparezca en buscadores.
