<?php

require_once "database.php";

// Reconcile the lock flag with the authoritative three-failure counter before
// rendering card availability on the selection screen.
$conn->query("UPDATE users SET blocked = 1 WHERE failed_attempts >= 3 AND blocked = 0");

$result = $conn->query(
    "SELECT username, blocked
     FROM users
     WHERE username IN ('User1', 'User2')"
);

$users = [];

while ($row = $result->fetch_assoc()) {
    $users[$row["username"]] = $row;
}

?>

<!DOCTYPE html>
<html lang="pl">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Login in</title>

    <link rel="stylesheet"
          href="Strona Glowna style.css">
    <link rel="stylesheet" href="dostepnosc.css">

    <link rel="shortcut icon"
          href="Icon.png"
          type="image/x-icon">

</head>

<body>

<header>

    <h1>Baknkomat "3000"</h1>

</header>

<main>

    <div id="videoIntro" aria-label="Intro video"><video id="introVideo" autoplay muted playsinline></video></div>

    <p id="opis">
        Proszę wybrać kartę:
    </p>


    <!-- KARTA 1 -->

    <section>

        <?php if ($users["User1"]["blocked"] == 1): ?>

            <img
                src="Karta.png"
                alt="Karta 1 - zatrzymana"
                role="img"
                tabindex="0"
                aria-label="Karta 1 jest zablokowana."
                data-speak="Karta 1 jest zablokowana."
                class="card-blocked"
            >

        <?php else: ?>

            <a href="wybor_karty.php?user=User1">

                <img
                    src="Karta.png"
                    alt="Karta 1"
                >

            </a>

        <?php endif; ?>

    </section>


    <!-- KARTA 2 -->

    <section>

        <?php if ($users["User2"]["blocked"] == 1): ?>

            <img
                src="Karta.png"
                alt="Karta 2 - zatrzymana"
                role="img"
                tabindex="0"
                aria-label="Karta 2 jest zablokowana."
                data-speak="Karta 2 jest zablokowana."
                class="card-blocked"
            >

        <?php else: ?>

            <a href="wybor_karty.php?user=User2">

                <img
                    src="Karta.png"
                    alt="Karta 2"
                >

            </a>

        <?php endif; ?>

    </section>

</main>

<footer>

    <p>Version:</p>

    <a href="">
        55837tr333
    </a>

</footer>

    <script src="dostepnosc.js"></script>

    <script src="jezyki.js"></script>
    <script src="lektor.js"></script>
    <script>
    (() => {
        const intro = document.getElementById("videoIntro");
        const video = document.getElementById("introVideo");
        const clips = [
            "Jojo's bizarre adventure STEEL BALL RUN _ Official Trailer _ Netflix _ [fan made].mp4",
            "Rust.mp4"
        ];
        let timer = null;
        let index = 0;

        function play(clipIndex) {
            index = clipIndex;
            video.src = clips[index];
            video.play().catch(() => {});
        }

        function show() {
            intro.hidden = false;
            play(0);
        }

        function scheduleShow() {
            window.clearTimeout(timer);
            timer = window.setTimeout(show, 20000);
        }

        function hide() {
            intro.hidden = true;
            video.pause();
            scheduleShow();
        }

        video.addEventListener("ended", () => play((index + 1) % clips.length));
        intro.addEventListener("click", hide);
        ["pointerdown", "pointermove", "keydown", "touchstart", "wheel"].forEach(eventName => {
            document.addEventListener(eventName, () => {
                if (intro.hidden) scheduleShow();
            }, { passive: true });
        });
        show();
    })();
    </script>
    <style>#videoIntro{position:fixed;inset:0;z-index:9999;background:#000}#videoIntro[hidden]{display:none}#introVideo{width:100%;height:100%;object-fit:cover;cursor:pointer}</style>
</body>

</html>

