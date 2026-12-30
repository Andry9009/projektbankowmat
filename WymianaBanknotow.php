<?php

require_once "sprawdz_sesje.php";

$username = $_SESSION["username"];

$allowedCurrencies = ["PLN", "EUR", "USD", "UAH"];

$currencySymbols = [
    "PLN" => "zł",
    "EUR" => "€",
    "USD" => "$",
    "UAH" => "₴"
];

$selectedCurrency = $_POST["currency"] ?? "";
$error = "";
$success = "";
$exchangedBanknotes = [];

if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["collectExchange"])) {
    unset($_SESSION["exchange_receipt"]);
    header("Location: Uzytkownik1.html");
    exit();
}

$collectView = ($_GET["stage"] ?? "") === "collect";
$savedExchange = $_SESSION["exchange_receipt"] ?? null;
if ($collectView && is_array($savedExchange)) {
    $selectedCurrency = (string)($savedExchange["currency"] ?? "");
    $success = (string)($savedExchange["success"] ?? "");
    $exchangedBanknotes = is_array($savedExchange["banknotes"] ?? null)
        ? $savedExchange["banknotes"]
        : [];
} elseif (!$collectView && !isset($_POST["exchange"])) {
    unset($_SESSION["exchange_receipt"]);
}

$denominations = [];

if (
    $selectedCurrency !== ""
    && !in_array($selectedCurrency, $allowedCurrencies, true)
) {
    $selectedCurrency = "";
}

/* =========================
   WYBÓR WALUTY
========================= */

if ($selectedCurrency !== "") {

    $stmt = $conn->prepare(
        "SELECT denomination
         FROM atm_banknotes
         WHERE currency_code = ?
         ORDER BY denomination ASC"
    );

    $stmt->bind_param("s", $selectedCurrency);
    $stmt->execute();

    $result = $stmt->get_result();

    while ($row = $result->fetch_assoc()) {
        $denominations[] = (int)$row["denomination"];
    }

    $stmt->close();

    if (count($denominations) === 0) {
        $error = "Brak banknotów w wybranej walucie.";
    }
}


/* =========================
   WYMIANA
========================= */

if (
    $_SERVER["REQUEST_METHOD"] === "POST"
    && isset($_POST["exchange"])
) {

    $selectedCurrency = $_POST["currency"] ?? "";
    $fromDenomination = (int)($_POST["fromDenomination"] ?? 0);
    $toDenomination = (int)($_POST["toDenomination"] ?? 0);
    $rawQuantity = $_POST["quantity"] ?? "";
    $quantity = is_string($rawQuantity) && ctype_digit($rawQuantity)
        ? (int)$rawQuantity
        : 0;

    if (!in_array($selectedCurrency, $allowedCurrencies, true)) {

        $error = "Nieprawidłowa waluta.";

    } elseif ($fromDenomination <= 0 || $toDenomination <= 0) {

        $error = "Wybierz poprawne nominały.";

    } elseif (
        !in_array($fromDenomination, $denominations, true)
        || !in_array($toDenomination, $denominations, true)
    ) {

        $error = "Wybierz poprawne nominały.";

    } elseif ($fromDenomination === $toDenomination) {

        $error = "Wybierz dwa różne nominały.";

    } elseif ($quantity <= 0) {

        $error = "Liczba banknotów musi być większa od 0.";

    } elseif ($quantity > 10000) {

        $error = "Nie można wymienić więcej niż 10000 banknotów naraz.";

    } elseif (($fromDenomination * $quantity) % $toDenomination !== 0) {

        // Liczy się łączna wartość oddawanych banknotów, np. 10 × 100 = 1000,
        // więc można wymienić je na 1 × 1000 (a nie tylko duże banknoty na mniejsze).
        $error =
            "Tej kwoty nie można dokładnie wymienić "
            . "na wybrany nominał.";

    } elseif (intdiv($fromDenomination * $quantity, $toDenomination) > 30) {

        $error = "Można otrzymać maksymalnie 30 banknotów podczas wymiany.";

    } else {

        $newBanknotes =
            intdiv($fromDenomination * $quantity, $toDenomination);

        $conn->begin_transaction();

        try {

            /* Sprawdzamy, czy nominał oddawany jest znany bankomatowi. */
            $stmt = $conn->prepare(
                "SELECT quantity
                 FROM atm_banknotes
                 WHERE currency_code = ?
                   AND denomination = ?
                 FOR UPDATE"
            );

            $stmt->bind_param(
                "sd",
                $selectedCurrency,
                $fromDenomination
            );

            $stmt->execute();

            $result = $stmt->get_result();
            $source = $result->fetch_assoc();

            $stmt->close();

            if (!$source) {
                throw new Exception(
                    "Wybrany banknot nie znajduje się w bankomacie."
                );
            }

            /* Sprawdzamy zapas banknotów, które bankomat ma wydać. */
            $stmt = $conn->prepare(
                "SELECT quantity
                 FROM atm_banknotes
                 WHERE currency_code = ?
                   AND denomination = ?
                 FOR UPDATE"
            );

            $stmt->bind_param(
                "sd",
                $selectedCurrency,
                $toDenomination
            );

            $stmt->execute();

            $result = $stmt->get_result();
            $target = $result->fetch_assoc();

            $stmt->close();

            if (!$target) {
                throw new Exception(
                    "Wybrany nominał nie jest dostępny w bankomacie."
                );
            }

            if ((int)$target["quantity"] < $newBanknotes) {
                throw new Exception(
                    "Bankomat nie ma wystarczającej liczby "
                    . "banknotów po " . $toDenomination . "."
                );
            }


            /* Bankomat przyjmuje oddane banknoty i zwiększa ich zapas. */
            $stmt = $conn->prepare(
                "UPDATE atm_banknotes
                 SET quantity = quantity + ?
                 WHERE currency_code = ?
                   AND denomination = ?"
            );

            $stmt->bind_param(
                "isi",
                $quantity,
                $selectedCurrency,
                $fromDenomination
            );

            $stmt->execute();

            if ($stmt->affected_rows !== 1) {
                throw new Exception(
                    "Nie udało się pobrać banknotów."
                );
            }

            $stmt->close();


            /* Wydajemy banknoty docelowe i zmniejszamy ich zapas. */
            $stmt = $conn->prepare(
                "UPDATE atm_banknotes
                 SET quantity = quantity - ?
                 WHERE currency_code = ?
                   AND denomination = ?
                   AND quantity >= ?"
            );

            $stmt->bind_param(
                "isii",
                $newBanknotes,
                $selectedCurrency,
                $toDenomination,
                $newBanknotes
            );

            $stmt->execute();

            if ($stmt->affected_rows !== 1) {
                throw new Exception(
                    "Nie udało się przygotować nowych banknotów."
                );
            }

            $stmt->close();

            $stmt = $conn->prepare(
                "SELECT rate_to_pln FROM currencies WHERE code = ? LIMIT 1"
            );
            $stmt->bind_param("s", $selectedCurrency);
            $stmt->execute();
            $currency = $stmt->get_result()->fetch_assoc();
            $stmt->close();
            if (!$currency || (float)$currency["rate_to_pln"] <= 0) {
                throw new Exception("Nie znaleziono kursu wybranej waluty.");
            }

            $totalAmount = $fromDenomination * $quantity;
            $amountPLN = round($totalAmount * (float)$currency["rate_to_pln"], 2);
            $stmt = $conn->prepare(
                "INSERT INTO transactions
                    (username, type, currency_code, amount, amount_pln)
                 VALUES (?, 'WYMIANA', ?, ?, ?)"
            );
            $stmt->bind_param("ssdd", $username, $selectedCurrency, $totalAmount, $amountPLN);
            $stmt->execute();
            $stmt->close();

            $conn->commit();

            $symbol = $currencySymbols[$selectedCurrency];

            // Banknoty do pokazania w animacji wydawania (maksymalnie 30, jak przy wypłacie).
            $exchangedBanknotes = array_fill(
                0,
                min($newBanknotes, 30),
                $toDenomination
            );

            $success =
                $quantity
                . " × "
                . $fromDenomination
                . " "
                . $symbol
                . " → "
                . $newBanknotes
                . " × "
                . $toDenomination
                . " "
                . $symbol;

            $_SESSION["exchange_receipt"] = [
                "currency" => $selectedCurrency,
                "success" => $success,
                "banknotes" => $exchangedBanknotes
            ];
            header("Location: WymianaBanknotow.php?stage=collect");
            exit();

        } catch (Throwable $e) {

            $conn->rollback();

            $error = $e->getMessage();
        }
    }
}

?>

<!DOCTYPE html>
<html lang="pl">

<head>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Wymiana banknotów</title>

    <link rel="stylesheet" href="Operacje.css">
    <link rel="stylesheet" href="dostepnosc.css">
    <link rel="shortcut icon" href="Icon.png" type="image/x-icon">

</head>

<body>

<header>
    <h1>Baknkomat "3000"</h1>
</header>

<main>

<div class="operation exchange">

<?php if ($selectedCurrency === ""): ?>

    <h2>Wymiana banknotów</h2>

    <p class="instruction">
        Wybierz walutę:
    </p>

    <form method="POST" class="currency-form">

        <div class="currency-buttons">

            <button type="submit" name="currency" value="PLN">
                PLN
                <span>Złoty</span>
            </button>

            <button type="submit" name="currency" value="EUR">
                EUR
                <span>Euro</span>
            </button>

            <button type="submit" name="currency" value="USD">
                USD
                <span>Dolar</span>
            </button>

            <button type="submit" name="currency" value="UAH">
                UAH
                <span>Hrywna</span>
            </button>

        </div>

    </form>

<?php else: ?>

    <h2>Wymiana banknotów</h2>

    <p class="instruction">
        Waluta:
        <strong>
            <?php echo htmlspecialchars($selectedCurrency); ?>
        </strong>
    </p>

    <?php if ($error !== ""): ?>

        <p class="error-message">
            <?php echo htmlspecialchars($error); ?>
        </p>

    <?php endif; ?>

    <?php if ($success !== ""): ?>

        <p class="exchange-success">
            Wymiana zakończona:
            <strong>
                <?php echo htmlspecialchars($success); ?>
            </strong>
        </p>

        <!-- ANIMACJA ODBIORU BANKNOTÓW (jak przy wypłacie) -->

        <div id="cashOutput">
            <div id="cashMachine">
                <div id="banknoteSlot">
                    <span>Bankomat</span>
                </div>
            </div>

            <div id="banknoteInfo">Przygotowanie gotówki...</div>

            <form action="WymianaBanknotow.php" method="POST">
                <input
                    type="hidden"
                    name="currency"
                    value="<?php echo htmlspecialchars($selectedCurrency); ?>"
                >
                <button id="takeCash" type="submit" name="collectExchange" value="1">ODBIERZ</button>
            </form>
        </div>

        <script>
        const banknotes = <?php echo json_encode($exchangedBanknotes); ?>;
        const currencySymbol = <?php echo json_encode($currencySymbols[$selectedCurrency], JSON_UNESCAPED_UNICODE); ?>;
        </script>
        <script src="Wyplata.js"></script>

    <?php else: ?>

    <form method="POST" class="exchange-form">

        <input
            type="hidden"
            name="currency"
            value="<?php echo htmlspecialchars($selectedCurrency); ?>"
        >

        <div class="exchange-box">

            <label for="fromDenomination">
                Banknot, który oddajesz:
            </label>

            <select
                id="fromDenomination"
                name="fromDenomination"
                required
            >

                <option value="">
                    Wybierz banknot
                </option>

                <?php foreach ($denominations as $denomination): ?>

                    <option value="<?php echo $denomination; ?>">
                        <?php
                        echo $denomination
                            . " "
                            . $currencySymbols[$selectedCurrency];
                        ?>
                    </option>

                <?php endforeach; ?>

            </select>

        </div>


        <div class="exchange-arrow">
            ↓
        </div>


        <div class="exchange-box">

            <label for="toDenomination">
                Banknot, który chcesz otrzymać:
            </label>

            <select
                id="toDenomination"
                name="toDenomination"
                required
            >

                <option value="">
                    Wybierz banknot
                </option>

                <?php foreach ($denominations as $denomination): ?>

                    <option value="<?php echo $denomination; ?>">
                        <?php
                        echo $denomination
                            . " "
                            . $currencySymbols[$selectedCurrency];
                        ?>
                    </option>

                <?php endforeach; ?>

            </select>

        </div>


        <div class="exchange-box">

            <label for="quantity">
                Liczba oddawanych banknotów:
            </label>

            <input
                type="number"
                id="quantity"
                name="quantity"
                min="1"
                value="1"
                required
            >

        </div>


        <button
            type="submit"
            name="exchange"
            value="1"
            class="exchange-button"
        >
            WYMIEŃ BANKNOTY
        </button>

    </form>

    <?php endif; ?>

<?php endif; ?>

<a href="Uzytkownik1.html" class="button cancel">
    ANULUJ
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
    <script src="reklama_operacji.js"></script>
</body>
</html>
