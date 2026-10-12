let pin = "";
let newPin = "";
let step = 1;

// Tyle czasu użytkownik ma na przeczytanie komunikatu przed przejściem dalej.
const REDIRECT_DELAY_MS = 7000;
let redirecting = false;

const message = document.getElementById("message");
const pinDisplay = document.getElementById("pin");
const opis = document.getElementById("opis");

function redirectLater(url) {

    redirecting = true;

    setTimeout(() => {
        window.location.href = url;
    }, REDIRECT_DELAY_MS);

}

document.querySelectorAll("button").forEach(button => {

    // =========================
    // CYFRY
    // =========================

    if (button.dataset.number !== undefined) {

        button.addEventListener("click", () => {

            if (redirecting) return;

            if (pin.length < 4) {

                pin += button.dataset.number;
                pinDisplay.textContent = pin;

            }

        });

    }


    // =========================
    // DEL
    // =========================

    if (button.id === "clear") {

        button.addEventListener("click", () => {

            if (redirecting) return;

            pin = "";

            pinDisplay.textContent = "";

            message.textContent = "";

        });

    }


    // =========================
    // ENTER
    // =========================

    if (button.id === "submit") {

        button.addEventListener("click", () => {

            if (redirecting) return;

            if (pin.length !== 4) {

                message.textContent =
                    "PIN musi mieć 4 cyfry.";

                return;
            }


            // =========================
            // KROK 1
            // OBECNY PIN
            // =========================

            if (step === 1) {

                fetch("sprawdz_stary_pin.php", {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/x-www-form-urlencoded"
                    },

                    body:
                        "pin=" + encodeURIComponent(pin)

                })

                .then(response => response.text())

                .then(result => {

                    result = result.trim();


                    // POPRAWNY PIN
                    if (result === "OK") {

                        step = 2;

                        pin = "";

                        pinDisplay.textContent = "";

                        message.textContent = "";

                        opis.textContent =
                            "Wprowadź nowy PIN:";

                    }


                    // BŁĘDNY PIN
                    else if (result.startsWith("WRONG:")) {

                        const remaining = result.split(":")[1];

                        if (remaining === "1") {
                            message.textContent =
                                "Błędny obecny PIN. Została 1 próba.";
                        } else {
                            message.textContent =
                                "Błędny obecny PIN. Zostały " +
                                remaining +
                                " próby.";
                        }

                        pin = "";

                        pinDisplay.textContent = "";

                    }

                    // KARTA ZABLOKOWANA

                    else if (result === "BLOCKED") {

                        window.location.href =
                            "karta_zatrzymana.php";

                    }

                    else {

                        message.textContent =
                            "Błąd połączenia z bazą danych.";

                    }

                })

                .catch(() => {

                    message.textContent =
                        "Błąd połączenia z bazą danych.";

                });

                return;
            }


            // =========================
            // KROK 2
            // NOWY PIN
            // =========================

            if (step === 2) {

                newPin = pin;

                pin = "";

                pinDisplay.textContent = "";

                message.textContent = "";

                opis.textContent =
                    "Powtórz nowy PIN:";

                step = 3;

                return;
            }


            // =========================
            // KROK 3
            // POWTÓRZENIE PIN-U
            // =========================

            if (step === 3) {

                if (pin !== newPin) {

                    message.textContent =
                        "PIN-y nie są takie same. Wracanie do menu...";

                    redirectLater("Uzytkownik1.html");

                    return;
                }


                // =========================
                // ZAPIS DO BAZY
                // =========================

                fetch("zapisz_pin.php", {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/x-www-form-urlencoded"
                    },

                    body:
                        "pin=" + encodeURIComponent(newPin)

                })

                .then(response => response.text())

                .then(result => {

                    if (result.trim() === "OK") {

                        opis.textContent =
                            "PIN został zmieniony.";

                        message.textContent =
                            "Przechodzenie do konta...";

                        redirectLater("Uzytkownik1.html");

                    }

                    else {

                        message.textContent =
                            "Błąd podczas zmiany PIN-u.";

                    }

                })

                .catch(() => {

                    message.textContent =
                        "Błąd podczas zmiany PIN-u.";

                });

            }

        });

    }

});
