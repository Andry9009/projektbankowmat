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
    $quantity = (int)($_POST["quantity"] ?? 0);

    if (!in_array($selectedCurrency, $allowedCurrencies, true)) {

        $error = "Nieprawidłowa waluta.";

    } elseif ($fromDenomination <= 0 || $toDenomination <= 0) {

        $error = "Wybierz poprawne nominały.";

    } elseif ($fromDenomination === $toDenomination) {

        $error = "Wybierz dwa różne nominały.";

    } elseif ($quantity <= 0) {

        $error = "Liczba banknotów musi być większa od 0.";

    } elseif (($fromDenomination * $quantity) % $toDenomination !== 0) {

        // Liczy się łączna wartość oddawanych banknotów, np. 10 × 100 = 1000,
        // więc można wymienić je na 1 × 1000 (a nie tylko duże banknoty na mniejsze).
        $error =
            "Tej kwoty nie można dokładnie wymienić "
            . "na wybrany nominał.";

    } else {

        $newBanknotes =
            intdiv($fromDenomination * $quantity, $toDenomination);

        $conn->begin_transaction();

        try {

            /* Sprawdzamy banknot oddawany */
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

            if ((int)$source["quantity"] < $quantity) {
                throw new Exception(
                    "Bankomat nie ma tylu wybranych banknotów."
                );
            }


            /* Sprawdzamy banknoty, które chcemy dostać */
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


            /* Zabieramy stare banknoty */
            $stmt = $conn->prepare(
                "UPDATE atm_banknotes
                 SET quantity = quantity - ?
                 WHERE currency_code = ?
                   AND denomination = ?
                   AND quantity >= ?"
            );

            $stmt->bind_param(
                "isdi",
                $quantity,
                $selectedCurrency,
                $fromDenomination,
                $quantity
            );

            $stmt->execute();

            if ($stmt->affected_rows !== 1) {
                throw new Exception(
                    "Nie udało się pobrać banknotów."
                );
            }

            $stmt->close();


            /* Dodajemy banknoty docelowe */
            $stmt = $conn->prepare(
                "UPDATE atm_banknotes
                 SET quantity = quantity + ?
                 WHERE currency_code = ?
                   AND denomination = ?"
            );

            $stmt->bind_param(
                "isd",
                $newBanknotes,
                $selectedCurrency,
                $toDenomination
            );

            $stmt->execute();

            if ($stmt->affected_rows !== 1) {
                throw new Exception(
                    "Nie udało się przygotować nowych banknotów."
                );
            }

            $stmt->close();

            $conn->commit();

            $symbol = $currencySymbols[$selectedCurrency];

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

    <?php endif; ?>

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
</body>
</html>

