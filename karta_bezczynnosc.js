/* Po 30 s bezczynności wybór przedłuża sesję; brak wyboru przez 10 s blokuje kartę. */
(() => {
    "use strict";

    const IDLE_MS = 30_000;
    const PICKUP_SECONDS = 10;
    const SPEAK_EVERY_MS = 5_000;
    const VOICE_STORAGE_KEY = "bankomat3000_voice_assistant_v1";
    const languageFromCookie = () => {
        const found = document.cookie.match(/(?:^|;\s*)bankomat_lang=([^;]+)/);
        const lang = found ? decodeURIComponent(found[1]) : (window.ATM_LANGUAGE || "pl");
        return ["pl", "en", "ru", "fr"].includes(lang) ? lang : "pl";
    };

    const language = languageFromCookie();
    const messages = {
        pl: {
            title: "Czy chcesz kontynuować?",
            prompt: "Wybierz jedną z opcji.",
            countdown: seconds => `Karta zostanie zabrana ze względów bezpieczeństwa za ${seconds} s.`,
            more: "POTRZEBUJĘ WIĘCEJ CZASU", finish: "ZAKOŃCZ",
            retry: "Nie udało się połączyć z bankomatem. Ponawianie blokady…",
            spoken: "Czy chcesz kontynuować? Wybierz potrzebuję więcej czasu albo zakończ."
        },
        en: {
            title: "Would you like to continue?",
            prompt: "Choose one of the options.",
            countdown: seconds => `The card will be retained for security reasons in ${seconds} s.`,
            more: "I NEED MORE TIME", finish: "THAT'S IT",
            retry: "Could not connect to the ATM. Retrying card blocking…",
            spoken: "Would you like to continue? Choose more time or finish."
        },
        ru: {
            title: "Хотите продолжить?",
            prompt: "Выберите один из вариантов.",
            countdown: seconds => `Карта будет изъята в целях безопасности через ${seconds} с.`,
            more: "МНЕ НУЖНО БОЛЬШЕ ВРЕМЕНИ", finish: "ЗАКОНЧИТЬ",
            retry: "Нет соединения с банкоматом. Повторная попытка блокировки…",
            spoken: "Хотите продолжить? Выберите: нужно больше времени или закончить."
        },
        fr: {
            title: "Voulez-vous continuer ?",
            prompt: "Choisissez une option.",
            countdown: seconds => `La carte sera retenue pour des raisons de sécurité dans ${seconds} s.`,
            more: "J’AI BESOIN DE PLUS DE TEMPS", finish: "TERMINER",
            retry: "Connexion au DAB impossible. Nouvelle tentative de blocage…",
            spoken: "Voulez-vous continuer ? Choisissez plus de temps ou terminer."
        }
    };
    const text = messages[language];
    const speechLang = { pl: "pl-PL", en: "en-US", ru: "ru-RU", fr: "fr-FR" }[language];
    let idleTimer = null;
    let countdownTimer = null;
    let speakTimer = null;
    let promptOpen = false;
    let blocking = false;
    let remaining = PICKUP_SECONDS;

    function addStyles() {
        if (document.getElementById("atm-idle-card-styles")) return;
        const style = document.createElement("style");
        style.id = "atm-idle-card-styles";
        style.textContent = `
            #atm-idle-card-backdrop { position: fixed; inset: 0; z-index: 999999; display:flex; padding:20px; overflow-y:auto; box-sizing:border-box; background:rgba(0,0,0,.88); color:#fff; font-family:Arial,sans-serif; text-align:center; }
            #atm-idle-card-backdrop *, #atm-idle-card-backdrop *::before, #atm-idle-card-backdrop *::after { box-sizing:border-box; }
            #atm-idle-card-dialog { display:flex; flex-direction:column; align-items:center; width:min(640px, 100%); margin:auto; padding:28px 24px; background:#1c2228; border:4px solid #90caf9; border-radius:18px; box-shadow:0 16px 50px rgba(0,0,0,.65); text-align:center; }
            #atm-idle-card-dialog h2 { margin:0 0 12px; width:100%; font-size:clamp(28px,5vw,40px); color:#ffca28; text-align:center; overflow-wrap:anywhere; }
            #atm-idle-card-dialog p { width:100%; margin:10px 0; font-size:clamp(17px,3vw,22px); line-height:1.4; text-align:center; overflow-wrap:anywhere; }
            #atm-idle-countdown { font-size:clamp(20px,3.5vw,27px); font-weight:bold; color:#ff8a80; min-height:2.8em; }
            #atm-idle-card-machine { position:relative; flex:none; width:260px; height:190px; margin:18px auto 8px; }
            #atm-idle-card-slot { position:absolute; z-index:2; left:50%; bottom:28px; transform:translateX(-50%); width:230px; height:24px; background:#05080a; border:4px solid #607d8b; border-radius:7px; box-shadow:0 5px 0 #111820; }
            #atm-idle-card { position:absolute; z-index:1; left:50%; bottom:35px; width:172px; height:108px; padding:13px; border-radius:11px; box-sizing:border-box; border:3px solid #90a4ae; background:linear-gradient(135deg,#1565c0,#263238 68%,#455a64); box-shadow:0 7px 18px rgba(0,0,0,.65); transform:translate(-50%,68px); animation:atm-idle-card-eject 2s ease-in-out infinite; }
            #atm-idle-card .atm-idle-chip { width:30px; height:23px; margin-top:13px; border-radius:5px; background:linear-gradient(135deg,#fff59d,#b0bec5); border:1px solid #eceff1; }
            #atm-idle-card .atm-idle-card-line { height:7px; width:62px; margin-top:10px; border-radius:4px; background:#cfd8dc; opacity:.85; }
            #atm-idle-card .atm-idle-card-mark { position:absolute; right:12px; bottom:10px; font-size:16px; font-weight:bold; color:#fff; }
            #atm-idle-card-dialog .idle-actions { display:flex; flex-wrap:wrap; justify-content:center; gap:14px; width:100%; margin-top:10px; }
            #atm-idle-card-dialog .idle-actions button { flex:1 1 220px; min-width:0; min-height:76px; padding:18px 22px; white-space:normal; overflow-wrap:anywhere; text-align:center; line-height:1.2; font-family:Arial,sans-serif; font-size:clamp(20px,3.3vw,28px); font-weight:bold; color:#fff; border:3px solid #81c784; border-radius:12px; cursor:pointer; box-shadow:0 6px 0 #1b5e20; }
            #atm-idle-card-button { background:#2e7d32; }
            #atm-idle-card-button:hover { background:#388e3c; }
            #atm-idle-finish-button { background:#455a64; border-color:#90a4ae !important; box-shadow:0 6px 0 #263238 !important; }
            #atm-idle-finish-button:hover { background:#546e7a; }
            #atm-idle-card-dialog .idle-actions button:active { transform:translateY(3px); }
            #atm-idle-card-retry { color:#ffcc80; font-weight:bold; min-height:1.5em; }
            @keyframes atm-idle-card-eject { 0%,100% { transform:translate(-50%,68px); opacity:.85; } 42%,66% { transform:translate(-50%,-20px); opacity:1; } }
            @media (prefers-reduced-motion: reduce) { #atm-idle-card { animation-duration:4s; } }
        `;
        document.head.appendChild(style);
    }

    function voiceEnabled() {
        try {
            if (window.BankomatVoice && typeof window.BankomatVoice.isEnabled === "function") {
                return window.BankomatVoice.isEnabled();
            }
            return localStorage.getItem(VOICE_STORAGE_KEY) === "on";
        } catch (_) {
            return false;
        }
    }

    function speakPrompt() {
        // Mówimy tylko wtedy, gdy lektor (przycisk Aa) jest włączony.
        if (!voiceEnabled()) return;
        const dialog = document.getElementById("atm-idle-card-dialog");
        if (window.BankomatVoice && typeof window.BankomatVoice.speak === "function") {
            window.BankomatVoice.speak(text.spoken, dialog || document.documentElement, true);
            return;
        }
        if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text.spoken);
            utterance.lang = speechLang;
            utterance.rate = 0.92;
            window.speechSynthesis.speak(utterance);
        } catch (_) { /* Optional audio must not interrupt the ATM flow. */ }
    }

    function updateCountdown() {
        const node = document.getElementById("atm-idle-countdown");
        if (node) node.textContent = text.countdown(remaining);
    }

    function showPickupPrompt() {
        if (promptOpen || blocking) return;
        promptOpen = true;
        addStyles();
        document.body.style.overflow = "hidden";

        const overlay = document.createElement("div");
        overlay.id = "atm-idle-card-backdrop";
        overlay.setAttribute("role", "alertdialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-live", "assertive");
        overlay.innerHTML = `
            <div id="atm-idle-card-dialog" role="document">
                <h2>${text.title}</h2>
                <p>${text.prompt}</p>
                <div id="atm-idle-card-machine" aria-hidden="true">
                    <div id="atm-idle-card">
                        <div class="atm-idle-chip"></div>
                        <div class="atm-idle-card-line"></div>
                        <div class="atm-idle-card-mark">ATM</div>
                    </div>
                    <div id="atm-idle-card-slot"></div>
                </div>
                <p id="atm-idle-countdown"></p>
                <p id="atm-idle-card-retry" aria-live="polite"></p>
                <div class="idle-actions"><button id="atm-idle-card-button" type="button">${text.more}</button><button id="atm-idle-finish-button" type="button">${text.finish}</button></div>
            </div>`;
        document.body.appendChild(overlay);
        document.getElementById("atm-idle-finish-button").addEventListener("click", () => { window.location.href = "zakoncz_sesje.php"; });
        document.getElementById("atm-idle-card-button").addEventListener("click", () => { clearInterval(countdownTimer); clearInterval(speakTimer); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); overlay.remove(); document.body.style.overflow = ""; promptOpen = false; blocking = false; resetIdleTimer(); });
        remaining = PICKUP_SECONDS;
        updateCountdown();
        speakPrompt();
        speakTimer = window.setInterval(speakPrompt, SPEAK_EVERY_MS);

        countdownTimer = window.setInterval(() => {
            remaining -= 1;
            if (remaining <= 0) {
                remaining = 0;
                updateCountdown();
                window.clearInterval(countdownTimer);
                countdownTimer = null;
                blockCardForInactivity();
                return;
            }
            updateCountdown();
        }, 1000);
    }

    async function blockCardForInactivity() {
        if (blocking) return;
        blocking = true;
        if (speakTimer !== null) {
            window.clearInterval(speakTimer);
            speakTimer = null;
        }
        const retryMessage = document.getElementById("atm-idle-card-retry");
        if (retryMessage) retryMessage.textContent = "";
        try {
            const response = await fetch("zablokuj_karte_bezczynnosc.php", {
                method: "POST",
                credentials: "same-origin",
                cache: "no-store",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: "reason=idle"
            });
            const result = await response.json();
            if (result && result.ok) {
                window.location.href = "karta_zatrzymana.php?reason=idle";
                return;
            }
            if (result && result.reason === "no_session") {
                window.location.href = "Strona Glowna.php";
                return;
            }
            blocking = false;
        } catch (_) {
            blocking = false;
        }
        if (retryMessage) retryMessage.textContent = text.retry;
        window.setTimeout(blockCardForInactivity, 2000);
    }

    function resetIdleTimer() {
        if (!promptOpen && !blocking) {
            if (idleTimer !== null) window.clearTimeout(idleTimer);
            idleTimer = window.setTimeout(showPickupPrompt, IDLE_MS);
        }
    }

    fetch("status_karty.php", { credentials: "same-origin", cache: "no-store" })
        .then(response => response.json())
        .then(result => {
            if (!result || result.active !== true) return;
            ["pointerdown", "pointermove", "keydown", "click", "touchstart", "wheel"].forEach(eventName => {
                document.addEventListener(eventName, resetIdleTimer, { passive: true });
            });
            resetIdleTimer();
        })
        .catch(() => {
            // Jeśli statusu sesji nie da się sprawdzić, nie pokazujemy fałszywego promptu.
        });
})();

