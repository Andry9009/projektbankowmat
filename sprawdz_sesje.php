<?php

session_start();

require_once "database.php";

if (
    !in_array($_SESSION["username"] ?? null, ["User1", "User2"], true)
    || ($_SESSION["authenticated"] ?? false) !== true
) {
    $_SESSION = [];
    session_destroy();
    header("Location: Strona Glowna.php");
    exit();
}

$username = $_SESSION["username"];

$stmt = $conn->prepare("SELECT blocked, failed_attempts FROM users WHERE username = ? LIMIT 1");
$stmt->bind_param("s", $username);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();
$stmt->close();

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

if ((int)$user["failed_attempts"] >= 3) {
    $stmt = $conn->prepare("UPDATE users SET blocked = 1 WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $stmt->close();
    session_unset();
    session_destroy();
    header("Location: karta_zatrzymana.php");
    exit();
}

?>
