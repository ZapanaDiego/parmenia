# Parmenia — Portal de Espacios | Universidad La Salle Arequipa

Portal web para consulta de disponibilidad y solicitud de espacios
(Auditorio Benito Campos 100 pax, Auditorio Ludolfo Ojeda 70 pax y Área Verde 300+ pax).

Sin backend, sin build y sin dependencias. Todo funciona en el navegador con `localStorage`.

## Demostración

[![Ver demostración en YouTube](https://img.youtube.com/vi/ZN_tWrY3n3E/maxresdefault.jpg)](https://youtu.be/ZN_tWrY3n3E?si=xBmukjc0-NUtc808)

> Video completo también en [demostracion-parmenia-espacios.mp4](demostracion-parmenia-espacios.mp4).

## Requisitos

- Navegador moderno (Chrome, Edge, Firefox, Safari).
- No requiere Node, npm ni base de datos.

## Cómo ejecutarlo en el navegador

### Opción 1 — Doble clic (más rápida)

1. Descarga o clona el repositorio:
   ```bash
   git clone https://github.com/ZapanaDiego/parmenia.git
   cd parmenia
   ```
2. Abre `Portal-Parmenia.html` con doble clic en tu navegador.

### Opción 2 — Servidor local (recomendada)

Evita restricciones de `file://` y simula un entorno real:

```bash
cd parmenia
python3 -m http.server 8000
```

Luego abre en el navegador:

```
http://localhost:8000/Portal-Parmenia.html
```

### Opción 3 — VS Code Live Server

1. Abre la carpeta en VS Code.
2. Instala la extensión **Live Server**.
3. Clic derecho sobre `Portal-Parmenia.html` → **Open with Live Server**.

## Estructura del proyecto

```
parmenia/
├── Portal-Parmenia.html          # Portal principal (app completa)
├── campus-parallax.css           # Estilos + escena parallax + responsive
├── campus-parallax.js            # Lógica parallax (20 capas, ResizeObserver)
├── imagenes/                     # 20 capas PNG del campus (cielo → ramas)
│   ├── capa_00_cielo.png
│   ├── capa_02_edificio_lasalle.png
│   └── ...
├── portal-espacios/              # Variante embebible / ligera
│   └── dist/index.html
├── demostracion-parmenia-espacios.mp4
└── README.md
```

| Archivo | Qué hace |
|---|---|
| `Portal-Parmenia.html` | Disponibilidad (Agenda + Semanal Lun–Dom 07:00–22:00), Mis solicitudes, Administración, selector Estudiante / Docente / Administrador |
| `campus-parallax.js/.css` | Fondo parallax del campus, héroe con accesos rápidos, rejilla semanal estilo Google Calendar |
| `imagenes/` | Capas visuales del parallax |
| `portal-espacios/dist/index.html` | Versión compacta alternativa del portal |

## Uso básico

1. En **Disponibilidad** elige fecha y espacio, haz clic en un hueco libre (o arrastra 30 min en Semana) para prefijar fecha/hora.
2. Completa el formulario (espacio, fecha, inicio/fin, asistentes, equipamiento).
3. Revisa en **Mis solicitudes** y, como **Administrador**, aprueba/rechaza en **Administración**.
4. Los datos se guardan en `localStorage` (`parmenia-reservas-v1`).
5. Botón de reinicio en la barra superior restaura los datos de prueba.
