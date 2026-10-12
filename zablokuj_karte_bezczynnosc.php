<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["ok" => false]);
    exit();
}

$username = $_SESSION["username"] ?? "";
if (!in_array($username, ["User1", "User2"], true)) {
    echo json_encode(["ok" => false, "reason" => "no_session"]);
    exit();
}

require_once "database.php";
$stmt = $conn->prepare("UPDATE users SET blocked = 1, failed_attempts = 3 WHERE username = ? AND blocked = 0");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["ok" => false]);
    exit();
}
$stmt->bind_param("s", $username);
$executed = $stmt->execute();
$affected = $stmt->affected_rows;
$stmt->close();

if ($executed) {
    // If another request already blocked the same card, treat that as success too.
    $verify = $conn->prepare("SELECT blocked FROM users WHERE username = ? LIMIT 1");
    if ($verify) {
        $verify->bind_param("s", $username);
        $verify->execute();
        $result = $verify->get_result();
        $user = $result->fetch_assoc();
        $verify->close();
        if ($user && (int)$user["blocked"] === 1) {
            $_SESSION = [];
            if (ini_get("session.use_cookies")) {
                $params = session_get_cookie_params();
                setcookie(session_name(), "", time() - 42000, $params["path"], $params["domain"], $params["secure"], $params["httponly"]);
            }
            session_destroy();
            echo json_encode(["ok" => true]);
            exit();
        }
    }
}

http_response_code(500);
echo json_encode(["ok" => false]);
?>
