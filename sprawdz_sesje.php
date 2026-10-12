<?php

session_start();

require_once "database.php";

if (!isset($_SESSION["username"])) {
    header("Location: Strona Glowna.php");
    exit();
}

$username = $_SESSION["username"];

$result = $conn->query(
    "SELECT blocked
     FROM users
     WHERE username = '$username'"
);

$user = $result->fetch_assoc();

if (!$user) {
    session_unset();
    session_destroy();

    header("Location: Strona Glowna.php");
    exit();
}

if ($user["blocked"] == 1) {

    session_unset();
    session_destroy();

    header("Location: karta_zatrzymana.php");
    exit();
}

?>