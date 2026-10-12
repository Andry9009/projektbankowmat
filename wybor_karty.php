<?php

session_start();

if (!isset($_GET["user"])) {
    header("Location: Strona Glowna.php");
    exit();
}

$user = $_GET["user"];

if ($user !== "User1" && $user !== "User2") {
    header("Location: Strona Glowna.php");
    exit();
}

// Zapamiętujemy wybraną kartę
$_SESSION["username"] = $user;

// Przechodzimy do PIN-u
header("Location: wybor_jezyka.php");
exit();

?>
