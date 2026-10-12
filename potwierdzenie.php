<?php

require_once "sprawdz_sesje.php";

$username = $_SESSION["username"];

if (!isset($_SESSION["last_transaction_id"])) {
    header("Location: Uzytkownik1.html");
    exit();
}

$transactionId = (int)$_SESSION["last_transaction_id"];

$result = $conn->query(
    "SELECT type, currency_code, amount, amount_pln, created_at
     FROM transactions
     WHERE id = $transactionId
       AND username = '$username'"
);

$transaction = $result ? $result->fetch_assoc() : null;

if (!$transaction) {
    unset($_SESSION["last_transaction_id"]);
    header("Location: Uzytkownik1.html");
    exit();
}

$currencySymbols = [
    "PLN" => "zł",
    "EUR" => "€",
    "USD" => "$",
    "UAH" => "₴"
];

$symbol = $currencySymbols[$transaction["currency_code"]] ?? "";

$showReceipt = isset($_POST["receipt"]) && $_POST["receipt"] === "yes";

if (isset($_POST["receipt"]) && $_POST["receipt"] === "no") {
    unset($_SESSION["last_transaction_id"]);

    header("Location: Strona Glowna.php");
    exit();
}

?>

<!DOCTYPE html>
<html lang="pl">

<head>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Potwierdzenie transakcji</title>

    <link rel="stylesheet" href="Operacje.css">
    <link rel="stylesheet" href="dostepnosc.css">
    <link rel="shortcut icon" href="Icon.png" type="image/x-icon">

</head>

<body>

<header>
    <h1>Baknkomat "3000"</h1>
</header>

<main>

<div class="operation">

<?php if (!$showReceipt): ?>

    <h2>Czy chcesz otrzymać potwierdzenie transakcji?</h2>

    <p class="instruction">
        Transakcja została wykonana pomyślnie.
    </p>

    <form method="POST" class="receipt-choice">

        <button type="submit" name="receipt" value="yes">
            TAK
        </button>

        <button type="submit" name="receipt" value="no">
            NIE
        </button>

    </form>

<?php else: ?>

    <h2>Potwierdzenie transakcji</h2>

    <div class="receipt">

        <p>
            <strong>Baknkomat "3000"</strong>
        </p>

        <hr>

        <p>
            Operacja:
            <strong>
                <?php echo htmlspecialchars($transaction["type"]); ?>
            </strong>
        </p>

        <p>
            Waluta:
            <?php echo htmlspecialchars($transaction["currency_code"]); ?>
        </p>

        <p>
            Kwota:
            <strong>
                <?php
                echo number_format(
                    $transaction["amount"],
                    2,
                    ",",
                    " "
                );
                ?>
                <?php echo htmlspecialchars($symbol); ?>
            </strong>
        </p>

        <p>
            Wartość w PLN:
            <strong>
                <?php
                echo number_format(
                    $transaction["amount_pln"],
                    2,
                    ",",
                    " "
                );
                ?>
                zł
            </strong>
        </p>

        <p>
            Data:
            <?php
            echo date(
                "d.m.Y H:i:s",
                strtotime($transaction["created_at"])
            );
            ?>
        </p>

        <hr>

        <p>Dziękujemy za skorzystanie z Baknomatu.</p>

    </div>

    <div class="receipt-buttons">

        <button type="button" onclick="window.print()">
            DRUKUJ
        </button>

        <a href="Strona Glowna.php" class="button cancel">
            ZAKOŃCZ
        </a>

    </div>

<?php endif; ?>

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
