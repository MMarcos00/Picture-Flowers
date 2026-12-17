(() => {

    // =========================================
    // ELEMENTOS
    // =========================================

    const byId = id => document.getElementById(id);

    const canvas = byId("bloom");

    const reduced = matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // =========================================
    // FRASES DE AMOR
    // =========================================

    const messages = [

        ["Español", "Te amo"],
        ["Inglés", "I love you"],
        ["Francés", "Je t’aime"],
        ["Italiano", "Ti amo"],
        ["Portugués", "Eu te amo"],
        ["Alemán", "Ich liebe dich"],
        ["Japonés", "愛してる"],
        ["Coreano", "사랑해"],
        ["Chino", "我爱你"],
        ["Turco", "Seni seviyorum"],
        ["Griego", "Σ’ αγαπώ"],
        ["Polaco", "Kocham cię"],
        ["Rumano", "Te iubesc"],
        ["Finés", "Rakastan sinua"],
        ["Sueco", "Jag älskar dig"],
        ["Danés", "Jeg elsker dig"],
        ["Noruego", "Jeg elsker deg"],
        ["Tagalo", "Mahal kita"],
        ["Neerlandés", "Ik hou van jou"],
        ["Catalán", "T’estimo"],
        ["Euskera", "Maite zaitut"],
        ["Checo", "Miluji tě"],
        ["Húngaro", "Szeretlek"],
        ["Croata", "Volim te"],
        ["Indonesio", "Aku cinta kamu"],
        ["Suajili", "Nakupenda"],
        ["Ruso", "Я тебя люблю"],
        ["Ucraniano", "Я тебе кохаю"],
        ["Gallego", "Quérote"],
        ["Esperanto", "Mi amas vin"]

    ];

    // =========================================
    // CONFIGURACIÓN GENERAL
    // =========================================

    const { sin, cos, PI, random } = Math;

    const colors = [

        "#ff759b",
        "#ffabc0",
        "#f24c80",
        "#ffc6bc",
        "#e03469",
        "#ff91ab",
        "#75ce9b",
        "#419775"

    ];

    const pieces = [];

    const labels = new Map();

    // =========================================
    // TEXTURA COMPARTIDA
    // =========================================

    const atlas = document.createElement("canvas");

    atlas.width = 2048;

    atlas.height = 1024;

    const ink = atlas.getContext("2d");

    ink.font = "22px Georgia, serif";

    let col = 2;

    let rowY = 2;

    // =========================================
    // CREACIÓN DE PARTÍCULAS
    // =========================================

    function add(a, b, tone, tilt, size) {

        const label = random() < 0.12

            ? "Daniela"

            : messages[
                Math.floor(random() * messages.length)
                ][1];

        const key = tone + "|" + label;

        if (!labels.has(key)) {

            const width =
                Math.ceil(ink.measureText(label).width) + 8;

            if (col + width >= 2048) {

                col = 2;

                rowY += 38;
            }

            ink.fillStyle = colors[tone];

            ink.fillText(
                label,
                col + 4,
                rowY + 24
            );

            labels.set(key, [

                col,
                rowY,
                width

            ]);

            col += width + 4;
        }

        const delay = tone >= 6

            ? 0.12 + (1.44 - a[1]) * 1.25

            : 1.3 + random() * 2.6;

        pieces.push({

            a,

            b,

            uv: labels.get(key),

            size,

            delay,

            dx: random() * 3.1 - 1.55,

            dy: random() * 2.6 - 1.3,

            cs: cos(tilt),

            sn: sin(tilt),

            layer: tone >= 6

                ? 0

                : Math.max(
                    0,
                    1 - Math.hypot(b[0], b[2])
                )

        });
    }

    // =========================================
    // GEOMETRÍA TRIDIMENSIONAL DE LA FLOR
    // =========================================

    function grow() {

        // Cinco capas de pétalos

        for (let layer = 0; layer < 5; layer++) {

            const count = 8 - layer;

            const f = layer / 4;

            for (let k = 0; k < count; k++) {

                const angle =
                    k * 2 * PI / count + layer * 2.4;

                for (let row = 0; row < 29; row++) {

                    const t = (row + 1) / 29;

                    const width = Math.pow(
                        sin(t * 2.33),
                        0.62
                    );

                    const n = Math.ceil(
                        (15 - 6 * f) * width
                    );

                    for (let j = 0; j < n; j++) {

                        const u =
                            2 * (j + random() * 0.75)
                            / n - 1;

                        const theta =
                            angle
                            + u * width * 4.15 / count
                            + 0.23 * t;

                        const rim =
                            0.07 * cos(3 * theta + layer)
                            + 0.025 * sin(8 * theta);

                        // Flor cerrada

                        const closed =
                            (0.12 + 0.48 * sin(t * 2.36))
                            * (1 - 0.68 * f);

                        // Flor abierta

                        const radius =

                            (0.08 + t * (1.01 - 0.78 * f))

                            * (1 - 0.25 * u * u)

                            + rim * t * 0.32;

                        const y =

                            0.1

                            - t * (0.55 + f * 0.37)

                            + 0.22 * sin(t * PI)

                            - rim * t

                            + 0.19 * u * u * t;

                        const tone = row > 26

                            ? 3

                            : [0, 1, 2, 4, 5][
                            (layer + k) % 5
                                ];

                        add(

                            [
                                closed * cos(theta),

                                0.1 - 1.08 * t
                                + 0.12 * u * u,

                                closed * sin(theta)
                            ],

                            [
                                radius * cos(theta),

                                y,

                                radius * sin(theta)
                            ],

                            tone,

                            0.24 * sin(theta)
                            + 0.32 * u,

                            0.015 + random() * 0.009

                        );
                    }
                }
            }
        }

        // =====================================
        // TALLO
        // =====================================

        for (let i = 0; i < 470; i++) {

            const t = random();

            const x =
                0.07 * sin(4 * t)
                + 0.04 * (random() - 0.5);

            const p = [

                x,

                0.13 + t * 1.29,

                0.04 * random()

            ];

            add(

                p,

                p,

                i % 2 + 6,

                1.48,

                0.018

            );
        }

        // =====================================
        // HOJAS
        // =====================================

        for (const side of [-1, 1]) {

            for (let i = 0; i < 440; i++) {

                const t = random();

                const u =
                    (random() - 0.5) * sin(PI * t);

                const p = [

                    side * 0.72 * t + 0.045,

                    0.89
                    - 0.49 * t
                    + 0.30 * u
                    + (side === 1 ? -0.18 : 0),

                    u * 0.24

                ];

                add(

                    p,

                    p,

                    i % 2 + 6,

                    -side * 0.59,

                    0.017

                );
            }
        }
    }

    // =========================================
    // MOTOR GRÁFICO OPTIMIZADO
    // =========================================

    function renderer() {

        const gl = canvas.getContext("webgl", {

            alpha: true,

            antialias: false,

            depth: false

        });

        // Alternativa para dispositivos sin WebGL

        if (!gl) {

            const ctx = canvas.getContext("2d");

            for (const uv of labels.values()) {

                const img = document.createElement("canvas");

                img.width = uv[2];

                img.height = 34;

                img.getContext("2d").drawImage(

                    atlas,

                    uv[0],

                    uv[1],

                    uv[2],

                    34,

                    0,

                    0,

                    uv[2],

                    34

                );

                uv.img = img;
            }

            return {

                fallback: true,

                begin() {

                    ctx.setTransform(1, 0, 0, 1, 0, 0);

                    ctx.clearRect(
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );
                },

                put(p, x, y, s, alpha) {

                    const l = p.uv[2];

                    ctx.setTransform(

                        p.cs * s,

                        p.sn * s,

                        -p.sn * s,

                        p.cs * s,

                        x,

                        y

                    );

                    ctx.globalAlpha = alpha;

                    ctx.drawImage(
                        p.uv.img,
                        -l / 2,
                        -17
                    );
                },

                finish() {}

            };
        }

        // =====================================
        // CONFIGURACIÓN WEBGL
        // =====================================

        const program = gl.createProgram();

        function compile(type, src) {

            const shader = gl.createShader(type);

            gl.shaderSource(shader, src);

            gl.compileShader(shader);

            if (!gl.getShaderParameter(
                shader,
                gl.COMPILE_STATUS
            )) {

                throw Error(
                    gl.getShaderInfoLog(shader)
                );
            }

            gl.attachShader(program, shader);

            gl.deleteShader(shader);
        }

        // Procesamiento de vértices

        compile(gl.VERTEX_SHADER, `

            attribute vec4 posUV;

            attribute float opacity;

            uniform vec2 viewport;

            varying mediump vec2 uv;

            varying mediump float fade;

            void main() {

                gl_Position = vec4(

                    posUV.xy / viewport
                    * vec2(2.0, -2.0)
                    + vec2(-1.0, 1.0),

                    0.0,

                    1.0
                );

                uv = posUV.zw / vec2(
                    2048.0,
                    1024.0
                );

                fade = opacity;
            }

        `);

        // Procesamiento de colores y transparencias

        compile(gl.FRAGMENT_SHADER, `

            precision mediump float;

            varying vec2 uv;

            varying float fade;

            uniform sampler2D letters;

            void main() {

                gl_FragColor =
                    texture2D(letters, uv) * fade;
            }

        `);

        gl.linkProgram(program);

        if (!gl.getProgramParameter(
            program,
            gl.LINK_STATUS
        )) {

            throw Error(
                gl.getProgramInfoLog(program)
            );
        }

        gl.useProgram(program);

        const view = gl.getUniformLocation(
            program,
            "viewport"
        );

        // Textura compartida

        gl.bindTexture(
            gl.TEXTURE_2D,
            gl.createTexture()
        );

        gl.pixelStorei(
            gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,
            true
        );

        gl.texImage2D(

            gl.TEXTURE_2D,

            0,

            gl.RGBA,

            gl.RGBA,

            gl.UNSIGNED_BYTE,

            atlas

        );

        gl.texParameteri(

            gl.TEXTURE_2D,

            gl.TEXTURE_MIN_FILTER,

            gl.LINEAR_MIPMAP_LINEAR

        );

        gl.generateMipmap(gl.TEXTURE_2D);

        gl.enable(gl.BLEND);

        gl.blendFunc(
            gl.ONE,
            gl.ONE_MINUS_SRC_ALPHA
        );

        // Reservar memoria una sola vez

        const data = new Float32Array(
            pieces.length * 20
        );

        const indices = new Uint16Array(
            pieces.length * 6
        );

        for (let i = 0; i < pieces.length; i++) {

            const n = 4 * i;

            indices.set(

                [
                    n,
                    n + 1,
                    n + 2,
                    n + 2,
                    n + 3,
                    n
                ],

                6 * i

            );
        }

        gl.bindBuffer(

            gl.ELEMENT_ARRAY_BUFFER,

            gl.createBuffer()

        );

        gl.bufferData(

            gl.ELEMENT_ARRAY_BUFFER,

            indices,

            gl.STATIC_DRAW

        );

        gl.bindBuffer(

            gl.ARRAY_BUFFER,

            gl.createBuffer()

        );

        gl.bufferData(

            gl.ARRAY_BUFFER,

            data.byteLength,

            gl.DYNAMIC_DRAW

        );

        const attributes = [

            ["posUV", 4, 0],

            ["opacity", 1, 16]

        ];

        for (const [name, len, offset] of attributes) {

            const loc = gl.getAttribLocation(
                program,
                name
            );

            gl.enableVertexAttribArray(loc);

            gl.vertexAttribPointer(

                loc,

                len,

                gl.FLOAT,

                false,

                20,

                offset

            );
        }

        let cursor = 0;

        function vertex(x, y, u, v, a) {

            data[cursor++] = x;

            data[cursor++] = y;

            data[cursor++] = u;

            data[cursor++] = v;

            data[cursor++] = a;
        }

        return {

            begin() {

                cursor = 0;

                gl.viewport(

                    0,

                    0,

                    canvas.width,

                    canvas.height

                );

                gl.uniform2f(

                    view,

                    canvas.width,

                    canvas.height

                );

                gl.clear(gl.COLOR_BUFFER_BIT);
            },

            put(p, x, y, s, alpha) {

                const u = p.uv[0];

                const v = p.uv[1];

                const l = p.uv[2];

                const a = p.cs * s * l * 0.5;

                const b = p.sn * s * l * 0.5;

                const c = -p.sn * s * 17;

                const d = p.cs * s * 17;

                vertex(
                    x - a - c,
                    y - b - d,
                    u,
                    v,
                    alpha
                );

                vertex(
                    x + a - c,
                    y + b - d,
                    u + l,
                    v,
                    alpha
                );

                vertex(
                    x + a + c,
                    y + b + d,
                    u + l,
                    v + 34,
                    alpha
                );

                vertex(
                    x - a + c,
                    y - b + d,
                    u,
                    v + 34,
                    alpha
                );
            },

            finish() {

                gl.bufferSubData(

                    gl.ARRAY_BUFFER,

                    0,

                    data.subarray(0, cursor)

                );

                gl.drawElements(

                    gl.TRIANGLES,

                    cursor / 20 * 6,

                    gl.UNSIGNED_SHORT,

                    0

                );
            }

        };
    }

    // =========================================
    // VARIABLES DE LA CÁMARA
    // =========================================

    let engine;

    let active = false;

    let frame = 0;

    let last = 0;

    let elapsed = 0;

    let angle = 0;

    let pitch = 0.42;

    let zoom = 1;

    let targetAngle = 0;

    let targetPitch = 0.42;

    let targetZoom = 1;

    let manual = false;

    let focus = 0;

    let lastWord = -1;

    const pointers = new Map();

    const clamp = (x, min, max) =>

        Math.max(min, Math.min(max, x));

    // Suavizado de movimientos

    const smooth = x => {

        x = clamp(x, 0, 1);

        return x * x * (3 - 2 * x);
    };

    // =========================================
    // RESOLUCIÓN ADAPTABLE
    // =========================================

    function resize() {

        const ratio = Math.min(

            window.devicePixelRatio || 1,

            1.75

        );

        canvas.width = Math.round(
            canvas.clientWidth * ratio
        );

        canvas.height = Math.round(
            canvas.clientHeight * ratio
        );
    }

    // =========================================
    // RESTABLECER CÁMARA
    // =========================================

    function reset() {

        manual = false;

        targetZoom = 1;

        targetPitch = 0.42;

        byId("zoom").textContent = "Acercar";
    }

    // =========================================
    // ANIMACIÓN CINEMATOGRÁFICA
    // =========================================

    function draw(now) {

        if (!active) return;

        const dt = last

            ? Math.min(0.1, (now - last) * 0.001)

            : 0;

        last = now;

        elapsed += dt;

        const time = reduced ? 18 : elapsed;

        // Acercamiento automático

        const enter = smooth(
            (time - 2) / 5
        );

        // Alejamiento automático

        const leave = smooth(
            (time - 10) / 5
        );

        const close = enter - leave;

        if (!manual) {

            // Rotación vertical de la cámara

            targetPitch =

                0.24

                + 0.63 * enter

                - 0.35 * leave

                + (
                    reduced
                        ? 0
                        : 0.06 * sin(time * 0.48)
                );

            // Acercamiento a los pétalos

            targetZoom = 1 + close * 0.66;

            // Rotación horizontal

            if (!reduced) {

                targetAngle +=

                    dt * (0.17 + 0.21 * close);
            }
        }

        // Movimiento suave de la cámara

        const ease = reduced

            ? 1

            : 1 - Math.exp(
            -dt * (manual ? 18 : 5)
        );

        pitch += (targetPitch - pitch) * ease;

        angle += (targetAngle - angle) * ease;

        zoom += (targetZoom - zoom) * ease;

        focus += (

            (
                manual

                    ? 0.34 * smooth(zoom - 1)

                    : 0.36 * close
            )

            - focus

        ) * ease;

        const ca = cos(angle);

        const sa = sin(angle);

        const cp = cos(pitch);

        const sp = sin(pitch);

        const w = canvas.width;

        const h = canvas.height;

        const unit = Math.min(

            w / 2.48,

            h / 2.85

        ) * zoom;

        engine.begin();

        // Reducir partículas en equipos sin WebGL

        const step = engine.fallback ? 4 : 1;

        // =====================================
        // DIBUJAR LA FLOR
        // =====================================

        for (

            let i = 0;

            i < pieces.length;

            i += step

        ) {

            const p = pieces[i];

            const a = p.a;

            const b = p.b;

            const t = smooth(

                (time - p.delay) / 1.65

            );

            if (

                t === 0 ||

                (t < 0.8 && i % 13 !== 0)

            ) {

                continue;
            }

            // Apertura progresiva de los pétalos

            const open = smooth(

                (time - 4.3 - 2.3 * p.layer)

                / 4.2

            );

            const X =

                a[0] + (b[0] - a[0]) * open;

            const Y =

                a[1] + (b[1] - a[1]) * open

                + focus;

            const Z =

                a[2] + (b[2] - a[2]) * open;

            // Rotación horizontal

            const x = X * ca - Z * sa;

            const z = X * sa + Z * ca;

            // Rotación vertical

            const y = Y * cp + z * sp;

            const depth = z * cp - Y * sp;

            // Perspectiva tridimensional

            const scale =

                unit / (1 - 0.105 * depth);

            const px =

                w * 0.5

                + (x + p.dx * (1 - t)) * scale;

            const py =

                h * 0.46

                + (y + p.dy * (1 - t)) * scale;

            const s = (

                p.size

                * scale

                * (engine.fallback ? 1.55 : 1.05)

                + 17 * (1 - t)

            ) / 22;

            const margin =

                p.uv[2] * s * 0.6;

            // Evitar procesamiento fuera de pantalla

            if (

                px < -margin ||

                py < -margin ||

                px > w + margin ||

                py > h + margin

            ) {

                continue;
            }

            // Iluminación según profundidad

            const alpha = clamp(

                0.52 + depth * 0.31,

                0.14,

                0.96

            );

            engine.put(

                p,

                px,

                py,

                s,

                i % 13 === 0

                    ? (
                    0.82 + (alpha - 0.82) * t
                ) * smooth(t * 6)

                    : alpha * smooth(
                    (t - 0.8) * 5
                )

            );
        }

        engine.finish();

        // =====================================
        // FRASES AUTOMÁTICAS
        // =====================================

        const word =

            Math.floor(elapsed / 3.6)

            % messages.length;

        if (lastWord !== word) {

            lastWord = word;

            byId("words").textContent =

                messages[word][1] + ", Daniela";

            byId("language").textContent =

                messages[word][0];
        }

        frame = requestAnimationFrame(draw);
    }

    // =========================================
    // CAMBIAR ENTRE PANTALLAS
    // =========================================

    function change(show) {

        active = show;

        pointers.clear();

        last = 0;

        byId("portrait").hidden = show;

        byId("rose").hidden = !show;

        document.body.classList.toggle(

            "in-bloom",

            show

        );

        cancelAnimationFrame(frame);

        if (show) {

            resize();

            if (!engine) {

                grow();

                pieces.unshift(

                    ...pieces.splice(-1350)

                );

                engine = renderer();
            }

            frame = requestAnimationFrame(draw);
        }

        byId(show ? "back" : "next").focus({

            preventScroll: true

        });

        window.scrollTo(0, 0);
    }

    // =========================================
    // CONTROL MANUAL DE LA CÁMARA
    // =========================================

    function takeControl() {

        if (!manual) {

            manual = true;

            targetAngle = angle;

            targetPitch = pitch;

            targetZoom = zoom;
        }
    }

    // =========================================
    // ZOOM
    // =========================================

    function magnify(value) {

        takeControl();

        targetZoom = clamp(

            value,

            0.6,

            6

        );

        byId("zoom").textContent =

            targetZoom > 1.1

                ? "Alejar"

                : "Acercar";
    }

    // =========================================
    // ROTACIÓN HORIZONTAL Y VERTICAL
    // =========================================

    function rotate(dx, dy) {

        takeControl();

        targetAngle += dx * 0.011;

        targetPitch = clamp(

            targetPitch + dy * 0.009,

            -1.48,

            1.48

        );
    }

    // =========================================
    // DISTANCIA ENTRE DOS DEDOS
    // =========================================

    function distance() {

        const [a, b] = pointers.values();

        return Math.max(

            1,

            Math.hypot(

                a.x - b.x,

                a.y - b.y

            )
        );
    }

    // =========================================
    // INTERACCIÓN TÁCTIL
    // =========================================

    canvas.onpointerdown = event => {

        if (pointers.size >= 2) return;

        takeControl();

        canvas.setPointerCapture(
            event.pointerId
        );

        pointers.set(event.pointerId, {

            x: event.clientX,

            y: event.clientY

        });
    };

    canvas.onpointermove = event => {

        const p = pointers.get(
            event.pointerId
        );

        if (!p) return;

        const pinch = pointers.size === 2;

        const before = pinch

            ? distance()

            : 0;

        if (!pinch) {

            rotate(

                event.clientX - p.x,

                event.clientY - p.y

            );
        }

        p.x = event.clientX;

        p.y = event.clientY;

        // Zoom con dos dedos

        if (pinch) {

            magnify(

                targetZoom * distance() / before

            );
        }
    };

    canvas.onpointerup =

        canvas.onpointercancel =

            canvas.onlostpointercapture = event => {

                pointers.delete(event.pointerId);
            };

    // =========================================
    // ZOOM CON LA RUEDA DEL MOUSE
    // =========================================

    canvas.addEventListener(

        "wheel",

        event => {

            event.preventDefault();

            magnify(

                targetZoom * Math.exp(

                    -clamp(

                        event.deltaY,

                        -180,

                        180

                    ) * 0.002

                )
            );
        },

        {

            passive: false

        }

    );

    // =========================================
    // RECUPERACIÓN DE WEBGL
    // =========================================

    canvas.addEventListener(

        "webglcontextlost",

        event => {

            event.preventDefault();

            cancelAnimationFrame(frame);
        }

    );

    canvas.addEventListener(

        "webglcontextrestored",

        () => {

            engine = renderer();

            if (active) {

                frame = requestAnimationFrame(draw);
            }
        }

    );

    // =========================================
    // VOLVER A FLORECER
    // =========================================

    byId("again").onclick = () => {

        elapsed = 0;

        angle = 0;

        targetAngle = 0;

        focus = 0;

        zoom = 1;

        pitch = 0.24;

        reset();
    };

    // =========================================
    // CENTRAR LA CÁMARA
    // =========================================

    byId("reset").onclick = () => {

        reset();

        targetAngle =

            Math.round(

                angle / (2 * PI)

            ) * 2 * PI;
    };

    // =========================================
    // BOTÓN DE ZOOM
    // =========================================

    byId("zoom").onclick = () => {

        magnify(

            targetZoom > 1.1 ? 1 : 3

        );
    };

    // =========================================
    // NAVEGACIÓN
    // =========================================

    byId("next").onclick = () => {

        change(true);
    };

    byId("back").onclick = () => {

        change(false);
    };

    // Mostrar flecha al iniciar la experiencia

    document.addEventListener(

        "eternal:start",

        () => {

            byId("next").hidden = false;
        }

    );

    // =========================================
    // AJUSTE AUTOMÁTICO DE PANTALLA
    // =========================================

    window.addEventListener(

        "resize",

        () => {

            if (active) {

                resize();
            }
        }

    );

    // =========================================
    // CONTROLES DE TECLADO
    // =========================================

    window.addEventListener("keydown", event => {

        if (

            byId("next").hidden ||

            byId("musicDialog").open

        ) {

            return;
        }

        if (

            active &&

            event.target === canvas &&

            event.key.startsWith("Arrow")

        ) {

            event.preventDefault();

            rotate(

                ({

                    ArrowLeft: -12,

                    ArrowRight: 12

                })[event.key] || 0,

                ({

                    ArrowUp: -12,

                    ArrowDown: 12

                })[event.key] || 0

            );

        } else if (

            !active &&

            event.key === "ArrowRight"

        ) {

            change(true);

        } else if (

            active && (

                event.key === "ArrowLeft" ||

                event.key === "Escape"

            )

        ) {

            change(false);
        }
    });

})();