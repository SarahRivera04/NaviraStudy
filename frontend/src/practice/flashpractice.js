let practiceCards = [];
let currentCard = null;
let showingAnswer = false;
let completedCards = 0;
let totalCards = 0;
let missedCards = [];
let totalQuestions = 0;

window.onload = async () => {
    const deckId =
        sessionStorage.getItem(
            "practiceDeckId"
        );
    await loadPracticeCards(
        deckId
    );

};

async function loadPracticeCards(
    deckId
) {

    const res =
        await fetch(
            `${API}/api/flashcards/deck/${deckId}`,
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

    practiceCards =
        await res.json();

    totalCards = practiceCards.length;
    totalQuestions = totalCards;

    totalCards =
        practiceCards.length;

    loadNextCard();

}

function loadNextCard() {

    if (
        practiceCards.length === 0
    ) {

        showCompletion();

        return;

    }

    showingAnswer = false;

    currentCard =
        practiceCards[0];

    document.getElementById(
        "practice-card"
    ).innerHTML =
        currentCard.prompt;

    document.getElementById(
        "card-counter"
    ).textContent =
        `${totalCards - practiceCards.length + 1} of ${totalCards}`;

}

document.addEventListener(
    "click",
    (event) => {

        if (
            event.target.id !==
            "practice-card"
        ) return;

        flipCard();

    }
);

function flipCard() {

    const card =
        document.getElementById(
            "practice-card"
        );

    showingAnswer =
        !showingAnswer;

    card.innerHTML =
        showingAnswer
            ? currentCard.answer
            : currentCard.prompt;

    document.getElementById(
        "practice-status"
    ).textContent =
        showingAnswer
            ? "Definition"
            : "Term";

}

function markCorrect() {

    practiceCards.shift();

    completedCards++;

    updateProgress();

    loadNextCard();

}

function markWrong() {

    const missed =
        practiceCards.shift();

    const alreadyTracked = missedCards.some(
        card => card.prompt === missed.prompt
    );

    if (!alreadyTracked) {
        missedCards.push({
            prompt: missed.prompt,
            answer: missed.answer
        });
    }

    practiceCards.push(missed);

    loadNextCard();

}

function updateProgress() {

    const percent =
        Math.round(
            (
                completedCards
                / totalCards
            ) * 100
        );

    const bar =
        document.getElementById(
            "progress-bar"
        );

    bar.style.width =
        `${percent}%`;

    bar.setAttribute(
        "aria-valuenow",
        percent
    );

    const progressText =
    document.getElementById("progress-text");

    if (progressText) {
        progressText.textContent =
            `${percent}%`;
    }

}

function showCompletion() {

    const accuracy =
        totalQuestions > 0
            ? Math.round(
                ((totalQuestions - missedCards.length) /
                totalQuestions) * 100
            )
            : 0;

    const focusList =
        missedCards.length > 0
            ? `
                <h3>Suggested Focus Areas</h3>
                <div class="focus-container">
                    ${missedCards.map(card => `
                        <div class="focus-card">
                            <h5>${card.prompt}</h5>
                            <h6>${card.answer}</h6>
                        </div>
                    `).join("")}
                </div>
            `
            : `
                <h3>Excellent Work!</h3>
                <p>You answered every card correctly on the first attempt.</p>
            `;

    document.querySelector(".practice-container").innerHTML = `
        <div class = "completion-container">
            <div class = "practice-summary">
                <h2>Flashcard Practice Complete</h2>
                <p class="final-score">Accuracy: ${accuracy}%</p>
                <div class="divider">
                    <span class="divider-line"></span>
                    <span class="divider-dot"></span>
                    <span class="divider-star">✦</span>
                    <span class="divider-dot"></span>
                    <span class="divider-line"></span>
                </div>
                <div class="focus-container">${focusList}</div>
            </div>

            <div class="completion-buttons">
                <button class="study-btn" onclick="location.reload()">Practice Again</button>
                <button class="study-btn" onclick="window.location.href='../flashcards/decks.html'">Back to Deck</button>
            </div>
        </div>
    `;
}