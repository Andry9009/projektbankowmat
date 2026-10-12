let pin = "";

const form = document.querySelector("form");
const message = document.getElementById("message");
const pinDisplay = document.getElementById("pin");
const pinInput = document.getElementById("pinInput");

document.querySelectorAll("button").forEach(button => {

    // CYFRY
    if (button.dataset.number !== undefined) {

        button.addEventListener("click", () => {

            if (pin.length < 4) {

                pin += button.dataset.number;

                pinDisplay.textContent = pin;
                pinInput.value = pin;
            }

        });

    }

    // DEL
    if (button.id === "clear") {

        button.addEventListener("click", () => {

            pin = "";

            pinDisplay.textContent = "";
            pinInput.value = "";
            message.textContent = "";
        });

    }

    // ENTER
    if (button.id === "submit") {

        button.addEventListener("click", (event) => {

            event.preventDefault();

            if (pin.length !== 4) {

                message.textContent = "PIN musi mieć 4 cyfry.";

                return;
            }

            pinInput.value = pin;

            form.requestSubmit();

        });

    }

});