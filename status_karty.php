<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

$username = $_SESSION["username"] ?? "";
if (!in_array($username, ["User1", "User2"], true)) {
    echo json_encode(["active" => false]);
    exit();
}

require_once "database.php";
$stmt = $conn->prepare("SELECT blocked FROM users WHERE username = ? LIMIT 1");
if (!$stmt) {
    echo json_encode(["active" => false]);
    exit();
}
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();
$stmt->close();

echo json_encode(["active" => $user && (int)$user["blocked"] === 0]);
?>
