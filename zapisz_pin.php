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

$sql = "UPDATE users
        SET pin = '$pin',
            failed_attempts = 0
        WHERE username = '$username'";

if ($conn->query($sql)) {

    echo "OK";

} else {

    echo "ERROR";

}

?>