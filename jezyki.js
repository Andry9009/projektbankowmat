/* Wspólne tłumaczenie tekstów Bankomatu 3000.
   Język jest ustawiany na ekranie wyboru karty i przechowywany w ciasteczku.
   Dzięki temu działa również na stronach HTML i przy dynamicznych komunikatach JS. */
(() => {
    const match = document.cookie.match(/(?:^|;\s*)bankomat_lang=([^;]+)/);
    let language = match ? decodeURIComponent(match[1]) : "pl";
    if (!["pl", "en", "ru", "fr"].includes(language)) language = "pl";
    window.ATM_LANGUAGE = language;
    document.documentElement.lang = language;

    const index = { en: 0, ru: 1, fr: 2 }[language];
    const phrases = {"Baknkomat \"3000\"":["ATM \"3000\"","Банкомат \"3000\"","DAB \"3000\""],"Bankomat \"3000\"":["ATM \"3000\"","Банкомат \"3000\"","DAB \"3000\""],"Login in":["Select card","Выбор карты","Choix de la carte"],"Proszę wybrać kartę:":["Please select a card:","Пожалуйста, выберите карту:","Veuillez choisir une carte :"],"KARTA 1":["CARD 1","КАРТА 1","CARTE 1"],"KARTA 2":["CARD 2","КАРТА 2","CARTE 2"],"Karta 1":["Card 1","Карта 1","Carte 1"],"Karta 2":["Card 2","Карта 2","Carte 2"],"Karta 1 - zatrzymana":["Card 1 — retained","Карта 1 заблокирована","Carte 1 retenue"],"Karta 2 - zatrzymana":["Card 2 — retained","Карта 2 заблокирована","Carte 2 retenue"],"Wybierz język:":["Choose a language:","Выберите язык:","Choisissez la langue :"],"Wybierz język":["Choose a language","Выберите язык","Choisir la langue"],"Anuluj":["Cancel","Отмена","Annuler"],"ANULUJ":["CANCEL","ОТМЕНА","ANNULER"],"Powrót do menu":["Back to menu","Вернуться в меню","Retour au menu"],"Powrót":["Back","Назад","Retour"],"Wyjdź":["Exit","Выход","Quitter"],"Version:":["Version:","Версия:","Version :"],"Menu użytkownika":["User menu","Меню пользователя","Menu utilisateur"],"Wybierz operację":["Select an operation","Выберите операцию","Choisissez une opération"],"Proszę wybrać jedną z dostępnych operacji za pomocą przycisków.":["Please choose an operation using the buttons.","Выберите операцию с помощью кнопок.","Veuillez choisir une opération à l’aide des boutons."],"LEWE PRZYCISKI":["LEFT BUTTONS","ЛЕВЫЕ КНОПКИ","BOUTONS GAUCHE"],"PRAWE PRZYCISKI":["RIGHT BUTTONS","ПРАВЫЕ КНОПКИ","BOUTONS DROITE"],"ŚRODKOWY EKRAN":["CENTER DISPLAY","ЦЕНТРАЛЬНЫЙ ЭКРАН","ÉCRAN CENTRAL"],"WPŁATA":["DEPOSIT","ПОПОЛНЕНИЕ","DÉPÔT"],"WYPŁATA":["WITHDRAWAL","СНЯТИЕ","RETRAIT"],"SALDO":["BALANCE","БАЛАНС","SOLDE"],"ZMIEŃ PIN":["CHANGE PIN","ИЗМЕНИТЬ PIN","CHANGER LE PIN"],"HISTORIA":["HISTORY","ИСТОРИЯ","HISTORIQUE"],"KONIEC":["FINISH","ВЫХОД","TERMINER"],"PIN":["PIN","PIN","PIN"],"Pin:":["PIN:","PIN:","PIN :"],"Wprowadź pin:":["Enter your PIN:","Введите PIN:","Saisissez votre PIN :"],"Wprowadź obecny PIN:":["Enter your current PIN:","Введите текущий PIN:","Saisissez votre PIN actuel :"],"Wprowadź nowy PIN:":["Enter a new PIN:","Введите новый PIN:","Saisissez un nouveau PIN :"],"Powtórz nowy PIN:":["Repeat the new PIN:","Повторите новый PIN:","Répétez le nouveau PIN :"],"Enter":["Enter","Ввод","Valider"],"Del":["Clear","Стереть","Effacer"],"PIN musi mieć 4 cyfry.":["The PIN must contain 4 digits.","PIN должен состоять из 4 цифр.","Le code PIN doit contenir 4 chiffres."],"Błędny obecny PIN.":["Incorrect current PIN.","Неверный текущий PIN.","PIN actuel incorrect."],"Błędny PIN.":["Incorrect PIN.","Неверный PIN.","Code PIN incorrect."],"Karta została zablokowana.":["The card has been blocked.","Карта заблокирована.","La carte a été bloquée."],"Dla odblokowania karty zadzwoń na 123-456-789.":["To unblock the card, call 123-456-789.","Для разблокировки карты позвоните по номеру 123-456-789.","Pour débloquer la carte, appelez le 123-456-789."],"Nie znaleziono użytkownika.":["User not found.","Пользователь не найден.","Utilisateur introuvable."],"Błąd połączenia z bazą danych.":["Database connection error.","Ошибка подключения к базе данных.","Erreur de connexion à la base de données."],"Błąd podczas zmiany PIN-u.":["An error occurred while changing the PIN.","Ошибка при смене PIN.","Erreur lors du changement du code PIN."],"PIN-y nie są takie same. Wracanie do menu...":["The PINs do not match. Returning to the menu...","PIN-коды не совпадают. Возврат в меню...","Les codes PIN ne correspondent pas. Retour au menu…"],"PIN został zmieniony.":["The PIN has been changed.","PIN изменён.","Le code PIN a été modifié."],"Przechodzenie do konta...":["Returning to the account...","Возврат к счёту...","Retour au compte…"],"Karta zatrzymana":["Card retained","Карта задержана","Carte retenue"],"Karta została zatrzymana.":["The card has been retained.","Карта задержана.","La carte a été retenue."],"Karta została zablokowana po przekroczeniu liczby dozwolonych prób.":["The card was blocked after too many attempts.","Карта заблокирована после превышения допустимого числа попыток.","La carte a été bloquée après trop de tentatives."],"Odbierz kartę!":["Take your card!","Заберите карту!","Récupérez votre carte !"],"Nie wykryto aktywności. Odbierz kartę w ciągu 10 sekund.":["No activity detected. Take your card within 10 seconds.","Активность не обнаружена. Заберите карту в течение 10 секунд.","Aucune activité détectée. Récupérez votre carte dans les 10 secondes."],"Karta została zabrana ze względów bezpieczeństwa.":["The card was retained for security reasons.","Карта изъята в целях безопасности.","La carte a été retenue pour des raisons de sécurité."],"Karta została zablokowana z powodu braku aktywności.":["The card was blocked due to inactivity.","Карта заблокирована из-за отсутствия активности.","La carte a été bloquée en raison de l’inactivité."],"Skontaktuj się z bankiem w celu jej odblokowania.":["Contact the bank to unblock it.","Свяжитесь с банком, чтобы разблокировать её.","Contactez la banque pour la débloquer."],"Za 10 sekund nastąpi powrót do ekranu głównego.":["You will return to the home screen in 10 seconds.","Через 10 секунд вы вернётесь на главный экран.","Retour à l’écran d’accueil dans 10 secondes."],"Stan konta":["Account balance","Баланс счёта","Solde du compte"],"W jakiej walucie chcesz zobaczyć saldo?":["Which currency would you like to view your balance in?","В какой валюте показать баланс?","Dans quelle devise souhaitez-vous afficher le solde ?"],"Wybrana waluta:":["Selected currency:","Выбранная валюта:","Devise sélectionnée :"],"Aktualne saldo Twojego konta":["Your current account balance","Текущий баланс вашего счёта","Solde actuel de votre compte"],"Wpłata - Baknkomat 3000":["Deposit - ATM 3000","Пополнение — Банкомат 3000","Dépôt - DAB 3000"],"Wpłata pieniędzy":["Cash deposit","Внесение наличных","Dépôt d’espèces"],"Wybierz walutę wpłaty:":["Choose the deposit currency:","Выберите валюту пополнения:","Choisissez la devise du dépôt :"],"Wybierz walutę wypłaty:":["Choose the withdrawal currency:","Выберите валюту снятия:","Choisissez la devise du retrait :"],"Wybierz walutę:":["Choose a currency:","Выберите валюту:","Choisissez une devise :"],"Wybierz nominał banknotu:":["Choose a banknote denomination:","Выберите номинал банкноты:","Choisissez une valeur de billet :"],"WPŁACASZ:":["DEPOSITING:","ВНОСИТЕ:","VOUS DÉPOSEZ :"],"Włożone banknoty:":["Inserted banknotes:","Внесённые банкноты:","Billets déposés :"],"Brak banknotów":["No banknotes","Нет банкнот","Aucun billet"],"ZWRÓĆ BANKNOTY":["RETURN BANKNOTES","ВЕРНУТЬ БАНКНОТЫ","RENDRE LES BILLETS"],"Złoty":["Złoty","Злотый","Zloty"],"Euro":["Euro","Евро","Euro"],"Dolar":["Dollar","Доллар","Dollar"],"Hrywna":["Hryvnia","Гривна","Hryvnia"],"Nie włożono żadnych banknotów.":["No banknotes were inserted.","Банкноты не внесены.","Aucun billet n’a été inséré."],"Włożono nieprawidłowy banknot.":["An invalid banknote was inserted.","Внесена недопустимая банкнота.","Un billet non valide a été inséré."],"Najpierw wybierz walutę.":["Choose a currency first.","Сначала выберите валюту.","Choisissez d’abord une devise."],"Nie udało się wykonać wpłaty.":["The deposit could not be completed.","Не удалось выполнить пополнение.","Le dépôt n’a pas pu être effectué."],"Wypłata - Baknkomat 3000":["Withdrawal - ATM 3000","Снятие — Банкомат 3000","Retrait - DAB 3000"],"Wypłata pieniędzy":["Cash withdrawal","Снятие наличных","Retrait d’espèces"],"Wydawanie gotówki":["Dispensing cash","Выдача наличных","Distribution des espèces"],"Przygotowanie gotówki...":["Preparing cash...","Подготовка наличных...","Préparation des espèces…"],"Bankomat":["ATM","Банкомат","DAB"],"ODBIERZ":["COLLECT","ЗАБРАТЬ","RÉCUPÉRER"],"PODSTAWOWE KWOTY":["PRESET AMOUNTS","СТАНДАРТНЫЕ СУММЫ","MONTANTS PRÉDÉFINIS"],"DODATKOWE KWOTY":["OTHER AMOUNTS","ДРУГИЕ СУММЫ","AUTRES MONTANTS"],"INNE":["OTHER","ДРУГОЕ","AUTRE"],"WYMIEŃ":["EXCHANGE","ОБМЕН","ÉCHANGER"],"Maksymalnie 30 banknotów na jedną wypłatę.":["Maximum 30 banknotes per withdrawal.","Не более 30 банкнот за одну операцию.","30 billets maximum par retrait."],"Wypłata wygasła. Wybierz kwotę ponownie.":["The withdrawal expired. Choose the amount again.","Срок операции истёк. Выберите сумму ещё раз.","Le retrait a expiré. Choisissez à nouveau le montant."],"Nieprawidłowe dane wypłaty.":["Invalid withdrawal data.","Неверные данные для снятия.","Données de retrait non valides."],"Nieprawidłowa kwota.":["Invalid amount.","Неверная сумма.","Montant non valide."],"Brak wystarczających środków na koncie.":["Insufficient account funds.","Недостаточно средств на счёте.","Solde insuffisant."],"Brak wymaganych banknotów w bankomacie.":["Required banknotes are no longer available in the ATM.","В банкомате больше нет необходимых банкнот.","Les billets nécessaires ne sont plus disponibles dans le DAB."],"Nie udało się zmniejszyć salda.":["The balance could not be reduced.","Не удалось уменьшить баланс.","Impossible de débiter le solde."],"Nie udało się przygotować wypłaty.":["The withdrawal could not be prepared.","Не удалось подготовить выдачу.","Impossible de préparer le retrait."],"Wymiana banknotów":["Banknote exchange","Обмен банкнот","Échange de billets"],"Brak banknotów w wybranej walucie.":["No banknotes in the selected currency.","В выбранной валюте нет банкнот.","Aucun billet dans la devise sélectionnée."],"Nieprawidłowa waluta.":["Invalid currency.","Неверная валюта.","Devise non valide."],"Wybierz poprawne nominały.":["Choose valid denominations.","Выберите допустимые номиналы.","Choisissez des valeurs de billets valides."],"Wybierz dwa różne nominały.":["Choose two different denominations.","Выберите два разных номинала.","Choisissez deux valeurs différentes."],"Liczba banknotów musi być większa od 0.":["The number of banknotes must be greater than 0.","Количество банкнот должно быть больше 0.","Le nombre de billets doit être supérieur à 0."],"Wybrany banknot nie znajduje się w bankomacie.":["The selected banknote is not in the ATM.","Выбранной банкноты нет в банкомате.","Le billet sélectionné n’est pas dans le DAB."],"Bankomat nie ma tylu wybranych banknotów.":["The ATM does not have that many banknotes.","В банкомате нет такого количества банкнот.","Le DAB ne possède pas autant de billets."],"Wybrany nominał nie jest dostępny w bankomacie.":["The selected denomination is not available in the ATM.","Выбранный номинал недоступен в банкомате.","Cette valeur de billet n’est pas disponible dans le DAB."],"Nie udało się pobrać banknotów.":["The banknotes could not be dispensed.","Не удалось выдать банкноты.","Impossible de distribuer les billets."],"Nie udało się przygotować nowych banknotów.":["The replacement banknotes could not be prepared.","Не удалось подготовить банкноты для обмена.","Impossible de préparer les billets de remplacement."],"Banknot, który oddajesz:":["Banknote you are returning:","Банкнота, которую вы отдаёте:","Billet que vous rendez :"],"Wybierz banknot":["Choose a banknote","Выберите банкноту","Choisissez un billet"],"Banknot, który chcesz otrzymać:":["Banknote you want to receive:","Банкнота, которую хотите получить:","Billet que vous souhaitez recevoir :"],"Liczba oddawanych banknotów:":["Number of banknotes to exchange:","Количество сдаваемых банкнот:","Nombre de billets à échanger :"],"WYMIEŃ BANKNOTY":["EXCHANGE BANKNOTES","ОБМЕНЯТЬ БАНКНОТЫ","ÉCHANGER LES BILLETS"],"Wymiana zakończona:":["Exchange completed:","Обмен завершён:","Échange terminé :"],"Tego banknotu nie można dokładnie wymienić na wybrany nominał.":["This banknote cannot be exchanged exactly for the selected denomination.","Эту банкноту нельзя точно обменять на выбранный номинал.","Ce billet ne peut pas être échangé exactement contre la valeur choisie."],"Bankomat nie ma wystarczającej liczby":["The ATM does not have enough","В банкомате недостаточно","Le DAB ne dispose pas d’assez de"],"Historia transakcji":["Transaction history","История операций","Historique des transactions"],"Brak wykonanych transakcji.":["No transactions have been made.","Операций пока нет.","Aucune transaction effectuée."],"Wartość operacji:":["Transaction value:","Сумма операции:","Valeur de la transaction :"],"Czy chcesz otrzymać potwierdzenie transakcji?":["Would you like a transaction receipt?","Хотите получить подтверждение операции?","Souhaitez-vous un reçu de transaction ?"],"Transakcja została wykonana pomyślnie.":["The transaction was completed successfully.","Операция выполнена успешно.","La transaction a été effectuée avec succès."],"Potwierdzenie transakcji":["Transaction receipt","Подтверждение операции","Reçu de transaction"],"Operacja:":["Operation:","Операция:","Opération :"],"Waluta:":["Currency:","Валюта:","Devise :"],"Kwota:":["Amount:","Сумма:","Montant :"],"Wartość w PLN:":["Value in PLN:","Стоимость в PLN:","Valeur en PLN :"],"Data:":["Date:","Дата:","Date :"],"TAK":["YES","ДА","OUI"],"NIE":["NO","НЕТ","NON"],"DRUKUJ":["PRINT","ПЕЧАТЬ","IMPRIMER"],"ZAKOŃCZ":["FINISH","ЗАВЕРШИТЬ","TERMINER"],"Dziękujemy za skorzystanie z Baknomatu.":["Thank you for using the ATM.","Спасибо, что воспользовались банкоматом.","Merci d’avoir utilisé le DAB."],"Ustawienia dostępności":["Accessibility settings","Настройки доступности","Paramètres d’accessibilité"],"Ustawienia dostępności - Bankomat 3000":["Accessibility settings - ATM 3000","Настройки доступности — Банкомат 3000","Paramètres d’accessibilité - DAB 3000"],"Dostosuj ekran do swoich potrzeb. Zmiany zapisują się w tej przeglądarce.":["Adjust the screen to your needs. Changes are saved in this browser.","Настройте экран под себя. Изменения сохраняются в этом браузере.","Adaptez l’écran à vos besoins. Les changements sont enregistrés dans ce navigateur."],"Jasność ekranu:":["Screen brightness:","Яркость экрана:","Luminosité de l’écran :"],"Wielkość tekstu i interfejsu:":["Text and interface size:","Размер текста и интерфейса:","Taille du texte et de l’interface :"],"Tryb kolorów":["Color mode","Цветовой режим","Mode de couleur"],"Ciemny":["Dark","Тёмный","Sombre"],"Jasny":["Light","Светлый","Clair"],"Inwersja kolorów":["Invert colors","Инверсия цветов","Inversion des couleurs"],"Inwersja odwraca kolory ekranu i może poprawić czytelność u osób słabowidzących.":["Color inversion reverses screen colors and may improve readability for people with low vision.","Инверсия меняет цвета экрана на противоположные и может улучшить читаемость для людей с ослабленным зрением.","L’inversion des couleurs inverse les couleurs de l’écran et peut améliorer la lisibilité des personnes malvoyantes."],"Powiększenie zmienia rozmiar całego interfejsu, dlatego elementy nie rozjeżdżają się względem siebie.":["Scaling changes the entire interface, keeping elements aligned.","Масштабирование меняет размер всего интерфейса, сохраняя взаимное расположение элементов.","Le zoom agrandit toute l’interface afin que les éléments restent alignés."],"Wybierz tryb kolorów":["Choose a color mode","Выберите цветовой режим","Choisissez un mode de couleur"],"Przywróć ustawienia domyślne":["Restore default settings","Восстановить настройки по умолчанию","Rétablir les paramètres par défaut"],"Ustawienia domyślne.":["Default settings.","Настройки по умолчанию.","Paramètres par défaut."],"70% — ciemniej":["70% — darker","70% — темнее","70 % — plus sombre"],"130% — jaśniej":["130% — brighter","130% — ярче","130 % — plus lumineux"],"130% — maksimum":["130% — maximum","130% — максимум","130 % — maximum"],"Saldo - Baknkomat 3000":["Balance - ATM 3000","Баланс — Банкомат 3000","Solde - DAB 3000"],"Zmiana PIN-u":["Change PIN","Смена PIN","Changer le PIN"],"Saldo":["Balance","Баланс","Solde"],"Wpłata":["Deposit","Пополнение","Dépôt"],"Wypłata":["Withdrawal","Снятие","Retrait"],"Zmień pin":["Change PIN","Изменить PIN","Changer le PIN"],"Zmień PIN":["Change PIN","Изменить PIN","Changer le PIN"],"Kończę na dziś":["Finish for today","Завершить на сегодня","Terminer pour aujourd’hui"],"INNA":["OTHER AMOUNT","ДРУГАЯ СУММА","AUTRE MONTANT"],"WYPŁAĆ":["WITHDRAW","СНЯТЬ","RETIRER"],"Wpisz kwotę:":["Enter an amount:","Введите сумму:","Saisissez un montant :"],"np. 1250":["e.g. 1250","например, 1250","ex. 1250"],"Nieprawidłowy nominał.":["Invalid denomination.","Недопустимый номинал.","Valeur de billet non valide."],"Tej kwoty nie można wypłacić dostępnymi banknotami.":["This amount cannot be dispensed with the available banknotes.","Эту сумму нельзя выдать имеющимися банкнотами.","Ce montant ne peut pas être distribué avec les billets disponibles."],"Nie udało się wykonać wypłaty.":["The withdrawal could not be completed.","Не удалось выполнить снятие.","Le retrait n’a pas pu être effectué."],"Wybierz kwotę wypłaty:":["Choose a withdrawal amount:","Выберите сумму снятия:","Choisissez un montant à retirer :"],"Wybrana waluta":["Selected currency","Выбранная валюта","Devise sélectionnée"],"Nie znaleziono wybranej waluty.":["The selected currency was not found.","Выбранная валюта не найдена.","La devise sélectionnée est introuvable."],"Nazwa użytkownika":["Username","Имя пользователя","Nom d’utilisateur"],"Gotówka gotowa do odbioru.":["Cash is ready for collection.","Наличные готовы к выдаче.","Les espèces sont prêtes à être récupérées."],"Nie znaleziono waluty.":["Currency not found.","Валюта не найдена.","Devise introuvable."],"— waluta:":["— currency:","— валюта:","— devise :"] ,"Tryb o wysokim kontraście (czarno-żółty)":["High-contrast mode (black and yellow)","Режим высокой контрастности (чёрно-жёлтый)","Mode à contraste élevé (noir et jaune)"],"Pomoc głosowa":["Voice assistance","Голосовая помощь","Assistance vocale"],"Włącz lektora (Aa)":["Enable voice guide (Aa)","Включить голосового помощника (Aa)","Activer le guide vocal (Aa)"],"Wyłącz lektora (Aa)":["Disable voice guide (Aa)","Выключить голосового помощника (Aa)","Désactiver le guide vocal (Aa)"],"Włącz asystę głosową":["Enable voice assistance","Включить голосовую помощь","Activer l’assistance vocale"],"Wyłącz asystę głosową":["Disable voice assistance","Выключить голосовую помощь","Désactiver l’assistance vocale"],"Włączono tryb o wysokim kontraście — czarne tło i żółty tekst oraz obramowania.":["High-contrast mode enabled — black background with yellow text and borders.","Включён режим высокой контрастности — чёрный фон, жёлтый текст и границы.","Mode à contraste élevé activé — fond noir, texte et bordures jaunes."],"Włączono tryb ciemny.":["Dark mode enabled.","Включён тёмный режим.","Mode sombre activé."],"Włączono tryb jasny.":["Light mode enabled.","Включён светлый режим.","Mode clair activé."],"Włączono inwersję kolorów.":["Colour inversion enabled.","Включена инверсия цветов.","Inversion des couleurs activée."],"Asysta głosowa włączona.":["Voice assistance enabled.","Голосовая помощь включена.","Assistance vocale activée."],"Asysta głosowa wyłączona.":["Voice assistance disabled.","Голосовая помощь выключена.","Assistance vocale désactivée."],"Karta 1 jest zablokowana.":["Card 1 is blocked.","Карта 1 заблокирована.","La carte 1 est bloquée."],"Karta 2 jest zablokowana.":["Card 2 is blocked.","Карта 2 заблокирована.","La carte 2 est bloquée."],"Przywrócono ustawienia domyślne.":["Default settings restored.","Настройки по умолчанию восстановлены.","Les paramètres par défaut ont été rétablis."],"Jasność została zmieniona.":["Brightness changed.","Яркость изменена.","La luminosité a été modifiée."],"Rozmiar interfejsu został zmieniony.":["Interface size changed.","Размер интерфейса изменён.","La taille de l’interface a été modifiée."],"Ustawienia zostały zapisane.":["Settings saved.","Настройки сохранены.","Les paramètres ont été enregistrés."],"Włącz przycisk Aa, aby odczytywać opisy elementów, komunikaty i kolejne kroki. Co 10 sekund lektor powtarza podpowiedź dla bieżącego ekranu.":["Turn on the Aa button to have element descriptions, messages and next steps read aloud. Every 10 seconds the voice guide repeats the hint for the current screen.","Включите кнопку Aa, чтобы озвучивать описания элементов, сообщения и следующие шаги. Каждые 10 секунд голосовой помощник повторяет подсказку для текущего экрана.","Activez le bouton Aa pour faire lire à voix haute les descriptions des éléments, les messages et les étapes suivantes. Toutes les 10 secondes, le guide vocal répète l’indication de l’écran actuel."],"Tej kwoty nie można dokładnie wymienić na wybrany nominał.":["This amount cannot be exchanged exactly for the selected denomination.","Эту сумму нельзя точно обменять на выбранный номинал.","Ce montant ne peut pas être échangé exactement contre la valeur choisie."]};
    const dictionary = {};
    if (index !== undefined) {
        for (const [polish, translations] of Object.entries(phrases)) {
            dictionary[polish] = translations[index];
        }
    }

    function translateDynamic(text) {
        let m;
        if (text === "WYMIANA") {
            return { en: "EXCHANGE", ru: "ОБМЕН", fr: "ÉCHANGE" }[language] || text;
        }
        if (text === "KASUJ") {
            if (language === "en") return "CLEAR";
            if (language === "ru") return "СТЕРЕТЬ";
            if (language === "fr") return "EFFACER";
        }
        if (text === "ZATWIERDŹ") {
            if (language === "en") return "CONFIRM";
            if (language === "ru") return "ПОДТВЕРДИТЬ";
            if (language === "fr") return "VALIDER";
        }
        if (text === "Włącz przycisk Aa, aby odczytywać opisy elementów, komunikaty i kolejne kroki.") {
            if (language === "en") return "Turn on the Aa button to have element descriptions, messages and next steps read aloud.";
            if (language === "ru") return "Включите кнопку Aa, чтобы озвучивать описания элементов, сообщения и следующие шаги.";
            if (language === "fr") return "Activez le bouton Aa pour faire lire à voix haute les descriptions des éléments, les messages et les étapes suivantes.";
        }
        if (text === "PIN-y nie są takie same.") {
            if (language === "en") return "The PINs do not match.";
            if (language === "ru") return "PIN-коды не совпадают.";
            if (language === "fr") return "Les codes PIN ne correspondent pas.";
        }
        if (text === "Nie można wymienić więcej niż 10000 banknotów naraz.") {
            if (language === "en") return "You cannot exchange more than 10,000 banknotes at once.";
            if (language === "ru") return "За одну операцию можно обменять не более 10 000 банкнот.";
            if (language === "fr") return "Vous ne pouvez pas échanger plus de 10 000 billets à la fois.";
        }
        if (text === "Można otrzymać maksymalnie 30 banknotów podczas wymiany.") {
            if (language === "en") return "You can receive at most 30 banknotes in one exchange.";
            if (language === "ru") return "За один обмен можно получить не более 30 банкнот.";
            if (language === "fr") return "Vous pouvez recevoir au maximum 30 billets lors d’un échange.";
        }
        if ((m = text.match(/^Błędny PIN\. Została (\d+) próba\.?$/))) {
            const n = m[1];
            if (language === "en") return `Incorrect PIN. ${n} attempt${n === "1" ? "" : "s"} remaining.`;
            if (language === "ru") return `Неверный PIN. Осталось попыток: ${n}.`;
            if (language === "fr") return `Code PIN incorrect. Il reste ${n} tentative${n === "1" ? "" : "s"}.`;
        }
        if ((m = text.match(/^Błędny PIN\. Zostały (\d+) próby\.?$/)) ||
            (m = text.match(/^Błędny PIN\. Zostało (\d+) próby\.?$/))) {
            const n = m[1];
            if (language === "en") return `Incorrect PIN. ${n} attempts remaining.`;
            if (language === "ru") return `Неверный PIN. Осталось попыток: ${n}.`;
            if (language === "fr") return `Code PIN incorrect. Il reste ${n} tentatives.`;
        }
        if ((m = text.match(/^Błędny obecny PIN\. Została (\d+) próba\.?$/))) {
            const n = m[1];
            if (language === "en") return `Incorrect current PIN. ${n} attempt${n === "1" ? "" : "s"} remaining.`;
            if (language === "ru") return `Неверный текущий PIN. Осталось попыток: ${n}.`;
            if (language === "fr") return `PIN actuel incorrect. Il reste ${n} tentative${n === "1" ? "" : "s"}.`;
        }
        if ((m = text.match(/^Błędny obecny PIN\. Zostały (\d+) próby\.?$/))) {
            const n = m[1];
            if (language === "en") return `Incorrect current PIN. ${n} attempts remaining.`;
            if (language === "ru") return `Неверный текущий PIN. Осталось попыток: ${n}.`;
            if (language === "fr") return `PIN actuel incorrect. Il reste ${n} tentatives.`;
        }
        if ((m = text.match(/^Wydawanie banknotu (.+)\.\.\.$/))) {
            if (language === "en") return `Dispensing banknote ${m[1]}...`;
            if (language === "ru") return `Выдача банкноты ${m[1]}...`;
            if (language === "fr") return `Distribution du billet ${m[1]}…`;
        }
        if ((m = text.match(/^Tej kwoty nie można wypłacić dostępnymi banknotami w walucie (.+)\.$/))) {
            if (language === "en") return `This amount cannot be dispensed with the available banknotes in ${m[1]}.`;
            if (language === "ru") return `Эту сумму нельзя выдать имеющимися банкнотами в валюте ${m[1]}.`;
            if (language === "fr") return `Ce montant ne peut pas être distribué avec les billets disponibles en ${m[1]}.`;
        }
        if ((m = text.match(/^Tej kwoty nie można wypłacić w jednej operacji\. Maksymalnie można wydać (\d+) banknotów\.$/))) {
            if (language === "en") return `This amount cannot be withdrawn in one operation. A maximum of ${m[1]} banknotes can be dispensed.`;
            if (language === "ru") return `Эту сумму нельзя выдать за одну операцию. Максимум банкнот: ${m[1]}.`;
            if (language === "fr") return `Ce montant ne peut pas être retiré en une seule opération. Maximum : ${m[1]} billets.`;
        }
        if ((m = text.match(/^Bankomat nie ma wystarczającej liczby banknotów po (\d+)\.$/))) {
            if (language === "en") return `The ATM does not have enough ${m[1]} banknotes.`;
            if (language === "ru") return `В банкомате недостаточно банкнот номиналом ${m[1]}.`;
            if (language === "fr") return `Le DAB ne dispose pas d’assez de billets de ${m[1]}.`;
        }
        if ((m = text.match(/^(\d+) × (\d+) (zł|€|\$|₴) → (\d+) × (\d+) (zł|€|\$|₴)$/))) {
            if (language === "en") return `${m[1]} × ${m[2]} ${m[3]} → ${m[4]} × ${m[5]} ${m[6]}`;
            if (language === "ru") return `${m[1]} × ${m[2]} ${m[3]} → ${m[4]} × ${m[5]} ${m[6]}`;
            if (language === "fr") return `${m[1]} × ${m[2]} ${m[3]} → ${m[4]} × ${m[5]} ${m[6]}`;
        }
        if (dictionary[text]) return dictionary[text];

        // „Etykieta: wartość” w jednym węźle tekstowym (np. „Wartość operacji: 120,00 zł”,
        // „Waluta: PLN”, „Data: 01.01.2026”) – tłumaczymy samą etykietę, wartość zostaje.
        const colon = text.indexOf(":");
        if (colon > 0 && colon < text.length - 1) {
            const label = dictionary[text.slice(0, colon + 1)];
            if (label) return label + text.slice(colon + 1);
        }
        return text;
    }

    // Udostępniamy tłumacza innym skryptom (np. komunikaty statusu w ustawieniach dostępności).
    window.ATM_TRANSLATE = text => {
        const normalized = String(text).trim().replace(/\s+/g, " ");
        return language === "pl" ? String(text) : translateDynamic(normalized);
    };

    const nativeAlert = window.alert.bind(window);
    window.alert = message => nativeAlert(typeof message === "string" ? translateDynamic(message.trim()) : message);
    const nativeConfirm = window.confirm.bind(window);
    window.confirm = message => nativeConfirm(typeof message === "string" ? translateDynamic(message.trim()) : message);

    function translateTextNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest("script,style,noscript,textarea,pre,code")) return;
        const original = node.nodeValue;
        const trimmed = original.trim();
        if (!trimmed || language === "pl") return;
        const normalized = trimmed.replace(/\s+/g, " ");
        const translated = translateDynamic(normalized);
        if (translated !== normalized) {
            node.nodeValue = original.replace(trimmed, translated);
        }
    }

    function translateAttributes(root) {
        if (language === "pl" || !root || root.nodeType !== 1) return;
        const attributes = ["title", "placeholder", "aria-label", "alt", "data-speak"];
        const elements = [root, ...root.querySelectorAll("[title],[placeholder],[aria-label],[alt],[data-speak]")];
        for (const element of elements) {
            for (const attribute of attributes) {
                if (!element.hasAttribute || !element.hasAttribute(attribute)) continue;
                const original = element.getAttribute(attribute);
                const normalized = original.trim().replace(/\s+/g, " ");
                if (normalized && dictionary[normalized]) element.setAttribute(attribute, dictionary[normalized]);
            }
        }
    }

    function translateTree(root) {
        if (language === "pl" || !root) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) translateTextNode(node);
        if (root.nodeType === 1) translateAttributes(root);
    }

    function start() {
        if (language !== "pl") document.title = translateDynamic(document.title.trim());
        translateTree(document.body);
        const observer = new MutationObserver(records => {
            for (const record of records) {
                if (record.type === "characterData") translateTextNode(record.target);
                for (const node of record.addedNodes || []) {
                    if (node.nodeType === 3) translateTextNode(node);
                    else if (node.nodeType === 1) translateTree(node);
                }
            }
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();

