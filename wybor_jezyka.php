<?php
session_start();

if (!isset($_SESSION["username"])) {
    header("Location: Strona Glowna.php");
    exit();
}

$availableLanguages = ["pl", "en", "ru", "fr"];

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $chosenLanguage = $_POST["language"] ?? "";

    if (in_array($chosenLanguage, $availableLanguages, true)) {
        $_SESSION["language"] = $chosenLanguage;
        // Cookie pozwala przetłumaczyć także zwykłe pliki HTML, np. ekran PIN-u.
        setcookie("bankomat_lang", $chosenLanguage, time() + (365 * 24 * 60 * 60), "/");
        header("Location: Wprowadz pin1.html");
        exit();
    }
}
?>
<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Wybierz język</title>
    <link rel="stylesheet" href="Pin style.css">
    <link rel="stylesheet" href="dostepnosc.css">
    <link rel="shortcut icon" href="Icon.png" type="image/x-icon">
    <style>
        .language-buttons {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            width: min(430px, 90vw);
            margin-top: 10px;
        }
        .language-buttons button {
            width: 100%;
            min-height: 76px;
            height: auto;
            padding: 12px;
            background: #263238;
            border: 3px solid #1565c0;
            box-shadow: 0 4px 0 #0d47a1;
            font-size: 22px;
        }
        .language-buttons button:hover { background: #1565c0; }
        .language-buttons small {
            display: block;
            margin-top: 5px;
            font-size: 14px;
            color: #cfd8dc;
        }
        .language-cancel {
            display: inline-block;
            margin-top: 24px;
            padding: 12px 24px;
            border-radius: 8px;
            color: white;
            background: #546e7a;
            text-decoration: none;
            font-weight: bold;
        }
    </style>
</head>
<body>
<header><h1>Baknkomat "3000"</h1></header>
<main>
    <p id="opis">Wybierz język:</p>
    <form method="POST" class="language-buttons">
        <button type="submit" name="language" value="pl" lang="pl" aria-label="Polski">Polski<small>Polski</small></button>
        <button type="submit" name="language" value="en" lang="en" aria-label="English">English<small>English</small></button>
        <button type="submit" name="language" value="ru" lang="ru" aria-label="Русский">Русский<small>Русский</small></button>
        <button type="submit" name="language" value="fr" lang="fr" aria-label="Français">Français<small>Français</small></button>
    </form>
    <a class="language-cancel" href="Strona Glowna.php">Anuluj</a>
</main>
<footer><p>Version:</p><a href="">55837tr333</a></footer>
<script src="dostepnosc.js"></script>
<script src="jezyki.js"></script>
    <script src="karta_bezczynnosc.js"></script>
    <script src="lektor.js"></script>
</body>
</html>
