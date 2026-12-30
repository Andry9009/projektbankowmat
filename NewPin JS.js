let pin = "";
let newPin = "";
let step = 1;
let requestPending = false;
let redirecting = false;

const submitButton = document.getElementById("submit");
const message = document.getElementById("message");
const pinDisplay = document.getElementById("pin");
const opis = document.getElementById("opis");

function clearPin() {
    pin = "";
    pinDisplay.textContent = "";
}

function showAttempts(remaining) {
    const tries = Number(remaining);
    if (tries === 1) return `Błędny obecny PIN. Została 1 próba.`;
    return `Błędny obecny PIN. Zostały ${tries} próby.`;
}

async function postPin(endpoint, value) {
    const body = new URLSearchParams();
    if (value !== undefined) body.set("pin", value);
    const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
    });
    return (await response.text()).trim();
}

async function submitPin() {
    if (requestPending || redirecting) return;
    if (pin.length !== 4) {
        message.textContent = "PIN musi mieć 4 cyfry.";
        return;
    }

    if (step === 2) {
        newPin = pin;
        clearPin();
        message.textContent = "";
        opis.textContent = "Powtórz nowy PIN:";
        step = 3;
        return;
    }

    requestPending = true;
    submitButton.disabled = true;

    try {
        if (step === 1) {
            const result = await postPin("sprawdz_stary_pin.php", pin);
            clearPin();

            if (result === "OK") {
                step = 2;
                message.textContent = "";
                opis.textContent = "Wprowadź nowy PIN:";
            } else if (result.startsWith("WRONG:")) {
                message.textContent = showAttempts(result.split(":")[1]);
            } else if (result === "BLOCKED") {
                window.location.href = "karta_zatrzymana.php";
                return;
            } else {
                message.textContent = "Błąd połączenia z bazą danych.";
            }
            return;
        }

        if (step === 3 && pin !== newPin) {
            clearPin();
            window.location.href = "Uzytkownik1.html";
            return;
        }

        const result = await postPin("zapisz_pin.php", newPin);
        if (result === "OK") {
            redirecting = true;
            opis.textContent = "PIN został zmieniony.";
            message.textContent = "";
            window.setTimeout(() => {
                window.location.href = "Strona Glowna.php";
            }, 1000);
        } else if (result === "BLOCKED") {
            window.location.href = "karta_zatrzymana.php";
        } else {
            message.textContent = "Błąd podczas zmiany PIN-u.";
        }
    } catch (error) {
        message.textContent = step === 1
            ? "Błąd połączenia z bazą danych."
            : "Błąd podczas zmiany PIN-u.";
    } finally {
        requestPending = false;
        submitButton.disabled = false;
    }
}

document.querySelectorAll("button").forEach(button => {
    if (button.dataset.number !== undefined) {
        button.addEventListener("click", () => {
            if (redirecting || requestPending || pin.length >= 4) return;
            pin += button.dataset.number;
            pinDisplay.textContent = pin;
            message.textContent = "";
        });
    }

    if (button.id === "clear") {
        button.addEventListener("click", () => {
            if (redirecting || requestPending) return;
            clearPin();
            message.textContent = "";
        });
    }

    if (button.id === "submit") {
        button.addEventListener("click", submitPin);
    }
});
