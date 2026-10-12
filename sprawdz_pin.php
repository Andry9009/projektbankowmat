<?php

session_start();

require_once "database.php";

if (!isset($_POST["pin"])) {
    header("Location: Wprowadz pin1.html");
    exit();
}

// Sprawdzamy, czy wcześniej wybrano kartę
if (!isset($_SESSION["username"])) {
    header("Location: Strona Glowna.php");
    exit();
}

$username = $_SESSION["username"];

$pin = $_POST["pin"];

$sql = "SELECT * FROM users WHERE username = '$username'";
$result = $conn->query($sql);

$user = $result->fetch_assoc();

if (!$user) {
    header("Location: Wprowadz pin1.html?error=no_user");
    exit();
}

$failed_attempts = $user["failed_attempts"];
$blocked = $user["blocked"];

// Karta jest już zablokowana
if ($blocked == 1) {
    header("Location: Wprowadz pin1.html?error=blocked");
    exit();
}

// Poprawny PIN
if ((int)$pin === (int)$user["pin"]) {

    // Zerujemy liczbę błędnych prób
    $conn->query(
        "UPDATE users 
         SET failed_attempts = 0 
         WHERE username = '$username'"
    );

    header("Location: Uzytkownik1.html");
    exit();
}

// Błędny PIN
$failed_attempts++;

if ($failed_attempts >= 3) {

    $conn->query(
        "UPDATE users 
         SET failed_attempts = 3, blocked = 1 
         WHERE username = '$username'"
    );

    session_unset();
    session_destroy();

    header("Location: karta_zatrzymana.php");
    exit();
}

// Zapisujemy liczbę błędnych prób
$conn->query(
    "UPDATE users 
     SET failed_attempts = $failed_attempts 
     WHERE username = '$username'"
);

$remaining = 3 - $failed_attempts;

header(
    "Location: Wprowadz pin1.html?error=wrong&remaining=$remaining"
);

exit();

?>