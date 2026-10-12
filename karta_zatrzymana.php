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
        Skontaktuj się z bankiem w celu jej odblokowania.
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

<script>

    setTimeout(function() {
        window.location.href = "Strona Glowna.php";
    }, 10000);

</script>

    <script src="dostepnosc.js"></script>

    <script src="jezyki.js"></script>
    <script src="lektor.js"></script>
</body>

</html>
