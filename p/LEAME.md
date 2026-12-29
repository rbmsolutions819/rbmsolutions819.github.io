# Propuestas de página RBM

Una ficha corta (`demos/<slug>/ficha.json`) más las fotos arman hasta 5 modelos de página completos, con reserva y panel. No se escribe HTML.

1. `demos/<slug>/fotos/*.jpg` y `demos/<slug>/ficha.json`
2. `python3 p/armar.py demos/<slug>`
3. `python3 p/revisar.py <slug>` y mirar la imagen
4. `python3 p/entregar.py /tmp/negocios.json` (JSON privado), commit y push

## Modelos
1 Arco: claro y elegante, foto en arco. Estética, spa, novias, psicología.
2 Noche: foto a pantalla completa, oscuro. Barbería, tatuajes, estética de lujo, gimnasio. Pide una foto vertical buena.
3 Cartel: nombre gigante y mucho carácter. Uñas, barbería, tatuajes, veterinaria. Nombre corto (`corto` de 10 letras o menos).
4 Perfil: tipo app con pestañas. Sirve para cualquiera.
5 Mosaico: bloques. Dental, fisio, nutrición, estética, veterinaria.

## Ficha
Obligatorio: slug, nombre, rubro, zona, color (#rrggbb de su marca), lema (máx. 52), intro (máx. 190), servicios (4 a 14), modelos ([1,2,5]).
- rubro: estetica, unas, pestanas, salon, barberia, spa, dental, vet, tattoo, fisio, nutricion, psico, gym, maquillaje, general
- corto: nombre corto para el encabezado. wa: 8 dígitos públicos. ig: usuario sin @
- servicios: {n, d?, p? (solo número, si lo publica), min? (si lo publica), cat?}
- fotos: {s:"fotos/x.jpg", t:"retrato"? (persona o portada), arco:1? (la mejor para el modelo 1), p:"50% 30%"? (encuadre)}
- duena: {n, r, t}; frase; datos: [["3","sedes"]]; sedes: [{n, d, m?}]; horario: [["Lunes a viernes","9 a. m. a 6 p. m."]]; faq; cierre; cierra: [0] (0 = domingo)

Ejemplo terminado: `demos/marel-estetic/`.
