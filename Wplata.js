let banknotes = [];

const banknotesList = document.getElementById("banknotesList");
const total = document.getElementById("total");
const depositButton = document.getElementById("deposit");
const returnButton = document.getElementById("return");
const banknotesInput = document.getElementById("banknotesInput");

function formatMoney(value) {
    return value.toFixed(2).replace(".", ",") + " " + currencySymbol;
}

function updateDisplay() {

    const counts = {};

    banknotes.forEach(value => {
        counts[value] = (counts[value] || 0) + 1;
    });

    const values = Object.keys(counts).sort(
        (a, b) => Number(a) - Number(b)
    );

    if (values.length === 0) {
        banknotesList.textContent = "Brak banknotów";
    } else {
        banknotesList.innerHTML = values.map(value => `
            <div class="banknote-row">
                <span>${value} ${currencySymbol}</span>
                <span>× ${counts[value]}</span>
            </div>
        `).join("");
    }

    const sum = banknotes.reduce(
        (result, value) => result + value,
        0
    );

    total.textContent = formatMoney(sum);
}

document.querySelectorAll(".banknotes button").forEach(button => {
    button.addEventListener("click", () => {
        const value = Number(button.dataset.value);
        banknotes.push(value);
        updateDisplay();
    });
});

returnButton.addEventListener("click", () => {
    banknotes = [];
    updateDisplay();
});

depositButton.addEventListener("click", () => {

    if (banknotes.length === 0) {
        alert("Nie włożono żadnych banknotów.");
        return;
    }

    banknotesInput.value = banknotes.join(",");
    depositButton.closest("form").submit();
});

updateDisplay();