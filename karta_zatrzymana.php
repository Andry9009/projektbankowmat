<?php

session_start();
$reason = $_GET["reason"] ?? "";

session_unset();
session_destroy();

?>

<!DOCTYPE html>
<html lang="pl">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Karta zatrzymana</title>

    <link rel="stylesheet"
          href="Pin style.css">
    <link rel="stylesheet" href="dostepnosc.css">

    <link rel="shortcut icon"
          href="Icon.png"
          type="image/x-icon">

</head>

<body>

<header>

    <h1>Baknkomat "3000"</h1>

</header>

<main>

    <p id="opis">
        <?php if ($reason === "idle"): ?>
            Karta została zabrana ze względów bezpieczeństwa.
        <?php else: ?>
            Karta została zatrzymana.
        <?php endif; ?>
    </p>

    <p id="message">
        <?php if ($reason === "idle"): ?>
            Karta została zablokowana z powodu braku aktywności.
        <?php else: ?>
            Karta została zablokowana po przekroczeniu liczby dozwolonych prób.
        <?php endif; ?>
    </p>

    <p>
        Dla odblokowania karty zadzwoń na 123-456-789.
    </p>

    <p>
        Za 10 sekund nastąpi powrót do ekranu głównego.
    </p>

</main>

<footer>

    <p>Version:</p>

    <a href="">
        55837tr333
    </a>

</footer>

    <script src="dostepnosc.js"></script>

    <script src="jezyki.js"></script>
    <script src="lektor.js"></script>
    <script>
    (() => {
        const returnHome = () => { window.location.href = "Strona Glowna.php"; };
        const voiceEnabled = window.BankomatVoice && window.BankomatVoice.isEnabled();
        if (!voiceEnabled || !("speechSynthesis" in window)) {
            window.setTimeout(returnHome, 10000);
            return;
        }

        let speechStarted = false;
        let finished = false;
        const fallback = window.setTimeout(() => {
            if (finished) return;
            finished = true;
            window.clearInterval(timer);
            window.setTimeout(returnHome, 10000);
        }, 4000);
        const timer = window.setInterval(() => {
            if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
                if (!speechStarted) window.clearTimeout(fallback);
                speechStarted = true;
                return;
            }
            if (speechStarted) {
                finished = true;
                window.clearInterval(timer);
                window.setTimeout(returnHome, 10000);
            }
        }, 250);
    })();
    </script>
</body>

</html>
