<?php

require_once "sprawdz_sesje.php";

$username = $_SESSION["username"];
$error = "";
$selectedCurrency = $_POST["currency"] ?? "";
$currency = null;
$denominations = [];

$allowedCurrencies = ["PLN", "EUR", "USD", "UAH"];

$currencySymbols = [
    "PLN" => "zł",
    "EUR" => "€",
    "USD" => "$",
    "UAH" => "₴"
];

$currencySymbol = "";

// ==================================================
// WYBÓR WALUTY
// ==================================================

if ($selectedCurrency !== "" && !in_array($selectedCurrency, $allowedCurrencies, true)) {
    $selectedCurrency = "";
}

// ==================================================
// POBIERANIE DANYCH WYBRANEJ WALUTY
// ==================================================

if ($selectedCurrency !== "") {

    $currencyResult = $conn->query(
        "SELECT code, name, symbol, rate_to_pln
         FROM currencies
         WHERE code = '$selectedCurrency'"
    );

    if ($currencyResult && $currencyResult->num_rows === 1) {
        $currency = $currencyResult->fetch_assoc();
        $currencySymbol = $currencySymbols[$selectedCurrency];
    } else {
        $selectedCurrency = "";
        $error = "Nie znaleziono wybranej waluty.";
    }
}

// ==================================================
// POBIERAMY DOZWOLONE NOMINAŁY DLA WALUTY
// ==================================================

if ($currency) {

    $result = $conn->query(
        "SELECT denomination
         FROM atm_banknotes
         WHERE currency_code = '$selectedCurrency'
         ORDER BY denomination ASC"
    );

    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $denominations[] = (int)$row["denomination"];
        }
    }
}

// ==================================================
// WPŁATA BANKNOTÓW
// ==================================================

if (
    $_SERVER["REQUEST_METHOD"] === "POST"
    && isset($_POST["banknotes"])
) {

    if (!$currency) {
        $error = "Najpierw wybierz walutę.";
    } else {

        $rawBanknotes = trim($_POST["banknotes"] ?? "");

        if ($rawBanknotes === "") {
            $error = "Nie włożono żadnych banknotów.";
        } else {

            $banknotes = explode(",", $rawBanknotes);
            $allowedDenominations = array_flip($denominations);
            $total = 0;
            $valid = true;

            foreach ($banknotes as $banknote) {

                $banknote = (int)$banknote;

                if (!isset($allowedDenominations[$banknote])) {
                    $valid = false;
                    break;
                }

                $total += $banknote;
            }

            if (!$valid) {
                $error = "Włożono nieprawidłowy banknot.";
            }

            elseif ($total <= 0) {
                $error = "Nie włożono żadnych banknotów.";
            }

            else {

                // Przeliczamy wpłaconą walutę na PLN.
                $totalPLN = $total * (float)$currency["rate_to_pln"];

                $conn->begin_transaction();

                try {

                    // 1. Zwiększamy saldo użytkownika.
                    $stmt = $conn->prepare(
                        "UPDATE users
                         SET balance = balance + ?
                         WHERE username = ?"
                    );

                    $stmt->bind_param("ds", $totalPLN, $username);
                    $stmt->execute();

                    if ($stmt->affected_rows !== 1) {
                        throw new Exception("Nie znaleziono użytkownika.");
                    }

                    $stmt->close();

                    // 2. Dodajemy każdy fizyczny banknot do bankomatu.
                    $stmt = $conn->prepare(
                        "INSERT INTO atm_banknotes
                            (currency_code, denomination, quantity)
                         VALUES (?, ?, 1)
                         ON DUPLICATE KEY UPDATE
                            quantity = quantity + 1"
                    );

                    foreach ($banknotes as $banknote) {
                        $banknote = (int)$banknote;
                        $stmt->bind_param("si", $selectedCurrency, $banknote);
                        $stmt->execute();
                    }

                    $stmt->close();

                    $stmt = $conn->prepare(
                        "INSERT INTO transactions
                            (username, type, currency_code, amount, amount_pln)
                        VALUES (?, 'WPŁATA', ?, ?, ?)"
                    );

                    $stmt->bind_param(
                        "ssdd",
                        $username,
                        $selectedCurrency,
                        $total,
                        $totalPLN
                    );

                    $stmt->execute();

                    $transactionId = $stmt->insert_id;

                    $stmt->close();

                    $conn->commit();

                    $_SESSION["last_transaction_id"] = $transactionId;

                    header("Location: potwierdzenie.php");
                    exit();

                } catch (Throwable $e) {

                    $conn->rollback();
                    $error = "Nie udało się wykonać wpłaty.";
                }
            }
        }
    }
}

?>
<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Wpłata - Baknkomat 3000</title>
    <link rel="stylesheet" href="Operacje.css">
    <link rel="stylesheet" href="dostepnosc.css">
    <link rel="shortcut icon" href="Icon.png" type="image/x-icon">
</head>
<body>

<header>
    <h1>Baknkomat "3000"</h1>
</header>

<main>

<div class="operation deposit">

<?php if (!$currency): ?>

    <h2>Wpłata pieniędzy</h2>

    <p class="instruction">Wybierz walutę wpłaty:</p>

    <form method="POST" class="currency-form">
        <div class="currency-buttons">
            <button type="submit" name="currency" value="PLN">PLN<br><span>Złoty</span></button>
            <button type="submit" name="currency" value="EUR">EUR<br><span>Euro</span></button>
            <button type="submit" name="currency" value="USD">USD<br><span>Dolar</span></button>
            <button type="submit" name="currency" value="UAH">UAH<br><span>Hrywna</span></button>
        </div>
    </form>

    <?php if ($error !== ""): ?>
        <p class="error-message"><?php echo htmlspecialchars($error); ?></p>
    <?php endif; ?>

    <a class="button cancel" href="Uzytkownik1.html">Anuluj</a>

<?php else: ?>

    <h2>Wpłata pieniędzy</h2>

    <p class="instruction">
        Wybrana waluta: <strong><?php echo htmlspecialchars($currency["code"]); ?></strong>
    </p>

    <?php if ($error !== ""): ?>
        <p class="error-message"><?php echo htmlspecialchars($error); ?></p>
    <?php endif; ?>

    <form action="Wplata1.php" method="POST">

        <input type="hidden" name="currency" value="<?php echo htmlspecialchars($selectedCurrency); ?>">
        <input type="hidden" name="banknotes" id="banknotesInput">

        <div class="total-box">
            <p>WPŁACASZ:</p>
            <div id="total">0,00 <?php echo htmlspecialchars($currencySymbol); ?></div>
        </div>

        <p class="instruction">Wybierz nominał banknotu:</p>

        <div class="banknotes">
            <?php foreach ($denominations as $denomination): ?>
                <button type="button" data-value="<?php echo $denomination; ?>">
                    <?php echo $denomination . " " . htmlspecialchars($currencySymbol); ?>
                </button>
            <?php endforeach; ?>
        </div>

        <div class="deposit-info">
            <h3>Włożone banknoty:</h3>
            <div id="banknotesList">Brak banknotów</div>
        </div>

        <div class="deposit-buttons">
            <button type="button" id="deposit">WPŁATA</button>
            <button type="button" id="return">ZWRÓĆ BANKNOTY</button>
        </div>

    </form>

    <a class="button cancel" href="Uzytkownik1.html">Anuluj</a>

    <script>
        const currencySymbol = <?php echo json_encode($currencySymbol); ?>;
    </script>
    <script src="Wplata.js"></script>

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
