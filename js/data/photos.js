/**
 * Fotos del regalo, en el orden en que aparecen en la galería y en el
 * modo recuerdos. Para cambiar un texto basta con editar `caption`.
 * Los archivos viven en assets/img/fotos/{full,thumb}/<id>.webp
 */
(function (Regalo) {
  'use strict';

  const photo = (id, width, height, caption, alt) => Object.freeze({ id, width, height, caption, alt });

  Regalo.photos = Object.freeze([
    photo('beso-mejilla-sonrisa', 972, 1296, 'Mi lugar favorito', 'Brayan le da un beso en la mejilla a Valentina mientras ella sonríe'),
    photo('valentina-labios-rojos', 900, 1600, 'Qué bonita eres, mi amor', 'Selfie de Valentina con labios rojos'),
    photo('sombreros-beso', 1280, 959, 'Tú y yo, siempre', 'Brayan y Valentina con sombreros grises dándose un beso'),
    photo('abrazo-espejo', 1200, 1600, 'Abrazarte es mi calma', 'Foto en el espejo de Brayan y Valentina abrazados'),
    photo('cuadro-byv', 1460, 688, 'B y V · 10·09·26', 'Cuadro pintado con las huellas de sus manos, dos pingüinos y las letras B y V'),
    photo('valentina-pintando', 1200, 1600, 'Tu sonrisa, mi paz', 'Valentina sonriendo en una mesa con pinturas'),
    photo('piscina-abrazo', 663, 958, 'Nuestro día de piscina', 'Brayan y Valentina abrazados en la piscina'),
    photo('besito-violeta', 972, 1296, 'Besitos que curan todo', 'Brayan y Valentina juntitos bajo una luz violeta'),
    photo('juntos-sonrisa', 972, 1296, 'Mi persona favorita', 'Brayan y Valentina sonriendo juntos al aire libre'),
    photo('valentina-noche', 900, 1600, 'Mi niña hermosa', 'Selfie de Valentina de noche'),
    photo('piscina-beso', 720, 1280, 'Contigo todo brilla', 'Brayan besa a Valentina en la mejilla dentro de la piscina'),
    photo('abrazo-aqua', 972, 1296, 'Mi hogar eres tú', 'Valentina y Brayan abrazados bajo una luz azul'),
    photo('sombreros-sonrisa', 1280, 959, 'Cómplices', 'Brayan y Valentina con sombreros sonriendo a la cámara'),
    photo('piscina-mariposas', 627, 901, 'Así de cerquita', 'Brayan abrazando a Valentina en la piscina'),
    photo('valentina-piscina', 627, 901, 'Mi sol', 'Valentina sonriendo dentro de la piscina'),
    photo('beso-aqua', 960, 1280, 'Te elegiría siempre', 'Brayan besa a Valentina en la mejilla bajo una luz turquesa'),
    photo('besito-blanco', 972, 1296, 'Mi casualidad más bonita', 'Valentina y Brayan haciendo trompita a la cámara'),
    photo('abrazo-snoopy', 900, 1600, 'Nuestro abrazo favorito', 'Brayan y Valentina abrazados con un sticker de Snoopy'),
    photo('piscina-collage', 720, 1280, 'Recuerdos que guardo', 'Collage en blanco y negro y color de un beso en la piscina'),
    photo('luz-aqua', 720, 1280, 'Bajo cualquier luz, tú', 'Valentina y Brayan juntos bajo una luz turquesa'),
    photo('brayan-selfie', 972, 1296, 'Pensando en ti', 'Selfie de Brayan'),
    photo('piscina-sonrisa', 720, 1280, 'Contigo soy feliz', 'Valentina sonríe en la piscina con Brayan detrás'),
    photo('sushi-juntos', 1200, 1600, 'Planes contigo', 'Caja de sushi sobre las piernas durante una salida juntos'),
    photo('piscina-beso-cuello', 627, 901, 'Mi refugio', 'Brayan le da un beso a Valentina en el cuello'),
    photo('brayan-espejo', 1200, 1600, 'Siempre tuyo', 'Brayan tomándose una foto en el espejo'),
    photo('beso-mejilla-corazon', 1200, 1600, 'Te amo', 'Brayan besa la mejilla de Valentina, que cierra los ojos'),
  ]);
})((window.Regalo = window.Regalo || {}));
