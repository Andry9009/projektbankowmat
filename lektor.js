/* Wspólna asysta głosowa Bankomatu 3000.
   Wymaga świadomego włączenia przyciskiem Aa; ustawienie pamięta przeglądarka. */
(() => {
    "use strict";

    const STORAGE_KEY = "bankomat3000_voice_assistant_v1";
    const LANGS = { pl: "pl-PL", en: "en-US", ru: "ru-RU", fr: "fr-FR" };
    const TEXT = {
        pl: {
            on: "Włącz asystę głosową", off: "Wyłącz asystę głosową",
            inlineOn: "Włącz lektora (Aa)", inlineOff: "Wyłącz lektora (Aa)",
            onMessage: "Asysta głosowa włączona. Będę odczytywać elementy po najechaniu i opisywać kolejne kroki.",
            offMessage: "Asysta głosowa wyłączona.",
            menu: "Menu główne. Wybierz opcję.",
            chooseLanguage: "Wybierz język.",
            enterPin: "Wprowadź czterocyfrowy PIN, a następnie naciśnij Enter.",
            balance: "Saldo. Wybierz walutę, w której chcesz zobaczyć saldo.",
            depositCurrency: "Wpłata. Najpierw wybierz walutę wpłaty.",
            depositNotes: "Wpłata. Wybierz banknoty, które chcesz włożyć do bankomatu.",
            withdrawalCurrency: "Wypłata. Najpierw wybierz walutę wypłaty.",
            withdrawalAmount: "Wypłata. Wybierz kwotę, a potem odbierz przygotowaną gotówkę.",
            changePin: "Zmiana PIN-u. Wprowadź obecny PIN.",
            accessibility: "Ustawienia dostępności. Wybierz jasność, wielkość interfejsu, tryb kolorów lub asystę głosową.",
            error: "Uwaga.",
            cardTake: "Odbierz kartę.",
            home: "Wybierz kartę.",
            percent: "procent", field: "Pole", checked: "zaznaczone", unchecked: "niezaznaczone",
            withdrawalCollect: "Wypłata. Gotówka jest wydawana. Odbierz ją, gdy będzie gotowa."
        },
        en: {
            on: "Enable voice assistance", off: "Disable voice assistance",
            inlineOn: "Enable voice guide (Aa)", inlineOff: "Disable voice guide (Aa)",
            onMessage: "Voice assistance enabled. I will read items when you point at them and explain the next steps.",
            offMessage: "Voice assistance disabled.",
            menu: "Main menu. Please choose an option.",
            chooseLanguage: "Choose a language.",
            enterPin: "Enter your four-digit PIN, then press Enter.",
            balance: "Balance. Choose the currency in which you want to view your balance.",
            depositCurrency: "Deposit. First choose the deposit currency.",
            depositNotes: "Deposit. Choose the banknotes you want to insert into the ATM.",
            withdrawalCurrency: "Withdrawal. First choose the withdrawal currency.",
            withdrawalAmount: "Withdrawal. Choose an amount, then collect the prepared cash.",
            changePin: "Change PIN. Enter your current PIN.",
            accessibility: "Accessibility settings. Choose brightness, interface size, colour mode, or voice assistance.",
            error: "Warning.",
            cardTake: "Please take your card.",
            home: "Choose a card.",
            percent: "percent", field: "Field", checked: "checked", unchecked: "unchecked",
            withdrawalCollect: "Withdrawal. The cash is being dispensed. Collect it when it is ready."
        },
        ru: {
            on: "Включить голосовую помощь", off: "Выключить голосовую помощь",
            inlineOn: "Включить голосового помощника (Aa)", inlineOff: "Выключить голосового помощника (Aa)",
            onMessage: "Голосовая помощь включена. Я буду озвучивать элементы при наведении и объяснять следующие шаги.",
            offMessage: "Голосовая помощь выключена.",
            menu: "Главное меню. Выберите действие.",
            chooseLanguage: "Выберите язык.",
            enterPin: "Введите четырёхзначный PIN, затем нажмите «Ввод».",
            balance: "Баланс. Выберите валюту для отображения баланса.",
            depositCurrency: "Пополнение. Сначала выберите валюту внесения.",
            depositNotes: "Пополнение. Выберите банкноты, которые хотите внести в банкомат.",
            withdrawalCurrency: "Снятие. Сначала выберите валюту снятия.",
            withdrawalAmount: "Снятие. Выберите сумму, затем заберите подготовленные деньги.",
            changePin: "Смена PIN. Введите текущий PIN.",
            accessibility: "Настройки доступности. Выберите яркость, размер интерфейса, цветовой режим или голосовую помощь.",
            error: "Внимание.",
            cardTake: "Заберите карту.",
            home: "Выберите карту.",
            percent: "процентов", field: "Поле", checked: "отмечено", unchecked: "не отмечено",
            withdrawalCollect: "Снятие. Наличные выдаются. Заберите их, когда они будут готовы."
        },
        fr: {
            on: "Activer l’assistance vocale", off: "Désactiver l’assistance vocale",
            inlineOn: "Activer le guide vocal (Aa)", inlineOff: "Désactiver le guide vocal (Aa)",
            onMessage: "Assistance vocale activée. Je lirai les éléments au survol et expliquerai les étapes suivantes.",
            offMessage: "Assistance vocale désactivée.",
            menu: "Menu principal. Veuillez choisir une option.",
            chooseLanguage: "Choisissez une langue.",
            enterPin: "Saisissez votre code PIN à quatre chiffres, puis appuyez sur Valider.",
            balance: "Solde. Choisissez la devise dans laquelle afficher le solde.",
            depositCurrency: "Dépôt. Choisissez d’abord la devise du dépôt.",
            depositNotes: "Dépôt. Choisissez les billets à insérer dans le distributeur.",
            withdrawalCurrency: "Retrait. Choisissez d’abord la devise du retrait.",
            withdrawalAmount: "Retrait. Choisissez un montant, puis récupérez les espèces préparées.",
            changePin: "Changement du code PIN. Saisissez votre code actuel.",
            accessibility: "Paramètres d’accessibilité. Choisissez la luminosité, la taille de l’interface, le mode de couleur ou l’assistance vocale.",
            error: "Attention.",
            cardTake: "Récupérez votre carte.",
            home: "Choisissez une carte.",
            percent: "pour cent", field: "Champ", checked: "coché", unchecked: "décoché",
            withdrawalCollect: "Retrait. Les espèces sont en cours de distribution. Récupérez-les lorsqu’elles sont prêtes."
        }
    };

    function getLanguage() {
        const match = document.cookie.match(/(?:^|;\s*)bankomat_lang=([^;]+)/);
        const fromCookie = match ? decodeURIComponent(match[1]) : "";
        const fromDocument = (document.documentElement.lang || "").slice(0, 2).toLowerCase();
        const code = fromCookie || window.ATM_LANGUAGE || fromDocument || "pl";
        return TEXT[code] ? code : "pl";
    }

    let language = getLanguage();
    let enabled = false;
    try { enabled = localStorage.getItem(STORAGE_KEY) === "on"; } catch (error) { /* localStorage may be disabled */ }
    let lastSpokenText = "";
    let lastSpeechAt = 0;
    let menuRepeatTimer = null;
    const REPEAT_AFTER_MS = 5000;

    function getLocale(element) {
        const localLang = element && element.closest ? element.closest("[lang]")?.getAttribute("lang") : "";
        const code = (localLang || getLanguage()).slice(0, 2).toLowerCase();
        return LANGS[code] || LANGS[getLanguage()];
    }

    function speak(text, element = null, force = false) {
        language = getLanguage();
        if (!enabled || !("speechSynthesis" in window)) return;
        const clean = String(text || "").replace(/\s+/g, " ").trim();
        if (!clean) return;
        if (clean.length > 360) return;
        if (clean === lastSpokenText && !force) return;
        lastSpokenText = clean;

        try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(clean);
            lastSpeechAt = Date.now();
            const markSpeechEnd = () => { lastSpeechAt = Date.now(); };
            utterance.addEventListener("end", markSpeechEnd);
            utterance.addEventListener("error", markSpeechEnd);
            utterance.lang = getLocale(element);
            utterance.rate = 0.92;
            utterance.pitch = 1;
            const code = utterance.lang.toLowerCase();
            const voices = window.speechSynthesis.getVoices();
            const voice = voices.find(item => item.lang && item.lang.toLowerCase() === code)
                || voices.find(item => item.lang && item.lang.toLowerCase().startsWith(code.slice(0, 2)));
            if (voice) utterance.voice = voice;
            window.speechSynthesis.speak(utterance);
            return utterance;
        } catch (error) {
            // Interfejs pozostaje użyteczny nawet bez obsługi syntezy mowy.
            return null;
        }
    }

    // Etykieta bez wartości w <strong> (np. „Jasność ekranu: 100%”), żeby liczba nie była czytana dwa razy.
    function labelTextWithoutValue(label) {
        const copy = label.cloneNode(true);
        copy.querySelectorAll("strong").forEach(node => node.remove());
        return (copy.textContent || "").replace(/\s+/g, " ").replace(/[:\s]+$/, "").trim();
    }

    function currentTextForElement(element) {
        if (!element) return "";
        const explicit = element.getAttribute("data-speak") || element.getAttribute("aria-label") || element.getAttribute("title") || element.getAttribute("alt");
        if (explicit) return explicit;
        const tag = element.tagName ? element.tagName.toLowerCase() : "";
        if (tag === "input") {
            const words = TEXT[getLanguage()];
            const label = element.id ? document.querySelector(`label[for="${CSS.escape(element.id)}"]`) : null;
            const base = label ? labelTextWithoutValue(label) : (element.placeholder || element.type || words.field);
            if (element.type === "range" && element.value) return `${base}. ${element.value} ${words.percent}.`;
            if (element.type === "checkbox" || element.type === "radio") return `${base}. ${element.checked ? words.checked : words.unchecked}`;
            return base;
        }
        if (tag === "select") {
            const label = element.id ? document.querySelector(`label[for="${CSS.escape(element.id)}"]`) : null;
            const selected = element.options && element.selectedIndex >= 0 ? element.options[element.selectedIndex].text : "";
            return `${label ? label.innerText + ". " : ""}${selected}`.trim();
        }
        let text = (element.innerText || element.textContent || "").replace(/\s+/g, " ").trim();
        if (!text && element.querySelector) {
            const image = element.querySelector("img[alt]");
            if (image) text = image.alt;
        }
        return text;
    }

    const SPEAKABLE = "button, a, [role='button'], input, select, textarea, label, [data-speak], h1, h2, h3, p, .balance, .instruction, .info, .screen-info, .banknote, .transaction, .error-message, .exchange-success, .a11y-status, #banknoteInfo, #message, #opis";

    function findSpeakable(target) {
        if (!(target instanceof Element)) return null;
        return target.closest(SPEAKABLE);
    }

    function localButtonText() {
        language = getLanguage();
        return TEXT[language];
    }

    function updateVoiceButtons() {
        const labels = localButtonText();
        document.querySelectorAll("#voiceAssistantToggle, #voiceAssistantToggleInline").forEach(button => {
            if (button.id === "voiceAssistantToggleInline") {
                button.textContent = enabled ? labels.inlineOff : labels.inlineOn;
            } else {
                button.textContent = enabled ? "Aa 🔊" : "Aa";
            }
            button.setAttribute("aria-pressed", String(enabled));
            button.setAttribute("aria-label", enabled ? labels.off : labels.on);
            button.title = enabled ? labels.off : labels.on;
        });
    }

    function setEnabled(value, clickedElement = null) {
        enabled = Boolean(value);
        try { localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off"); } catch (error) { /* ignore storage restrictions */ }
        updateVoiceButtons();
        if (enabled) {
            const labels = localButtonText();
            const announcement = speak(labels.onMessage, clickedElement, true);
            if (announcement) {
                announcement.onend = () => window.setTimeout(() => announcePage(true), 150);
            } else {
                window.setTimeout(() => announcePage(true), 250);
            }
            scheduleMenuPrompt();
        } else {
            if ("speechSynthesis" in window) window.speechSynthesis.cancel();
            lastSpokenText = "";
        }
    }

    function getPageIntro() {
        language = getLanguage();
        const labels = TEXT[language];
        const path = decodeURIComponent(window.location.pathname).split("/").pop().toLowerCase();
        if (path === "strona glowna.php") {
            const blocked = Array.from(document.querySelectorAll(".card-blocked"))
                .map(item => item.getAttribute("data-speak") || item.getAttribute("aria-label") || "")
                .filter(Boolean);
            return [labels.home, ...blocked].join(" ");
        }
        if (path === "wybor_jezyka.php") return labels.chooseLanguage;
        if (path === "wprowadz pin1.html") return labels.enterPin;
        if (path === "uzytkownik1.html") return labels.menu;
        if (path === "saldo1.php") {
            const chosenCurrency = document.querySelector(".selected-currency")?.innerText;
            const balanceValue = document.querySelector(".balance")?.innerText;
            if (chosenCurrency && balanceValue) {
                const summary = {
                    pl: `Saldo. ${chosenCurrency}. Aktualna kwota: ${balanceValue}.`,
                    en: `Balance. ${chosenCurrency}. Current amount: ${balanceValue}.`,
                    ru: `Баланс. ${chosenCurrency}. Текущая сумма: ${balanceValue}.`,
                    fr: `Solde. ${chosenCurrency}. Montant actuel : ${balanceValue}.`
                };
                return summary[language];
            }
            return labels.balance;
        }
        if (path === "wplata1.php") {
            return document.querySelectorAll(".banknotes button").length === 0
                ? labels.depositCurrency : labels.depositNotes;
        }
        if (path === "wyplata1.php") {
            if (document.getElementById("cashOutput")) return labels.withdrawalCollect;
            return document.querySelector(".withdrawal-amounts")
                ? labels.withdrawalAmount : labels.withdrawalCurrency;
        }
        if (path === "newpin.php") return document.getElementById("opis")?.innerText || labels.changePin;
        if (path === "dostepnosc.php") return labels.accessibility;
        if (path === "karta_zatrzymana.php") {
            const notice = document.querySelector("main");
            return notice?.innerText.replace(/\s+/g, " ").trim() || labels.cardTake;
        }

        const heading = document.querySelector("main h2, main h1, #opis");
        const instruction = document.querySelector("main .instruction, main .info, main .screen p");
        const parts = [heading?.innerText, instruction?.innerText].filter(Boolean);
        return parts.join(". ") || document.title || "";
    }

    function announcePage(force = false) {
        if (!enabled) return;
        const intro = getPageIntro();
        if (intro) speak(intro, document.documentElement, force);
    }

    function pickupPromptOpen() {
        return Boolean(document.getElementById("atm-idle-card-backdrop"));
    }

    // Co sekundę sprawdzamy, czy lektor milczy już 10 sekund – wtedy powtarza podpowiedź bieżącego ekranu.
    // Na każdej stronie. Gdy lektor jest wyłączony, nic nie mówi.
    function startRepeatLoop() {
        if (menuRepeatTimer) return;
        menuRepeatTimer = window.setInterval(() => {
            if (!enabled || !("speechSynthesis" in window)) return;
            if (decodeURIComponent(window.location.pathname).split("/").pop().toLowerCase() === "karta_zatrzymana.php") return;
            if (window.speechSynthesis.speaking || window.speechSynthesis.pending) return;
            if (pickupPromptOpen()) return; // ekran „Odbierz kartę” ma własne powtarzanie co 5 s
            if (Date.now() - lastSpeechAt < REPEAT_AFTER_MS) return;
            const intro = getPageIntro();
            if (intro) speak(intro, document.documentElement, true);
        }, 1000);
    }

    function scheduleMenuPrompt() {
        startRepeatLoop();
    }

    function bindToggles() {
        document.querySelectorAll("#voiceAssistantToggle, #voiceAssistantToggleInline").forEach(button => {
            if (button.dataset.voiceBound === "1") return;
            button.dataset.voiceBound = "1";
            button.addEventListener("click", () => setEnabled(!enabled, button));
        });
        updateVoiceButtons();
    }

    function bindHoverAndFocus() {
        document.addEventListener("pointerover", event => {
            const current = findSpeakable(event.target);
            const previous = findSpeakable(event.relatedTarget);
            if (!current || current === previous) return;
            speak(currentTextForElement(current), current, true);
        }, true);

        document.addEventListener("focusin", event => {
            const current = findSpeakable(event.target);
            if (current) speak(currentTextForElement(current), current, true);
        });
    }

    function bindDynamicAnnouncements() {
        const selector = "#opis, #message, #blockedMessage, #banknoteInfo, #accessibilityStatus, #total, .error-message, .exchange-success, [aria-live='polite'], [role='status']";
        const observeTarget = target => {
            if (!(target instanceof Element) || target.matches("script, style")) return;
            if (target.matches(selector)) observeOne(target);
            target.querySelectorAll?.(selector).forEach(observeOne);
        };
        const observed = new WeakSet();
        const observeOne = target => {
            if (observed.has(target)) return;
            observed.add(target);
            const observer = new MutationObserver(() => {
                if (!enabled) return;
                window.setTimeout(() => {
                    const text = currentTextForElement(target);
                    if (text) speak(text, target);
                }, 120);
            });
            observer.observe(target, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["value"] });
        };
        observeTarget(document.body);
        const pageObserver = new MutationObserver(records => records.forEach(record => {
            record.addedNodes?.forEach(node => {
                if (node.nodeType === 1) observeTarget(node);
            });
        }));
        pageObserver.observe(document.body, { childList: true, subtree: true });
    }

    function start() {
        language = getLanguage();
        bindToggles();
        bindHoverAndFocus();
        bindDynamicAnnouncements();
        startRepeatLoop();
        if (enabled) {
            window.setTimeout(() => announcePage(true), 700);
            scheduleMenuPrompt();
        }
    }

    window.BankomatVoice = {
        speak,
        announcePage,
        isEnabled: () => enabled,
        setEnabled
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();

