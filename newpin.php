<?php

require_once "sprawdz_sesje.php";

?>

<!DOCTYPE html>
<html lang="pl">

<head>

    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>Zmiana PIN-u</title>

    <link
        rel="stylesheet"
        href="Pin style.css"
    >
    <link rel="stylesheet" href="dostepnosc.css">

    <link
        rel="shortcut icon"
        href="Icon.png"
        type="image/x-icon"
    >

</head>


<body>


<header>

    <h1>
        Baknkomat "3000"
    </h1>

</header>


<main>

    <p id="opis">
        Wprowadź obecny PIN:
    </p>


    <form id="pinForm">


        <section>

            <label for="pin">
                Pin:<span id="pin"></span>
            </label>

            <input
                type="hidden"
                id="pinInput"
            >

        </section>


        <section>

            <button type="button" data-number="1">1</button>
            <button type="button" data-number="2">2</button>
            <button type="button" data-number="3">3</button>

        </section>


        <section>

            <button type="button" data-number="4">4</button>
            <button type="button" data-number="5">5</button>
            <button type="button" data-number="6">6</button>

        </section>


        <section>

            <button type="button" data-number="7">7</button>
            <button type="button" data-number="8">8</button>
            <button type="button" data-number="9">9</button>

        </section>


        <section>

            <button type="button" data-number="0">0</button>

            <button type="button" id="submit">
                ZATWIERDŹ
            </button>

            <button type="button" id="clear">
                KASUJ
            </button>

        </section>


        <section>

            <p id="message"></p>

        </section>


    </form>


    <a
        id="cancel"
        href="Uzytkownik1.html"
    >
        Anuluj
    </a>


</main>


<footer>

    <p>
        Version:
    </p>

    <a href="">
        55837tr333
    </a>

</footer>


<script src="NewPin JS.js"></script>


    <script src="dostepnosc.js"></script>

    <script src="jezyki.js"></script>
    <script src="karta_bezczynnosc.js"></script>
    <script src="lektor.js"></script>
</body>

</html>
