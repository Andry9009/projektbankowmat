<?php

require_once "sprawdz_sesje.php";

$username = $_SESSION["username"];

$currencySymbols = [
    "PLN" => "zł",
    "EUR" => "€",
    "USD" => "$",
    "UAH" => "₴"
];

$result = $conn->query(
    "SELECT type, currency_code, amount, amount_pln, created_at
     FROM transactions
     WHERE username = '$username'
     ORDER BY created_at DESC
     LIMIT 20"
);

?>

<!DOCTYPE html>
<html lang="pl">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Historia transakcji</title>

    <link rel="stylesheet" href="Operacje.css">
    <link rel="stylesheet" href="dostepnosc.css">
    <link rel="shortcut icon" href="Icon.png" type="image/x-icon">

    <style>
        /* Wpłata - niebieska, wypłata - czerwona */
        .transaction.deposit {
            border-left: 8px solid #42a5f5 !important;
        }

        .transaction.deposit .transaction-top strong,
        .transaction.deposit .transaction-bottom strong {
            color: #64b5f6 !important;
        }

        .transaction.withdrawal {
            border-left: 8px solid #ef5350 !important;
        }

        .transaction.withdrawal .transaction-top strong,
        .transaction.withdrawal .transaction-bottom strong {
            color: #ef5350 !important;
        }
    </style>
</head>

<body>

<header>
    <h1>Baknkomat "3000"</h1>
</header>

<main>

<div class="operation">

    <h2>Historia transakcji</h2>

    <div class="transaction-history">

        <?php if ($result && $result->num_rows > 0): ?>

            <?php while ($row = $result->fetch_assoc()): ?>

                <?php
                $symbol = $currencySymbols[$row["currency_code"]] ?? "";

                $isDeposit = $row["type"] === "WPŁATA";
                $typeClass = $isDeposit ? "deposit" : "withdrawal";
                ?>

                <div class="transaction <?php echo $typeClass; ?>">

                    <div class="transaction-top">

                        <strong>
                            <?php echo htmlspecialchars($row["type"]); ?>
                        </strong>

                        <span>
                            <?php
                            echo date(
                                "d.m.Y H:i",
                                strtotime($row["created_at"])
                            );
                            ?>
                        </span>

                    </div>

                    <div class="transaction-bottom">

                        <span>
                            <?php echo htmlspecialchars($row["currency_code"]); ?>
                        </span>

                        <strong>
                            <?php
                            echo number_format(
                                $row["amount"],
                                2,
                                ",",
                                " "
                            );
                            ?>
                            <?php echo htmlspecialchars($symbol); ?>
                        </strong>

                    </div>

                    <div class="transaction-pln">

                        Wartość operacji:
                        <?php
                        echo number_format(
                            $row["amount_pln"],
                            2,
                            ",",
                            " "
                        );
                        ?>
                        zł

                    </div>

                </div>

            <?php endwhile; ?>

        <?php else: ?>

            <p class="info">
                Brak wykonanych transakcji.
            </p>

        <?php endif; ?>

    </div>

    <a href="Uzytkownik1.html" class="button cancel">
        Powrót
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

