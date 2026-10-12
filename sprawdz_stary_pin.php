<?php

session_start();

require_once "database.php";

if (!isset($_POST["pin"])) {
    echo "ERROR";
    exit();
}

if (!isset($_SESSION["username"])) {
    echo "ERROR";
    exit();
}

$username = $_SESSION["username"];

$pin = $_POST["pin"];

$result = $conn->query(
    "SELECT pin, failed_attempts, blocked
     FROM users
     WHERE username = '$username'"
);

$user = $result->fetch_assoc();

if (!$user) {
    echo "ERROR";
    exit();
}

// Karta zablokowana
if ($user["blocked"] == 1) {
    echo "BLOCKED";
    exit();
}

// Poprawny PIN
if ((int)$pin === (int)$user["pin"]) {

    echo "OK";
    exit();
}

// Błędny PIN
$failed_attempts = $user["failed_attempts"];
$failed_attempts++;

if ($failed_attempts >= 3) {

    $conn->query(
        "UPDATE users
         SET failed_attempts = 3,
             blocked = 1
         WHERE username = '$username'"
    );

    echo "BLOCKED";
    exit();
}

// Zapisujemy błędną próbę
$conn->query(
    "UPDATE users
     SET failed_attempts = $failed_attempts
     WHERE username = '$username'"
);

$remaining = 3 - $failed_attempts;

echo "WRONG:" . $remaining;

?>