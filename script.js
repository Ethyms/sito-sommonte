/* =================================
   CONFIGURAZIONE INDOVINELLI
================================= */

const riddles = [

    {
        question: "Sono un genio famoso in tutto il mondo, con la fisica ho cambiato ogni concetto. La mia teoria più celebre riguarda spazio e tempo, e la mia foto con la lingua fuori è diventata un tormento.",
        answer: "Einstein"
    },

    {
        question: "Sono un inventore ungherese e ho creato uno dei rompicapi più famosi al mondo. La mia invenzione ha sei facce colorate e per risolverla bisogna far combaciare tutti i colori. Ancora oggi milioni di persone si sfidano per completarla nel minor tempo possibile.",
        answer: "Rubik"
    },

    {
        question: "Sono un monumento famoso in tutto il mondo, costruito per amore, con un sentimento profondo. In India mi trovi, splendente e maestoso, con il mio marmo bianco e il fascino favoloso.",
        answer: "Taj Mahal"
    },

    {
        question: "(8 × 6) + (12 ÷ 3) − √16 = ?",
        answer: "48"
    },

    {
        question: "Sono stato un filosofo tedesco famoso per la mia visione piuttosto pessimista della vita. Secondo me, gli esseri umani passano gran parte del tempo a inseguire desideri che, una volta realizzati, ne fanno nascere subito altri. Ho scritto un'opera intitolata Il mondo come volontà e rappresentazione.",
        answer: "Schopenhauer"
    },

];


/* =================================
   VARIABILI DI GIOCO
================================= */

let currentRiddle = 0;

let isTransitioning = false;

const totalRiddles = riddles.length;


/* =================================
   ELEMENTI HTML
================================= */

const gamePanel = document.getElementById("gamePanel");

const victoryPanel = document.getElementById("victoryPanel");

const riddleText = document.getElementById("riddleText");

const answerSlots = document.getElementById("answerSlots");

const answerInput = document.getElementById("answerInput");

const answerForm = document.getElementById("answerForm");

const submitButton = document.getElementById("submitButton");

const feedback = document.getElementById("feedback");

const questionCounter = document.getElementById("questionCounter");

const progressBar = document.getElementById("progressBar");

const progressPercentage = document.getElementById("progressPercentage");

const progressContainer = document.getElementById("progressContainer");

const qrCode = document.getElementById("qrCode");

const qrError = document.getElementById("qrError");


/* =================================
   NORMALIZZAZIONE RISPOSTE
================================= */

function normalizeAnswer(value) {

    return value
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase();

}


/* =================================
   AGGIORNAMENTO PROGRESSO
================================= */

function updateProgress(completed) {

    const percentage = Math.round(
        (completed / totalRiddles) * 100
    );

    progressBar.style.width = `${percentage}%`;

    progressPercentage.textContent = `${percentage}%`;

    progressContainer.setAttribute(
        "aria-valuenow",
        percentage
    );

}


/* =================================
   CREAZIONE CASELLE
================================= */

function createAnswerSlots() {

    const answerCharacters = Array.from(
        normalizeAnswer(riddles[currentRiddle].answer)
    );

    answerSlots.replaceChildren();

    for (const character of answerCharacters) {

        const slot = document.createElement("span");

        if (character === " ") {
            slot.classList.add("answer-space");
        } else {
            slot.classList.add("answer-slot");
            slot.textContent = "_";
        }

        answerSlots.appendChild(slot);

    }

    answerInput.maxLength = answerCharacters.length;

    updateAnswerSlots();

}


/* =================================
   AGGIORNAMENTO CASELLE
================================= */

function updateAnswerSlots() {

    const typedLetters = Array.from(
        normalizeAnswer(answerInput.value)
    );

    const slots = answerSlots.children;

    for (let i = 0; i < slots.length; i++) {

        if (slots[i].classList.contains("answer-slot")) {
            slots[i].textContent = typedLetters[i] || "_";
        }

    }

}


/* =================================
   CARICAMENTO INDOVINELLO
================================= */

function loadRiddle() {

    const riddle = riddles[currentRiddle];

    // Mostra il testo dell'indovinello
    riddleText.textContent = riddle.question;

    // Aggiorna il contatore
    questionCounter.textContent =
        `${currentRiddle + 1} / ${totalRiddles}`;

    // Aggiorna la barra
    updateProgress(currentRiddle);

    // Pulisce la risposta precedente prima di aggiornare le caselle
    answerInput.value = "";

    // Crea le caselle della soluzione
    createAnswerSlots();

    // Riabilita il campo e il pulsante
    answerInput.disabled = false;

    submitButton.disabled = false;

    // Pulisce il feedback
    feedback.textContent = "";

    feedback.className = "feedback";

}


/* =================================
   VERIFICA RISPOSTA
================================= */

function checkAnswer(event) {

    event.preventDefault();

    // Evita invii multipli durante il cambio domanda
    if (isTransitioning) {
        return;
    }

    const userAnswer = normalizeAnswer(answerInput.value);

    const correctAnswer = normalizeAnswer(
        riddles[currentRiddle].answer
    );


    // Controlla se il campo è vuoto
    if (userAnswer.length === 0) {

        feedback.textContent = "Inserisci una risposta!";

        feedback.className = "feedback error";

        answerInput.focus();

        return;

    }


    // RISPOSTA CORRETTA
    if (userAnswer === correctAnswer) {

        isTransitioning = true;

        answerInput.disabled = true;

        submitButton.disabled = true;

        feedback.textContent = "Risposta corretta! Complimenti!";

        feedback.className = "feedback success";

        // Aggiorna il progresso
        updateProgress(currentRiddle + 1);


        // Attende prima di caricare il prossimo enigma
        setTimeout(() => {

            currentRiddle++;

            isTransitioning = false;

            // Verifica se gli enigmi sono terminati
            if (currentRiddle >= totalRiddles) {

                showVictory();

            } else {

                loadRiddle();

            }

        }, 900);

    }


    // RISPOSTA SBAGLIATA
    else {

        feedback.textContent = "Risposta sbagliata! Riprova.";

        feedback.className = "feedback error";

        answerInput.value = "";

        updateAnswerSlots();

        answerInput.focus();

    }

}


/* =================================
   VITTORIA
================================= */

function showVictory() {

    // Nasconde il gioco
    gamePanel.hidden = true;

    // Mostra la schermata finale
    victoryPanel.hidden = false;

    // Aggiorna il contatore
    questionCounter.textContent = "SFIDA COMPLETATA!";

    // Porta il progresso al 100%
    updateProgress(totalRiddles);

}


/* =================================
   GESTIONE QR CODE
================================= */

qrCode.addEventListener("error", () => {

    qrCode.hidden = true;

    qrError.hidden = false;

});


/* =================================
   EVENTI
================================= */

// Aggiorna le caselle mentre si scrive
answerInput.addEventListener(
    "input",
    updateAnswerSlots
);

// Verifica la risposta premendo CONFERMA
answerForm.addEventListener(
    "submit",
    checkAnswer
);


/* =================================
   AVVIO DEL GIOCO
================================= */

loadRiddle();