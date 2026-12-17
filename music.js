(() => {

    const audio = document.getElementById(
        "backgroundMusic"
    );

    const dialog = document.getElementById(
        "musicDialog"
    );

    const message = document.getElementById(
        "musicMessage"
    );

    const playButton = document.getElementById(
        "musicPlay"
    );

    const skipButton = document.getElementById(
        "musicSkip"
    );

    // =========================================
    // CONFIGURACIÓN
    // =========================================

    audio.loop = true;

    audio.volume = 0.45;

    let started = false;

    let attempt = 0;

    let timeout;

    // =========================================
    // CERRAR VENTANA
    // =========================================

    function closeDialog() {

        if (dialog.open) {

            if (typeof dialog.close === "function") {

                dialog.close();

            } else {

                dialog.removeAttribute("open");
            }
        }
    }

    // =========================================
    // COMENZAR EXPERIENCIA
    // =========================================

    function begin() {

        closeDialog();

        if (!started) {

            started = true;

            document.dispatchEvent(
                new Event("eternal:start")
            );
        }
    }

    // =========================================
    // MOSTRAR VENTANA
    // =========================================

    function showDialog(text, unavailable = false) {

        message.textContent = text;

        playButton.disabled = unavailable;

        if (!dialog.open) {

            if (typeof dialog.showModal === "function") {

                dialog.showModal();

            } else {

                dialog.setAttribute("open", "");
            }
        }

        if (unavailable) {

            skipButton.focus();

        } else {

            playButton.focus();
        }
    }

    // =========================================
    // CANCELAR INTENTOS FALLIDOS
    // =========================================

    function stopAttempt() {

        attempt++;

        clearTimeout(timeout);

        audio.pause();
    }

    function unavailable() {

        stopAttempt();

        showDialog(
            "No se pudo cargar la canción. Puedes continuar sin música.",
            true
        );
    }

    // =========================================
    // REPRODUCIR MÚSICA
    // =========================================

    async function playMusic() {

        const currentAttempt = ++attempt;

        clearTimeout(timeout);

        playButton.disabled = true;

        if (audio.error) {

            unavailable();

            return;
        }

        timeout = setTimeout(() => {

            if (currentAttempt !== attempt) return;

            stopAttempt();

            showDialog(
                "La canción tarda en cargar. Puedes intentarlo nuevamente."
            );

        }, 6000);

        try {

            await audio.play();

            if (currentAttempt !== attempt) return;

            clearTimeout(timeout);

            playButton.disabled = false;

            begin();

        } catch (error) {

            if (currentAttempt !== attempt) return;

            clearTimeout(timeout);

            if (
                audio.error ||
                error.name === "NotSupportedError"
            ) {

                unavailable();

            } else {

                showDialog(
                    "Este recuerdo tiene una canción especial. Toca el botón para escucharla."
                );
            }
        }
    }

    // =========================================
    // CONTINUAR SIN MÚSICA
    // =========================================

    function continueWithoutMusic() {

        stopAttempt();

        begin();
    }

    playButton.addEventListener(
        "click",
        playMusic
    );

    skipButton.addEventListener(
        "click",
        continueWithoutMusic
    );

    dialog.addEventListener("cancel", event => {

        event.preventDefault();

        continueWithoutMusic();
    });

    audio.addEventListener("error", () => {

        if (!started) {

            unavailable();
        }
    });

    // Reproducción automática

    playMusic();

})();