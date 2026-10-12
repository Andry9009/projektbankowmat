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

$currencySymbol = "";
$selectedCurrency = $_POST["currency"] ?? "";
$currency = null;
$error = "";
$amount = 0;
$banknotes = [];
$withdrawalReady = false;
$maxBanknotes = 30;


// ==================================================
// POBRANIE WALUTY
// ==================================================

if ($selectedCurrency !== "" && !in_array($selectedCurrency, $allowedCurrencies, true)) {
    $selectedCurrency = "";
}

// ==================================================
// ANULOWANIE / NOWA WALUTA
// ==================================================

if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["currency"]) && !isset($_POST["confirmWithdrawal"]) && !isset($_POST["amount"])) {
    unset(
        $_SESSION["withdrawal_plan"],
        $_SESSION["withdrawal_currency"],
        $_SESSION["withdrawal_amount"]
    );
}

// ==================================================
// POBIERAMY DANE WALUTY
// ==================================================

if ($selectedCurrency !== "") {

    $result = $conn->query(
        "SELECT code, name, rate_to_pln
         FROM currencies
         WHERE code = '$selectedCurrency'"
    );

    if ($result && $result->num_rows === 1) {
        $currency = $result->fetch_assoc();
        $currencySymbol = $currencySymbols[$selectedCurrency];
    } else {
        $selectedCurrency = "";
        $error = "Nie znaleziono waluty.";
    }
}

// ==================================================
// ODBIÓR GOTÓWKI
// ==================================================

if (
    $_SERVER["REQUEST_METHOD"] === "POST"
    && isset($_POST["confirmWithdrawal"])
) {

    if (!isset($_SESSION["withdrawal_plan"])) {
        $error = "Wypłata wygasła. Wybierz kwotę ponownie.";
    } else {

        $selectedCurrency = $_SESSION["withdrawal_currency"] ?? "";
        $amount = (int)($_SESSION["withdrawal_amount"] ?? 0);
        $plan = $_SESSION["withdrawal_plan"];
        $currencySymbol = $currencySymbols[$selectedCurrency] ?? "";

        if (!in_array($selectedCurrency, $allowedCurrencies, true) || $amount <= 0) {
            $error = "Nieprawidłowe dane wypłaty.";
        } else {

            $result = $conn->query(
                "SELECT code, name, symbol, rate_to_pln
                 FROM currencies
                 WHERE code = '$selectedCurrency'"
            );

            $currency = $result ? $result->fetch_assoc() : null;

            if (!$currency) {
                $error = "Nie znaleziono waluty.";
            } else {

                $totalPLN = $amount * (float)$currency["rate_to_pln"];

                $conn->begin_transaction();

                try {

                    // 1. Blokujemy saldo użytkownika na czas transakcji.
                    $result = $conn->query(
                        "SELECT balance
                         FROM users
                         WHERE username = '$username'
                         FOR UPDATE"
                    );

                    $user = $result ? $result->fetch_assoc() : null;

                    if (!$user) {
                        throw new Exception("Nie znaleziono użytkownika.");
                    }

                    if ((float)$user["balance"] < $totalPLN) {
                        throw new Exception("Brak wystarczających środków na koncie.");
                    }

                    // 2. Sprawdzamy ponownie, czy banknoty nadal istnieją.
                    $stmt = $conn->prepare(
                        "UPDATE atm_banknotes
                         SET quantity = quantity - ?
                         WHERE currency_code = ?
                           AND denomination = ?
                           AND quantity >= ?"
                    );

                    foreach ($plan as $denomination => $quantity) {

                        $denomination = (int)$denomination;
                        $quantity = (int)$quantity;

                        $stmt->bind_param(
                            "isii",
                            $quantity,
                            $selectedCurrency,
                            $denomination,
                            $quantity
                        );

                        $stmt->execute();

                        if ($stmt->affected_rows !== 1) {
                            throw new Exception("Brak wymaganych banknotów w bankomacie.");
                        }
                    }

                    $stmt->close();

                    // 3. Dopiero teraz odejmujemy pieniądze od salda.
                    $stmt = $conn->prepare(
                        "UPDATE users
                         SET balance = balance - ?
                         WHERE username = ?
                           AND balance >= ?"
                    );

                    $stmt->bind_param("dsd", $totalPLN, $username, $totalPLN);
                    $stmt->execute();

                    if ($stmt->affected_rows !== 1) {
                        throw new Exception("Nie udało się zmniejszyć salda.");
                    }

                    $stmt->close();

                    $stmt = $conn->prepare(
                        "INSERT INTO transactions
                            (username, type, currency_code, amount, amount_pln)
                        VALUES (?, 'WYPŁATA', ?, ?, ?)"
                    );

                    $stmt->bind_param(
                        "ssdd",
                        $username,
                        $selectedCurrency,
                        $amount,
                        $totalPLN
                    );

                    $stmt->execute();

                    $transactionId = $stmt->insert_id;

                    $stmt->close();

                    $conn->commit();

                    unset(
                        $_SESSION["withdrawal_plan"],
                        $_SESSION["withdrawal_currency"],
                        $_SESSION["withdrawal_amount"]
                    );

                    $_SESSION["last_transaction_id"] = $transactionId;

                    header("Location: potwierdzenie.php");
                    exit();

                } catch (Throwable $e) {

                    $conn->rollback();
                    $error = $e->getMessage();
                    $selectedCurrency = $_SESSION["withdrawal_currency"] ?? $selectedCurrency;
                    $withdrawalReady = true;

                    foreach ($plan as $denomination => $quantity) {
                        for ($i = 0; $i < (int)$quantity; $i++) {
                            $banknotes[] = (int)$denomination;
                        }
                    }
                }
            }
        }
    }
}

// ==================================================
// WYBÓR KWOTY I PRZYGOTOWANIE BANKNOTÓW
// ==================================================

elseif (
    $_SERVER["REQUEST_METHOD"] === "POST"
    && isset($_POST["amount"])
) {

    $selectedCurrency = $_POST["currency"] ?? "";
    $amount = (int)($_POST["amount"] ?? 0);

    if (!in_array($selectedCurrency, $allowedCurrencies, true)) {
        $error = "Najpierw wybierz walutę.";
    } elseif (!$currency) {
        $error = "Nie znaleziono waluty.";
    } elseif ($amount <= 0) {
        $error = "Nieprawidłowa kwota.";
    } else {

        // Pobieramy aktualne saldo użytkownika.
        $result = $conn->query(
            "SELECT balance
             FROM users
             WHERE username = '$username'"
        );

        $user = $result ? $result->fetch_assoc() : null;

        if (!$user) {
            $error = "Nie znaleziono użytkownika.";
        } else {

            $totalPLN = $amount * (float)$currency["rate_to_pln"];

            if ((float)$user["balance"] < $totalPLN) {
                $error = "Brak wystarczających środków na koncie.";
            } else {

                // Pobieramy banknoty faktycznie znajdujące się w bankomacie.
                $result = $conn->query(
                    "SELECT denomination, quantity
                     FROM atm_banknotes
                     WHERE currency_code = '$selectedCurrency'
                       AND quantity > 0
                     ORDER BY denomination DESC"
                );

                $inventory = [];

                if ($result) {
                    while ($row = $result->fetch_assoc()) {
                        $inventory[] = [
                            "denomination" => (int)$row["denomination"],
                            "quantity" => (int)$row["quantity"]
                        ];
                    }
                }

                // Największy możliwy nominał w bankomacie - z niego wynika
                // największa kwota do wypłaty w jednej operacji.
                $maxDenomination = 0;

                foreach ($inventory as $item) {
                    if ($item["denomination"] > $maxDenomination) {
                        $maxDenomination = $item["denomination"];
                    }
                }

                $tooLarge = $maxDenomination > 0
                    && $amount > $maxBanknotes * $maxDenomination;

                // Przy zbyt dużej kwocie (lub braku banknotów) nie liczymy tablic,
                // żeby nie zużywać pamięci i czasu na niemożliwą wypłatę.
                $dpAmount = ($tooLarge || $maxDenomination === 0) ? 0 : $amount;

                // Dynamic programming z ograniczoną liczbą banknotów.
                $possible = array_fill(0, $dpAmount + 1, false);
                $parentSum = array_fill(0, $dpAmount + 1, -1);
                $parentDenomination = array_fill(0, $dpAmount + 1, 0);

                $possible[0] = true;

                foreach ($inventory as $item) {

                    $denomination = $item["denomination"];
                    $quantity = $item["quantity"];

                    // Nie ma sensu brać więcej sztuk, niż mieści się w kwocie.
                    $copies = $denomination > 0
                        ? min($quantity, intdiv($dpAmount, $denomination))
                        : 0;

                    for ($copy = 0; $copy < $copies; $copy++) {

                        for (
                            $sum = $dpAmount;
                            $sum >= $denomination;
                            $sum--
                        ) {

                            if (
                                !$possible[$sum]
                                && $possible[$sum - $denomination]
                            ) {

                                $possible[$sum] = true;
                                $parentSum[$sum] = $sum - $denomination;
                                $parentDenomination[$sum] = $denomination;
                            }
                        }
                    }
                }

                if ($tooLarge) {

                    $error =
                        "Tej kwoty nie można wypłacić w jednej operacji. "
                        . "Maksymalnie można wydać "
                        . $maxBanknotes
                        . " banknotów.";

                } elseif ($maxDenomination === 0 || !$possible[$amount]) {

                    $error =
                        "Tej kwoty nie można wypłacić dostępnymi banknotami "
                        . "w walucie " . $currency["code"] . ".";
                } else {

                    // Odtwarzamy dokładne banknoty do animacji.
                    $current = $amount;
                    $plan = [];

                    while ($current > 0) {

                        $denomination = $parentDenomination[$current];

                        if ($denomination <= 0) {
                            $error = "Nie udało się przygotować wypłaty.";
                            break;
                        }

                        if (!isset($plan[$denomination])) {
                            $plan[$denomination] = 0;
                        }

                        $plan[$denomination]++;
                        $current = $parentSum[$current];
                    }

                    if ($error === "") {

                        krsort($plan, SORT_NUMERIC);

                        $numberOfBanknotes = 0;

                        foreach ($plan as $denomination => $quantity) {
                            $numberOfBanknotes += (int)$quantity;
                        }

                        if ($numberOfBanknotes > $maxBanknotes) {

                            $error =
                                "Tej kwoty nie można wypłacić w jednej operacji. "
                                . "Maksymalnie można wydać "
                                . $maxBanknotes
                                . " banknotów.";

                        } else {

                            foreach ($plan as $denomination => $quantity) {
                                for ($i = 0; $i < $quantity; $i++) {
                                    $banknotes[] = (int)$denomination;
                                }
                            }

                            $_SESSION["withdrawal_plan"] = $plan;
                            $_SESSION["withdrawal_currency"] = $selectedCurrency;
                            $_SESSION["withdrawal_amount"] = $amount;

                            $withdrawalReady = true;
                        }
                    }
                }
            }
        }
    }
}


// ==================================================
// KWOTY NA PRZYCISKACH (tutaj można je łatwo zmienić)
// ==================================================

if ($selectedCurrency === "UAH") {
    $basicAmounts = [2000, 5000, 10000];
    $extraAmounts = [20000, 30000, 40000, 50000];
} else {
    $basicAmounts = [100, 200, 500];
    $extraAmounts = [1000, 1500, 2500, 5000];
}

// Po błędzie (np. brak środków) wracamy do tego widoku, z którego wybrano kwotę.
$startView = "basic";
$customValue = "";

if (
    $_SERVER["REQUEST_METHOD"] === "POST"
    && isset($_POST["amount"])
    && !isset($_POST["confirmWithdrawal"])
) {
    $postedAmount = (int)$_POST["amount"];

    if (in_array($postedAmount, $extraAmounts, true)) {
        $startView = "extra";
    } elseif (!in_array($postedAmount, $basicAmounts, true)) {
        $startView = "custom";
        $customValue = $postedAmount > 0 ? (string)$postedAmount : "";
    }
}

?>
<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Wypłata - Baknkomat 3000</title>
    <link rel="stylesheet" href="Operacje.css">
    <link rel="stylesheet" href="dostepnosc.css">
    <link rel="shortcut icon" href="Icon.png" type="image/x-icon">
    <style>
        [hidden] { display: none !important; }

        .custom-amount {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 12px;
            width: 100%;
            margin: 10px auto 18px;
        }

        .custom-amount label {
            color: #b0bec5;
            font-size: 22px;
        }

        .custom-amount input {
            box-sizing: border-box;
            width: min(320px, 90%);
            height: 64px;
            border: 3px solid #1565c0;
            border-radius: 10px;
            background-color: #263238;
            color: #ffffff;
            font-size: 30px;
            text-align: center;
        }

        .custom-amount .custom-submit {
            box-sizing: border-box;
            width: min(320px, 90%);
            min-height: 70px;
            border: 3px solid #1565c0;
            border-radius: 10px;
            background-color: #263238;
            color: #ffffff;
            font-size: 24px;
            font-weight: bold;
            cursor: pointer;
            box-shadow: 0 4px 0 #0d47a1;
        }

        .custom-amount .custom-submit:hover {
            background-color: #1565c0;
        }

        .custom-amount .custom-submit:active {
            transform: translateY(4px);
            box-shadow: none;
        }
    </style>
</head>
<body>

<header>
    <h1>Baknkomat "3000"</h1>
</header>

<main>

<div class="operation withdrawal">

<?php if (!$currency && !$withdrawalReady): ?>

    <h2>Wypłata pieniędzy</h2>

    <p class="instruction">Wybierz walutę wypłaty:</p>

    <form method="POST" class="currency-form">
        <div class="currency-buttons">
            <button type="submit" name="currency" value="PLN">PLN<br><span>Złoty</span></button>
            <button type="submit" name="currency" value="EUR">EUR<br><span>Euro</span></button>
            <button type="submit" name="currency" value="USD">USD<br><span>Dolar</span></button>
            <button type="submit" name="currency" value="UAH">UAH<br><span>Hrywna</span></button>
        </div>
    </form>

<?php elseif (!$withdrawalReady): ?>

    <h2>Wypłata pieniędzy</h2>

    <?php if ($error !== ""): ?>
        <p class="error-message">
            <?php echo htmlspecialchars($error); ?>
        </p>
    <?php endif; ?>

    <p class="instruction">
        Wybrana waluta:
        <strong>
            <?php echo htmlspecialchars($currency["code"]); ?>
        </strong>
    </p>

    <p class="instruction">
        Maksymalnie 30 banknotów na jedną wypłatę.
    </p>

    <form action="Wyplata1.php" method="POST" id="withdrawalForm">

        <input
            type="hidden"
            name="currency"
            value="<?php echo htmlspecialchars($selectedCurrency); ?>"
        >

        <!-- PODSTAWOWE KWOTY (4 przyciski: 3 kwoty + INNE) -->

        <div class="withdrawal-amounts" id="basicAmounts">

            <?php foreach ($basicAmounts as $value): ?>
                <button type="submit" name="amount" value="<?php echo (int)$value; ?>">
                    <?php echo (int)$value . " " . htmlspecialchars($currencySymbol); ?>
                </button>
            <?php endforeach; ?>

            <button type="button" id="otherAmount">
                INNE
            </button>

        </div>


        <!-- DODATKOWE KWOTY (po naciśnięciu INNE zastępują 4 przyciski powyżej) -->

        <div class="withdrawal-amounts" id="extraAmounts" hidden>

            <?php foreach ($extraAmounts as $value): ?>
                <button type="submit" name="amount" value="<?php echo (int)$value; ?>">
                    <?php echo (int)$value . " " . htmlspecialchars($currencySymbol); ?>
                </button>
            <?php endforeach; ?>

        </div>


        <!-- DOWOLNA KWOTA (po naciśnięciu INNA) -->

        <div class="custom-amount" id="customAmountBox" hidden>

            <label for="customAmountInput">Wpisz kwotę:</label>

            <input
                type="text"
                id="customAmountInput"
                inputmode="numeric"
                autocomplete="off"
                maxlength="7"
                placeholder="np. 1250"
                value="<?php echo htmlspecialchars($customValue); ?>"
            >

            <p class="error-message" id="customAmountError" hidden></p>

            <button type="button" id="customAmountSubmit" class="custom-submit">
                WYPŁAĆ
            </button>

        </div>


        <!-- WYMIEŃ (w widoku dodatkowych kwot zamienia się na INNA) -->

        <a href="WymianaBanknotow.php" class="exchange-link" id="exchangeButton">
            WYMIEŃ
        </a>

        <a href="#" class="exchange-link" id="customAmountButton" role="button" hidden>
            INNA
        </a>

        <a href="#" class="exchange-link" id="extraAmountsButton" role="button" hidden>
            DODATKOWE KWOTY
        </a>

        <a href="#" class="exchange-link" id="basicAmountsButton" role="button" hidden>
            PODSTAWOWE KWOTY
        </a>

    </form>

    <script>
    (function () {

        const byId = id => document.getElementById(id);

        const parts = {
            basicAmounts: byId("basicAmounts"),
            extraAmounts: byId("extraAmounts"),
            customBox: byId("customAmountBox"),
            exchange: byId("exchangeButton"),
            custom: byId("customAmountButton"),
            extra: byId("extraAmountsButton"),
            basic: byId("basicAmountsButton")
        };

        const visibleParts = {
            basic: ["basicAmounts", "exchange"],
            extra: ["extraAmounts", "custom", "basic"],
            custom: ["customBox", "extra", "basic"]
        };

        const form = byId("withdrawalForm");
        const customInput = byId("customAmountInput");
        const customError = byId("customAmountError");

        function show(view, focusInput) {

            Object.keys(parts).forEach(key => {
                if (parts[key]) {
                    parts[key].hidden = !visibleParts[view].includes(key);
                }
            });

            if (customError) {
                customError.hidden = true;
            }

            if (focusInput && view === "custom" && customInput) {
                customInput.focus();
            }
        }

        function bindLink(link, view) {
            if (!link) return;
            link.addEventListener("click", event => {
                event.preventDefault();
                show(view, true);
            });
        }

        byId("otherAmount").addEventListener("click", () => show("extra", false));

        bindLink(parts.custom, "custom");
        bindLink(parts.extra, "extra");
        bindLink(parts.basic, "basic");

        function submitCustomAmount() {

            const value = customInput.value.trim();

            if (!/^[1-9][0-9]{0,6}$/.test(value)) {
                customError.textContent = "Nieprawidłowa kwota.";
                customError.hidden = false;
                customInput.focus();
                return;
            }

            const hiddenAmount = document.createElement("input");
            hiddenAmount.type = "hidden";
            hiddenAmount.name = "amount";
            hiddenAmount.value = value;
            form.appendChild(hiddenAmount);

            form.submit();
        }

        customInput.addEventListener("input", () => {
            customInput.value = customInput.value.replace(/\D/g, "");
            customError.hidden = true;
        });

        customInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                submitCustomAmount();
            }
        });

        byId("customAmountSubmit").addEventListener("click", submitCustomAmount);

        show(<?php echo json_encode($startView); ?>, false);

    })();
    </script>

<?php else: ?>

    <?php if ($error !== ""): ?>
        <p class="error-message"><?php echo htmlspecialchars($error); ?></p>
    <?php endif; ?>

    <h2>Wydawanie gotówki</h2>

    <p class="instruction">
        <strong><?php echo (int)$amount . " " . htmlspecialchars($currencySymbol); ?></strong>
        — waluta: <strong><?php echo htmlspecialchars($currency["code"]); ?></strong>
    </p>

    <div id="cashOutput">
        <div id="cashMachine">
            <div id="banknoteSlot">
                <span>Bankomat</span>
            </div>
        </div>

        <div id="banknoteInfo">Przygotowanie gotówki...</div>

        <form action="Wyplata1.php" method="POST">
            <input type="hidden" name="confirmWithdrawal" value="1">
            <button id="takeCash" type="submit">ODBIERZ</button>
        </form>
    </div>

    <script>
    const banknotes = <?php echo json_encode($banknotes, JSON_UNESCAPED_UNICODE); ?>;
    const currencySymbol = <?php echo json_encode($currencySymbol, JSON_UNESCAPED_UNICODE); ?>;
    </script>
    <script src="Wyplata.js"></script>

<?php endif; ?>

<?php if ($error === "" && !$currency && !$withdrawalReady): ?>
<?php elseif (!$withdrawalReady && $error !== ""): ?>
<?php endif; ?>

<a class="button cancel" href="Uzytkownik1.html">Anuluj</a>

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

