<?php

require_once "sprawdz_sesje.php";
require_once "database.php";

$username = $_SESSION["username"];
$selectedCurrency = $_POST["currency"] ?? "PLN";

// Pobieramy saldo użytkownika.
$result = $conn->query(
    "SELECT balance
     FROM users
     WHERE username = '$username'"
);

$user = $result->fetch_assoc();

if (!$user) {
    die("Nie znaleziono użytkownika.");
}

$balancePln = (float)$user["balance"];

// Pobieramy wybraną walutę z tabeli currencies.
$currency = null;

$stmt = $conn->prepare(
    "SELECT code, name, symbol, rate_to_pln
     FROM currencies
     WHERE code = ?"
);

$stmt->bind_param("s", $selectedCurrency);
$stmt->execute();

$currencyResult = $stmt->get_result();
$currency = $currencyResult->fetch_assoc();

if (!$currency) {
    $selectedCurrency = "PLN";

    $stmt = $conn->prepare(
        "SELECT code, name, symbol, rate_to_pln
         FROM currencies
         WHERE code = ?"
    );

    $stmt->bind_param("s", $selectedCurrency);
    $stmt->execute();

    $currencyResult = $stmt->get_result();
    $currency = $currencyResult->fetch_assoc();
}

// Przeliczamy saldo z PLN na wybraną walutę.
$rateToPln = (float)$currency["rate_to_pln"];
$convertedBalance = $balancePln / $rateToPln;

// Pobieramy wszystkie dostępne waluty do przycisków wyboru.
$currenciesResult = $conn->query(
    "SELECT code, name, symbol
     FROM currencies
     ORDER BY id"
);

?>

<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Saldo - Baknkomat 3000</title>

    <link rel="stylesheet" href="Operacje.css">
    <link rel="stylesheet" href="dostepnosc.css">
    <link rel="shortcut icon" href="Icon.png" type="image/x-icon">

    <style>
        .currency-choice {
            width: 100%;
            text-align: center;
            margin-bottom: 25px;
        }

        .currency-choice h3 {
            margin-bottom: 15px;
            color: #b0bec5;
            font-size: 22px;
        }

        .currency-buttons {
            width: 360px;
            margin: 0 auto 25px;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }

        .currency-buttons button {
            height: 75px;
            border: 3px solid #1565c0;
            border-radius: 10px;
            background-color: #263238;
            color: white;
            font-size: 24px;
            font-weight: bold;
            cursor: pointer;
            box-shadow: 0 4px 0 #0d47a1;
        }

        .currency-buttons button:hover {
            background-color: #1565c0;
        }

        .currency-buttons button:active {
            transform: translateY(4px);
            box-shadow: none;
        }

        .currency-name {
            display: block;
            margin-top: 4px;
            color: #b0bec5;
            font-size: 14px;
        }

        .selected-currency {
            margin-bottom: 15px;
            color: #90caf9;
            font-size: 20px;
            font-weight: bold;
        }
    </style>
</head>

<body>

<header>
    <h1>Baknkomat "3000"</h1>
</header>

<main>

    <div class="operation">

        <h2>Stan konta</h2>

        <div class="currency-choice">
            <h3>W jakiej walucie chcesz zobaczyć saldo?</h3>

            <form method="POST" class="currency-form">
                <div class="currency-buttons">

                    <?php while ($row = $currenciesResult->fetch_assoc()): ?>

                        <button
                            type="submit"
                            name="currency"
                            value="<?php echo htmlspecialchars($row["code"]); ?>"
                        >
                            <?php echo htmlspecialchars($row["symbol"]); ?>
                            <?php echo htmlspecialchars($row["code"]); ?>

                            <span class="currency-name">
                                <?php echo htmlspecialchars($row["name"]); ?>
                            </span>
                        </button>

                    <?php endwhile; ?>

                </div>
            </form>
        </div>

        <p class="selected-currency">
            Wybrana waluta: <?php echo htmlspecialchars($currency["code"]); ?>
        </p>

        <div class="balance">
            <?php
                // Tylko widok: zaokrąglamy w dół do pełnych jednostek (0,99 -> 0).
                // Wartość w bazie danych się nie zmienia.
                echo number_format(
                    floor($convertedBalance + 0.000001),
                    0,
                    ',',
                    ' '
                );
            ?>
            <?php echo htmlspecialchars($currency["symbol"]); ?>
        </div>

        <p class="info">
            Aktualne saldo Twojego konta
        </p>

        <a class="button back" href="Uzytkownik1.html">
            Wyjdź
        </a>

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

