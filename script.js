const canvas = document.getElementById("painting");
const ctx = canvas.getContext("2d", { alpha: false });

const statusText = document.getElementById("status");
const progress = document.getElementById("progress");
const progressBar = document.getElementById("progressBar");
const dedication = document.getElementById("dedication");
const replay = document.getElementById("replay");

const photo = new Image();

// Lienzo para leer los colores de la fotografía.

const original = document.createElement("canvas");

const source = original.getContext("2d", {
    willReadFrequently: true
});

// Lienzo donde se guardan los fragmentos terminados.

const painting = document.createElement("canvas");

const paint = painting.getContext("2d", {
    alpha: false
});

// Configuración de la animación

const DURATION = 15000;
const START_DELAY = 400;
const BACKGROUND = "#080608";

const clamp = (n, min, max) =>
    Math.max(min, Math.min(max, n));

const random = (min, max) =>
    min + Math.random() * (max - min);

let pixels, width, height;
let animationId = 0;

// Obtener los colores de la fotografía

function readColor(x, y) {

    x = clamp(Math.round(x), 0, width - 1);
    y = clamp(Math.round(y), 0, height - 1);

    const i = (y * width + x) * 4;

    return [
        pixels[i],
        pixels[i + 1],
        pixels[i + 2]
    ];
}

// Calcular luminosidad

function light(x, y) {

    const [r, g, b] = readColor(x, y);

    return r * .299 + g * .587 + b * .114;
}

// Mezclar aleatoriamente los fragmentos

function shuffle(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}

// Crear pequeños fragmentos de pintura

function createLayer(
    step,
    length,
    thickness,
    density,
    detail = false
) {

    const fragments = [];

    for (let y = 0; y < height; y += step) {

        for (let x = 0; x < width; x += step) {

            const px = clamp(
                x + random(-step * .42, step * .42),
                0,
                width - 1
            );

            const py = clamp(
                y + random(-step * .42, step * .42),
                0,
                height - 1
            );

            const d = Math.max(1, step / 2);

            const gx =
                light(px + d, py) - light(px - d, py);

            const gy =
                light(px, py + d) - light(px, py - d);

            const edge = Math.hypot(gx, gy);

            if (
                Math.random() >
                (detail && edge > 20 ? 1 : density)
            ) {
                continue;
            }

            // Orientación de cada fragmento

            const angle = edge > 10
                ? Math.atan2(gy, gx)
                + Math.PI / 2
                + random(-.30, .30)
                : -.4 + random(-.7, .7);

            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            const rx = length * random(.8, 1.25) / 2;
            const ry = thickness * random(.8, 1.2) / 2;

            // Generar formas irregulares

            const points = [];

            for (let k = 0; k < 8; k++) {

                const theta = k * Math.PI * 2 / 8;

                const a =
                    Math.cos(theta) * rx * random(.82, 1.18);

                const b =
                    Math.sin(theta) * ry * random(.82, 1.18);

                points.push([
                    a * cos - b * sin,
                    a * sin + b * cos
                ]);
            }

            // Color de cada fragmento

            const variation = random(-6, 8);

            const [r, g, b] = readColor(px, py).map(
                c => Math.round(
                    clamp(c + variation, 0, 255)
                )
            );

            fragments.push({

                x: px,

                y: py,

                points,

                color: `rgb(${r},${g},${b})`,

                offsetX: random(-12, 12),

                offsetY: random(-12, 12)
            });
        }
    }

    return shuffle(fragments);
}

// Dibujar y animar individualmente cada fragmento

function drawFragment(context, fragment, amount = 1) {

    const ease = 1 - Math.pow(1 - amount, 3);

    const scale = .22 + .78 * ease;

    const x =
        fragment.x + fragment.offsetX * (1 - ease);

    const y =
        fragment.y + fragment.offsetY * (1 - ease);

    context.globalAlpha = .25 + .75 * ease;

    context.fillStyle = fragment.color;

    context.beginPath();

    fragment.points.forEach(([dx, dy], index) => {

        const finalX = x + dx * scale;

        const finalY = y + dy * scale;

        if (index === 0) {

            context.moveTo(finalX, finalY);

        } else {

            context.lineTo(finalX, finalY);

        }

    });

    context.closePath();

    context.fill();

    context.globalAlpha = 1;
}

// Crear las diferentes fases de la animación

function createTimeline() {

    const layers = [

        // Fragmentos iniciales separados

        {
            fragments: createLayer(25, 22, 10, 1),
            time: .32,
            appear: 360
        },

        // Completar los espacios vacíos

        {
            fragments: createLayer(15, 22, 11, 1),
            time: .28,
            appear: 250
        },

        // Formación de los rostros

        {
            fragments: createLayer(9, 14, 8, 1),
            time: .23,
            appear: 150
        },

        // Detalles pequeños y textura final

        {
            fragments: createLayer(5, 8, 5, .72, true),
            time: .17,
            appear: 65
        }

    ];

    let offset = START_DELAY;

    const timeline = [];

    for (const layer of layers) {

        const duration = DURATION * layer.time;

        const count = layer.fragments.length;

        layer.fragments.forEach((fragment, index) => {

            fragment.start = offset
                + (index / count)
                * (duration - layer.appear);

            fragment.appear = layer.appear;

            timeline.push(fragment);
        });

        offset += duration;
    }

    return timeline;
}

// Iniciar la pintura

function startPainting() {

    cancelAnimationFrame(animationId);

    dedication.classList.remove("visible");

    replay.disabled = true;

    statusText.hidden = false;

    progress.hidden = false;

    progressBar.style.width = "0%";

    painting.width = width;
    painting.height = height;

    // Fondo inicial completamente oscuro

    paint.fillStyle = BACKGROUND;

    paint.fillRect(0, 0, width, height);

    ctx.fillStyle = BACKGROUND;

    ctx.fillRect(0, 0, width, height);

    const timeline = createTimeline();

    const reduced = matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let committed = 0;

    let visible = 0;

    let start = null;

    function animate(now) {

        if (start === null) start = now;

        const elapsed = reduced
            ? DURATION + START_DELAY
            : now - start;

        // Activar fragmentos progresivamente

        while (
            visible < timeline.length &&
            timeline[visible].start <= elapsed
            ) {
            visible++;
        }

        // Guardar los fragmentos que ya se acomodaron

        while (

            committed < visible &&

            timeline[committed].start
            + timeline[committed].appear <= elapsed

            ) {

            drawFragment(
                paint,
                timeline[committed]
            );

            committed++;
        }

        // Mostrar las piezas terminadas

        ctx.drawImage(painting, 0, 0);

        // Animar solamente los fragmentos nuevos

        for (let i = committed; i < visible; i++) {

            const fragment = timeline[i];

            const amount = clamp(

                (elapsed - fragment.start)
                / fragment.appear,

                0,

                1
            );

            drawFragment(ctx, fragment, amount);
        }

        // Actualizar la barra de progreso

        const percentage = clamp(

            (elapsed - START_DELAY) / DURATION * 100,

            0,

            100
        );

        progressBar.style.width = `${percentage}%`;

        // Continuar o finalizar la animación

        if (committed < timeline.length) {

            animationId = requestAnimationFrame(animate);

        } else {

            progressBar.style.width = "100%";

            statusText.hidden = true;

            progress.hidden = true;

            dedication.classList.add("visible");

            replay.disabled = false;
        }
    }

    animationId = requestAnimationFrame(animate);
}

// Cargar nuestra fotografía

photo.onload = () => {

    width = Math.min(1120, photo.naturalWidth);

    height = Math.round(
        width * photo.naturalHeight / photo.naturalWidth
    );

    canvas.width = original.width = width;

    canvas.height = original.height = height;

    source.drawImage(photo, 0, 0, width, height);

    pixels = source.getImageData(
        0,
        0,
        width,
        height
    ).data;

    startPainting();
};

// Controlar errores

photo.onerror = () => {

    statusText.textContent =
        "No se encontró la foto. Revisa assets/nosotros.jpg";

    progress.hidden = true;
};

// Volver a reproducir el efecto

replay.addEventListener("click", startPainting);

// Fotografía

photo.src = "./assets/nosotros.jpeg";