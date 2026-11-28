# Parmenia — Portal de Espacios | Universidad La Salle Arequipa

Portal web para consulta de disponibilidad y solicitud de espacios
(Auditorio Benito Campos, Auditorio Ludolfo Ojeda y Área Verde).

## Demostración

[![Ver demostración en YouTube](https://img.youtube.com/vi/ZN_tWrY3n3E/maxresdefault.jpg)](https://youtu.be/ZN_tWrY3n3E?si=xBmukjc0-NUtc808)

> ▶️ [Ver video en YouTube](https://youtu.be/ZN_tWrY3n3E?si=xBmukjc0-NUtc808)

<video src="demostracion-parmenia-espacios.mp4" controls width="100%"></video>

> Si el reproductor no carga, [ver/descargar el video](demostracion-parmenia-espacios.mp4).

## Estructura

- `Portal-Parmenia.html` — portal principal (Disponibilidad / Mis solicitudes / Administración)
- `campus-parallax.js` / `campus-parallax.css` — escena parallax del campus (20 capas)
- `imagenes/` — capas PNG del parallax
- `portal-espacios/` — variante embebible del portal (`dist/index.html`)

## Uso local

Abrir `Portal-Parmenia.html` en el navegador. Sin build ni dependencias.

Reservas en `localStorage` (`parmenia-reservas-v1`).

## Datos de prueba

Botón de reinicio en la barra superior restaura el estado inicial.
