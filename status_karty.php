<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

$username = $_SESSION["username"] ?? "";
if (!in_array($username, ["User1", "User2"], true)) {
    echo json_encode(["active" => false, "authenticated" => false]);
    exit();
}

require_once "database.php";
$stmt = $conn->prepare("SELECT blocked, failed_attempts FROM users WHERE username = ? LIMIT 1");
if (!$stmt) {
    echo json_encode(["active" => false, "authenticated" => false]);
    exit();
}
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();
$stmt->close();

if ($user && (int)$user["failed_attempts"] >= 3 && (int)$user["blocked"] === 0) {
    $lock = $conn->prepare("UPDATE users SET blocked = 1 WHERE username = ?");
    if ($lock) {
        $lock->bind_param("s", $username);
        $lock->execute();
        $lock->close();
    }
    $user["blocked"] = 1;
}

echo json_encode([
    "active" => $user && (int)$user["blocked"] === 0 && (int)$user["failed_attempts"] < 3,
    "authenticated" => $user && ($_SESSION["authenticated"] ?? false) === true
]);
?>
