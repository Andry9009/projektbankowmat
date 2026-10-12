const banknoteInfo = document.getElementById("banknoteInfo");
const banknoteSlot = document.getElementById("banknoteSlot");
const takeCash = document.getElementById("takeCash");

let currentBanknote = 0;

function showNextBanknote() {

    if (currentBanknote >= banknotes.length) {

        banknoteInfo.textContent =
            "Gotówka gotowa do odbioru.";

        takeCash.style.display = "block";
        return;
    }

    const value = banknotes[currentBanknote];

    const banknote = document.createElement("div");
    banknote.classList.add("banknote");
    banknote.textContent = value + " " + currencySymbol;

    const stack = currentBanknote % 3;
    const positionInStack = Math.floor(currentBanknote / 3);

    banknote.style.left = (stack * 110) + "px";
    banknote.style.transform =
        "translateY(-" + (positionInStack * 12) + "px)";

    banknoteSlot.appendChild(banknote);

    banknoteInfo.textContent =
        "Wydawanie banknotu " + value + " " + currencySymbol + "...";

    currentBanknote++;

    setTimeout(showNextBanknote, 500);
}

if (banknotes.length > 0) {
    takeCash.style.display = "none";
    showNextBanknote();
}
