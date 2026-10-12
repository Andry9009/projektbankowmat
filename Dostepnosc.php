<?php
// Ustawienia dostępności są zapisywane w przeglądarce, a nie w bazie danych.
// Dzięki temu działają niezależnie od wybranej karty.
?>
<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ustawienia dostępności - Bankomat 3000</title>
    <link rel="stylesheet" href="Operacje.css">
    <link rel="stylesheet" href="dostepnosc.css">
    <link rel="shortcut icon" href="Icon.png" type="image/x-icon">
</head>
<body class="accessibility-page">
<header>
    <h1>Bankomat "3000"</h1>
</header>
<main>
    <div class="operation accessibility-panel">
        <h2>Ustawienia dostępności</h2>
        <p class="instruction">Dostosuj ekran do swoich potrzeb. Zmiany zapisują się w tej przeglądarce.</p>

        <div class="a11y-setting">
            <label for="brightnessRange">Jasność ekranu: <strong id="brightnessValue">100%</strong></label>
            <input id="brightnessRange" type="range" min="70" max="130" step="5" value="100">
            <div class="range-limits"><span>70% — ciemniej</span><span>130% — jaśniej</span></div>
        </div>

        <div class="a11y-setting">
            <label for="fontScaleRange">Wielkość tekstu i interfejsu: <strong id="fontScaleValue">100%</strong></label>
            <input id="fontScaleRange" type="range" min="100" max="130" step="5" value="100">
            <div class="range-limits"><span>100%</span><span>130% — maksimum</span></div>
            <p class="a11y-note">Powiększenie zmienia rozmiar całego interfejsu, dlatego elementy nie rozjeżdżają się względem siebie.</p>
        </div>

        <div class="a11y-setting">
            <p class="a11y-label">Tryb kolorów</p>
            <div class="a11y-theme-buttons" role="group" aria-label="Wybierz tryb kolorów">
                <button type="button" class="a11y-theme-button" data-theme-choice="dark" aria-pressed="true">Ciemny</button>
                <button type="button" class="a11y-theme-button" data-theme-choice="light" aria-pressed="false">Jasny</button>
                <button type="button" class="a11y-theme-button" data-theme-choice="invert" aria-pressed="false">Inwersja kolorów</button>
                <button type="button" class="a11y-theme-button" data-theme-choice="high-contrast" aria-pressed="false">Tryb o wysokim kontraście (czarno-żółty)</button>
            </div>
            <p class="a11y-note">Inwersja odwraca kolory ekranu i może poprawić czytelność u osób słabowidzących.</p>
        </div>

        <div class="a11y-setting">
            <p class="a11y-label">Pomoc głosowa</p>
            <p class="a11y-note">Włącz przycisk Aa, aby odczytywać opisy elementów, komunikaty i kolejne kroki. Co 10 sekund lektor powtarza podpowiedź dla bieżącego ekranu.</p>
            <button type="button" id="voiceAssistantToggleInline" class="a11y-voice-setting-button" aria-pressed="false">Włącz lektora (Aa)</button>
        </div>

        <p id="accessibilityStatus" class="a11y-status" role="status" aria-live="polite">Ustawienia domyślne.</p>
        <button type="button" id="resetAccessibility" class="a11y-reset">Przywróć ustawienia domyślne</button>
        <a href="Uzytkownik1.html" id="accessibilityBack" class="button cancel">Powrót</a>
    </div>
</main>
<footer>
    <p>Version:</p>
    <a href="">55837tr333</a>
</footer>
<script src="dostepnosc.js"></script>
    <script src="jezyki.js"></script>
    <script src="karta_bezczynnosc.js"></script>
    <script src="lektor.js"></script>
</body>
</html>

