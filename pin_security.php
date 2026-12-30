<?php

/**
 * Shared PIN attempt handling for the login and PIN change screens.
 * Every update locks the user's row so simultaneous requests cannot skip
 * the three-attempt card lock.
 */
function bankomat_is_valid_username($username): bool
{
    return is_string($username) && in_array($username, ["User1", "User2"], true);
}

function bankomat_apply_pin_failure(mysqli $conn, string $username): array
{
    $conn->begin_transaction();

    try {
        $stmt = $conn->prepare(
            "SELECT failed_attempts, blocked
             FROM users
             WHERE username = ?
             LIMIT 1
             FOR UPDATE"
        );
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $user = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$user) {
            $conn->commit();
            return ["status" => "NO_USER"];
        }

        if ((int)$user["blocked"] === 1 || (int)$user["failed_attempts"] >= 3) {
            $lock = $conn->prepare("UPDATE users SET blocked = 1 WHERE username = ?");
            $lock->bind_param("s", $username);
            $lock->execute();
            $lock->close();
            $conn->commit();
            return ["status" => "BLOCKED"];
        }

        $attempts = min(3, max(0, (int)$user["failed_attempts"]) + 1);
        $blocked = $attempts >= 3 ? 1 : 0;
        $stmt = $conn->prepare(
            "UPDATE users
             SET failed_attempts = ?, blocked = ?
             WHERE username = ?"
        );
        $stmt->bind_param("iis", $attempts, $blocked, $username);
        $stmt->execute();
        $stmt->close();
        $conn->commit();

        return [
            "status" => $blocked ? "BLOCKED" : "WRONG",
            "remaining" => max(0, 3 - $attempts)
        ];
    } catch (Throwable $error) {
        $conn->rollback();
        throw $error;
    }
}

function bankomat_clear_pin_failures_if_unblocked(mysqli $conn, string $username): void
{
    $stmt = $conn->prepare("UPDATE users SET failed_attempts = 0 WHERE username = ? AND blocked = 0");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $stmt->close();
}

function bankomat_check_pin(mysqli $conn, string $username, string $pin, bool $resetOnSuccess = false): array
{
    $conn->begin_transaction();

    try {
        $stmt = $conn->prepare(
            "SELECT pin, failed_attempts, blocked
             FROM users
             WHERE username = ?
             LIMIT 1
             FOR UPDATE"
        );
        $stmt->bind_param("s", $username);
        $stmt->execute();
        $user = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$user) {
            $conn->commit();
            return ["status" => "NO_USER"];
        }

        if ((int)$user["blocked"] === 1 || (int)$user["failed_attempts"] >= 3) {
            $lock = $conn->prepare("UPDATE users SET blocked = 1 WHERE username = ?");
            $lock->bind_param("s", $username);
            $lock->execute();
            $lock->close();
            $conn->commit();
            return ["status" => "BLOCKED"];
        }

        $storedPin = rtrim((string)$user["pin"]);
        $validFormat = preg_match('/\A[0-9]{4}\z/', $pin) === 1;

        if ($validFormat && hash_equals($storedPin, $pin)) {
            if ($resetOnSuccess && (int)$user["failed_attempts"] !== 0) {
                $stmt = $conn->prepare(
                    "UPDATE users SET failed_attempts = 0 WHERE username = ?"
                );
                $stmt->bind_param("s", $username);
                $stmt->execute();
                $stmt->close();
            }
            $conn->commit();
            return ["status" => "OK"];
        }

        $attempts = min(3, max(0, (int)$user["failed_attempts"]) + 1);
        $blocked = $attempts >= 3 ? 1 : 0;
        $stmt = $conn->prepare(
            "UPDATE users
             SET failed_attempts = ?, blocked = ?
             WHERE username = ?"
        );
        $stmt->bind_param("iis", $attempts, $blocked, $username);
        $stmt->execute();
        $stmt->close();
        $conn->commit();

        return [
            "status" => $blocked ? "BLOCKED" : "WRONG",
            "remaining" => max(0, 3 - $attempts)
        ];
    } catch (Throwable $error) {
        $conn->rollback();
        throw $error;
    }
}

?>
