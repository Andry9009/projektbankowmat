<?php
$user = $_GET["user"] ?? "";
header("Location: wybor_karty.php?user=" . rawurlencode($user), true, 303);
exit();
?>
