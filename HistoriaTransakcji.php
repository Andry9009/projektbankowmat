<?php

require_once "sprawdz_sesje.php";

$username = $_SESSION["username"];

$currencySymbols = [
    "PLN" => "zł",
    "EUR" => "€",
    "USD" => "$",
    "UAH" => "₴"
];

$stmt = $conn->prepare(
    "SELECT type, currency_code, amount, amount_pln, created_at
     FROM transactions
     WHERE username = ?
     ORDER BY created_at DESC
     LIMIT 20"
);
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();
$stmt->close();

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

                $typeClass = match ($row["type"]) {
                    "WPŁATA" => "tx-deposit",
                    "WYPŁATA" => "tx-withdrawal",
                    default => "tx-other"
                };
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

