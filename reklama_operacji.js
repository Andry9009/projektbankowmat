/* Dolny baner reklamowy dla wpłaty, wypłaty i wymiany banknotów.
   Używa istniejących plików Gif1.mp4–Gif5.mp4 z ekranu głównego.
   Gdy pliki nie są dostępne, nadal działa animowany baner tekstowy. */
(() => {
    "use strict";

    const operation = document.querySelector(".operation");
    if (!operation || !/(?:Wplata1|Wyplata1|WymianaBanknotow)\.php$/i.test(location.pathname)) return;
    if (document.getElementById("atmOperationAd")) return;

    const videos = ["Gif1.mp4", "Gif2.mp4", "Gif3.mp4", "Gif4.mp4", "Gif5.mp4"];
    const langMatch = document.cookie.match(/(?:^|;\s*)bankomat_lang=([^;]+)/);
    const lang = langMatch ? decodeURIComponent(langMatch[1]) : (window.ATM_LANGUAGE || "pl");
    const slogans = {
        pl: ["Bankomat 3000 — szybko, wygodnie, bezpiecznie.", "Wybierz wygodną walutę. Resztę zrobi Bankomat 3000.", "Twoje codzienne operacje — prościej niż myślisz."],
        en: ["ATM 3000 — fast, convenient and secure.", "Choose your currency. ATM 3000 takes care of the rest.", "Everyday banking, made simple."],
        ru: ["Банкомат 3000 — быстро, удобно и безопасно.", "Выберите валюту. Остальное сделает Банкомат 3000.", "Банковские операции каждый день — просто."],
        fr: ["DAB 3000 — rapide, pratique et sûr.", "Choisissez votre devise. Le DAB 3000 s’occupe du reste.", "Les opérations bancaires au quotidien, en toute simplicité."]
    };
    const textSet = slogans[lang] || slogans.pl;
    const adLabels = {
        pl: { label: "REKLAMA", aria: "Reklama" },
        en: { label: "ADVERTISEMENT", aria: "Advertisement" },
        ru: { label: "РЕКЛАМА", aria: "Реклама" },
        fr: { label: "PUBLICITÉ", aria: "Publicité" }
    };
    const labels = adLabels[lang] || adLabels.pl;

    const banner = document.createElement("aside");
    banner.id = "atmOperationAd";
    banner.className = "atm-operation-ad";
    banner.setAttribute("role", "complementary");
    banner.setAttribute("aria-label", labels.aria);
    banner.innerHTML = `
        <div class="atm-operation-ad-media" aria-hidden="true">
            <video class="atm-operation-ad-video" muted autoplay playsinline loop></video>
            <div class="atm-operation-ad-fallback" hidden>
                <span class="atm-ad-orbit"></span><span class="atm-ad-orbit atm-ad-orbit-two"></span>
                <strong>GIF</strong>
            </div>
        </div>
        <div class="atm-operation-ad-copy">
            <span class="atm-operation-ad-label">REKLAMA</span>
            <p class="atm-operation-ad-slogan"></p>
        </div>`;

    // Wkładamy baner na sam dół panelu, pod kontrolkami operacji.
    operation.appendChild(banner);

    const video = banner.querySelector("video");
    const fallback = banner.querySelector(".atm-operation-ad-fallback");
    const slogan = banner.querySelector(".atm-operation-ad-slogan");
    banner.querySelector(".atm-operation-ad-label").textContent = labels.label;
    let videoIndex = 0;
    let workingVideos = true;
    let sloganIndex = 0;

    function showSlogan() {
        slogan.textContent = textSet[sloganIndex % textSet.length];
        sloganIndex += 1;
    }

    function playNextVideo() {
        if (!video || !workingVideos) return;
        videoIndex = (videoIndex + 1) % videos.length;
        video.src = videos[videoIndex];
        const promise = video.play();
        if (promise && typeof promise.catch === "function") promise.catch(() => {});
    }

    if (video) {
        video.muted = true;
        video.defaultMuted = true;
        video.volume = 0;
        video.addEventListener("error", () => {
            // Jedna próba dla każdego istniejącego klipu; przy braku plików używamy CSS.
            videoIndex += 1;
            if (videoIndex >= videos.length) {
                workingVideos = false;
                video.hidden = true;
                fallback.hidden = false;
            } else {
                video.src = videos[videoIndex];
                const promise = video.play();
                if (promise && typeof promise.catch === "function") promise.catch(() => {});
            }
        });
        video.src = videos[0];
        const promise = video.play();
        if (promise && typeof promise.catch === "function") promise.catch(() => {});
        window.setInterval(playNextVideo, 8000);
    }

    showSlogan();
    window.setInterval(showSlogan, 6000);
})();
