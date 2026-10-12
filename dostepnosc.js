(() => {
    "use strict";

    const STORAGE_KEY = "bankomat3000_accessibility_v1";
    const DEFAULTS = { brightness: 100, fontScale: 100, mode: "dark" };
    const MODES = ["dark", "light", "invert", "high-contrast"];

    function clamp(value, min, max) {
        const number = Number(value);
        return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : min;
    }

    function loadSettings() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
            if (!saved || typeof saved !== "object") return { ...DEFAULTS };
            return {
                brightness: clamp(saved.brightness ?? DEFAULTS.brightness, 70, 130),
                fontScale: clamp(saved.fontScale ?? DEFAULTS.fontScale, 100, 130),
                mode: MODES.includes(saved.mode) ? saved.mode : DEFAULTS.mode
            };
        } catch (error) {
            return { ...DEFAULTS };
        }
    }

    let settings = loadSettings();

    function saveSettings() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch (error) {
            // Strona nadal działa, nawet gdy przeglądarka blokuje localStorage.
        }
    }

    function addMediaCorrectionStyle() {
        if (document.getElementById("a11y-media-correction")) return;
        const style = document.createElement("style");
        style.id = "a11y-media-correction";
        style.textContent = `
            html[data-a11y-mode="light"] img,
            html[data-a11y-mode="light"] video,
            html[data-a11y-mode="light"] canvas,
            html[data-a11y-mode="light"] iframe {
                filter: invert(1) hue-rotate(180deg) !important;
            }
            html[data-a11y-mode="invert"] img,
            html[data-a11y-mode="invert"] video,
            html[data-a11y-mode="invert"] canvas,
            html[data-a11y-mode="invert"] iframe {
                filter: invert(1) !important;
            }
        `;
        document.head.appendChild(style);
    }

    function applySettings() {
        const root = document.documentElement;
        const brightness = settings.brightness / 100;
        root.dataset.a11yMode = settings.mode;
        root.style.zoom = settings.fontScale + "%";

        if (settings.mode === "light") {
            root.style.filter = `invert(1) hue-rotate(180deg) brightness(${brightness})`;
        } else if (settings.mode === "invert") {
            root.style.filter = `invert(1) brightness(${brightness})`;
        } else {
            // W trybie wysokiego kontrastu CSS wymusza czarne tła i żółte elementy.
            root.style.filter = `brightness(${brightness})`;
        }
    }

    function translate(text) {
        // jezyki.js udostępnia tłumacza; bez niego zostaje tekst polski.
        return typeof window.ATM_TRANSLATE === "function" ? window.ATM_TRANSLATE(text) : text;
    }

    function setStatus(text) {
        const status = document.getElementById("accessibilityStatus");
        if (status) status.textContent = translate(text);
    }

    // Strona, z której użytkownik wszedł w ustawienia dostępności (żeby przycisk „Powrót” wracał dokładnie tam).
    const RETURN_KEY = "bankomat3000_a11y_return_url";

    function rememberReturnUrl() {
        try {
            sessionStorage.setItem(RETURN_KEY, window.location.pathname + window.location.search);
        } catch (error) {
            // Bez sessionStorage przycisk wróci do menu użytkownika.
        }
    }

    function safeReturnUrl() {
        try {
            const url = sessionStorage.getItem(RETURN_KEY) || "";
            // Tylko ścieżka z tej samej witryny i nigdy sama strona ustawień.
            if (url.startsWith("/") && !url.startsWith("//") && !/dostepnosc\.php/i.test(url)) return url;
        } catch (error) {
            // ignorujemy
        }
        return "Uzytkownik1.html";
    }

    function initialiseBackLink() {
        const back = document.getElementById("accessibilityBack");
        if (back) back.setAttribute("href", safeReturnUrl());
    }

    function syncControls() {
        const brightness = document.getElementById("brightnessRange");
        const brightnessValue = document.getElementById("brightnessValue");
        const fontScale = document.getElementById("fontScaleRange");
        const fontScaleValue = document.getElementById("fontScaleValue");

        if (brightness) brightness.value = String(settings.brightness);
        if (brightnessValue) brightnessValue.textContent = settings.brightness + "%";
        if (fontScale) fontScale.value = String(settings.fontScale);
        if (fontScaleValue) fontScaleValue.textContent = settings.fontScale + "%";

        document.querySelectorAll("[data-theme-choice]").forEach(button => {
            button.setAttribute("aria-pressed", String(button.dataset.themeChoice === settings.mode));
        });
    }

    function changed(message = "Ustawienia zostały zapisane.") {
        saveSettings();
        applySettings();
        syncControls();
        setStatus(message);
    }

    function addShortcut() {
        if (document.getElementById("accessibilityShortcut")) return;

        const wrapper = document.createElement("div");
        wrapper.id = "accessibilityShortcut";
        Object.assign(wrapper.style, {
            position: "fixed", right: "16px", bottom: "16px", zIndex: "2147483000",
            display: "flex", gap: "8px", alignItems: "center"
        });

        const voice = document.createElement("button");
        voice.type = "button";
        voice.id = "voiceAssistantToggle";
        voice.textContent = "Aa";
        voice.title = "Włącz asystę głosową";
        voice.setAttribute("aria-label", "Włącz asystę głosową");
        Object.assign(voice.style, {
            display: "flex", alignItems: "center", justifyContent: "center",
            minWidth: "58px", minHeight: "48px", padding: "8px 12px",
            border: "3px solid #90caf9", borderRadius: "10px", background: "#17232b",
            color: "#ffffff", fontFamily: "Arial, sans-serif", fontSize: "22px",
            fontWeight: "bold", lineHeight: "1", cursor: "pointer",
            boxShadow: "0 3px 10px rgba(0,0,0,.55)"
        });
        wrapper.appendChild(voice);

        if (!/\/Dostepnosc\.php$/i.test(window.location.pathname)) {
            const settingsLink = document.createElement("a");
            settingsLink.id = "accessibilitySettingsShortcut";
            settingsLink.href = "Dostepnosc.php";
            settingsLink.textContent = "⚙";
            settingsLink.title = "Ustawienia dostępności";
            settingsLink.setAttribute("aria-label", "Ustawienia dostępności");
            Object.assign(settingsLink.style, {
                display: "flex", alignItems: "center", justifyContent: "center",
                width: "48px", minHeight: "48px", padding: "8px",
                border: "3px solid #90caf9", borderRadius: "10px", background: "#17232b",
                color: "#ffffff", fontFamily: "Arial, sans-serif", fontSize: "23px",
                fontWeight: "bold", lineHeight: "1", textDecoration: "none",
                boxShadow: "0 3px 10px rgba(0,0,0,.55)"
            });
            settingsLink.addEventListener("click", rememberReturnUrl);
            wrapper.appendChild(settingsLink);
        }
        document.body.appendChild(wrapper);
    }

    function initialiseControls() {
        const brightness = document.getElementById("brightnessRange");
        const fontScale = document.getElementById("fontScaleRange");
        const reset = document.getElementById("resetAccessibility");

        if (brightness) {
            brightness.addEventListener("input", () => {
                settings.brightness = clamp(brightness.value, 70, 130);
                changed("Jasność została zmieniona.");
            });
        }

        if (fontScale) {
            fontScale.addEventListener("input", () => {
                settings.fontScale = clamp(fontScale.value, 100, 130);
                changed("Rozmiar interfejsu został zmieniony.");
            });
        }

        document.querySelectorAll("[data-theme-choice]").forEach(button => {
            button.addEventListener("click", () => {
                const mode = button.dataset.themeChoice;
                if (!MODES.includes(mode)) return;
                settings.mode = mode;
                const labels = {
                    dark: "Włączono tryb ciemny.",
                    light: "Włączono tryb jasny.",
                    invert: "Włączono inwersję kolorów.",
                    "high-contrast": "Włączono tryb o wysokim kontraście — czarne tło i żółty tekst oraz obramowania."
                };
                changed(labels[mode]);
            });
        });

        if (reset) {
            reset.addEventListener("click", () => {
                settings = { ...DEFAULTS };
                changed("Przywrócono ustawienia domyślne.");
            });
        }
    }

    addMediaCorrectionStyle();
    applySettings();
    initialiseControls();
    initialiseBackLink();
    syncControls();
    addShortcut();
})();

