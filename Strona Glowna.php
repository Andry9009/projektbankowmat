<?php

require_once "database.php";

$result = $conn->query(
    "SELECT username, blocked
     FROM users
     WHERE username IN ('User1', 'User2')"
);

$users = [];

while ($row = $result->fetch_assoc()) {
    $users[$row["username"]] = $row;
}

?>

<!DOCTYPE html>
<html lang="pl">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Login in</title>

    <link rel="stylesheet"
          href="Strona Glowna style.css">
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
        Proszę wybrać kartę:
    </p>


    <!-- KARTA 1 -->

    <section>

        <?php if ($users["User1"]["blocked"] == 1): ?>

            <img
                src="Karta.png"
                alt="Karta 1 - zatrzymana"
                role="img"
                tabindex="0"
                aria-label="Karta 1 jest zablokowana."
                data-speak="Karta 1 jest zablokowana."
                class="card-blocked"
            >

        <?php else: ?>

            <a href="wybor_karty.php?user=User1">

                <img
                    src="Karta.png"
                    alt="Karta 1"
                >

            </a>

        <?php endif; ?>

    </section>


    <!-- KARTA 2 -->

    <section>

        <?php if ($users["User2"]["blocked"] == 1): ?>

            <img
                src="Karta.png"
                alt="Karta 2 - zatrzymana"
                role="img"
                tabindex="0"
                aria-label="Karta 2 jest zablokowana."
                data-speak="Karta 2 jest zablokowana."
                class="card-blocked"
            >

        <?php else: ?>

            <a href="wybor_karty.php?user=User2">

                <img
                    src="Karta.png"
                    alt="Karta 2"
                >

            </a>

        <?php endif; ?>

    </section>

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
</body>

</html>

