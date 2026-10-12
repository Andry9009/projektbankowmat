/* Mechanika bezczynności karty: 20 s bez działania -> wysunięcie karty; kolejne 10 s -> blokada. */
(() => {
    "use strict";

    const IDLE_MS = 20_000;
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
            title: "Odbierz kartę!",
            prompt: "Nie wykryto aktywności. Odbierz kartę w ciągu 10 sekund.",
            countdown: seconds => `Karta zostanie zabrana ze względów bezpieczeństwa za ${seconds} s.`,
            button: "ODBIERZ KARTĘ",
            retry: "Nie udało się połączyć z bankomatem. Ponawianie blokady…",
            spoken: "Odbierz kartę"
        },
        en: {
            title: "Take your card!",
            prompt: "No activity detected. Take your card within 10 seconds.",
            countdown: seconds => `The card will be retained for security reasons in ${seconds} s.`,
            button: "TAKE CARD",
            retry: "Could not connect to the ATM. Retrying card blocking…",
            spoken: "Take your card"
        },
        ru: {
            title: "Заберите карту!",
            prompt: "Активность не обнаружена. Заберите карту в течение 10 секунд.",
            countdown: seconds => `Карта будет изъята в целях безопасности через ${seconds} с.`,
            button: "ЗАБРАТЬ КАРТУ",
            retry: "Нет соединения с банкоматом. Повторная попытка блокировки…",
            spoken: "Заберите карту"
        },
        fr: {
            title: "Récupérez votre carte !",
            prompt: "Aucune activité détectée. Récupérez votre carte dans les 10 secondes.",
            countdown: seconds => `La carte sera retenue pour des raisons de sécurité dans ${seconds} s.`,
            button: "RÉCUPÉRER LA CARTE",
            retry: "Connexion au DAB impossible. Nouvelle tentative de blocage…",
            spoken: "Récupérez votre carte"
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
            #atm-idle-card-dialog form { display:flex !important; justify-content:center !important; align-items:center !important; width:100% !important; margin:10px 0 0 !important; padding:0 !important; background:none !important; border:0 !important; box-shadow:none !important; }
            #atm-idle-card-button { display:block !important; width:min(480px,100%) !important; min-width:0 !important; max-width:100% !important; height:auto !important; min-height:88px !important; margin:0 auto !important; padding:20px 28px !important; white-space:normal !important; overflow-wrap:anywhere; text-align:center !important; line-height:1.2 !important; letter-spacing:0 !important; text-transform:none !important; font-family:Arial,sans-serif !important; font-size:clamp(24px,4.2vw,34px) !important; font-weight:bold !important; background:#2e7d32; color:#fff; border:3px solid #81c784; border-radius:12px; cursor:pointer; box-shadow:0 6px 0 #1b5e20; }
            #atm-idle-card-button:hover { background:#388e3c; }
            #atm-idle-card-button:active { transform:translateY(3px); box-shadow:0 3px 0 #1b5e20; }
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
                <form method="POST" action="odbierz_karte.php">
                    <button id="atm-idle-card-button" type="submit">${text.button}</button>
                </form>
            </div>`;
        document.body.appendChild(overlay);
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
            if (result && (result.ok || result.reason === "no_session")) {
                window.location.href = "karta_zatrzymana.php?reason=idle";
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

