let cards = [];
let currentSet = [];
const MATCH_COUNT = 4;
let totalCards = 0;
let selectedPrompt = null;
let selectedAnswer = null;
const missedCards = [];
let shuffledAnswers =[];


window.onload = async () => {
    const deckId =
        sessionStorage.getItem(
            "practiceDeckId"
        );
    await loadCards(
        deckId
    );
};

async function loadCards(deckId) {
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

    cards =
        (await res.json()).map(card => ({
            ...card,
            matched: false
        }));

    totalCards =
        cards.length;

    createMatchSet();

}

function createMatchSet() {
    currentSet = cards.filter(card => !card.matched).slice(0, MATCH_COUNT);

    shuffledAnswers =
    [...currentSet].sort(
        () => Math.random() - 0.5
    );

    selectedPrompt = null;
    selectedAnswer = null;
    renderMatchBoard();
}

function renderMatchBoard() {
    const terms = document.getElementById("terms");
    const answers = document.getElementById("answers");
    

    terms.innerHTML = "";
    answers.innerHTML = "";

    currentSet.forEach(card => {
        const selected = selectedPrompt && selectedPrompt.id === card.id
                ? "selected"
                : "";

        const matched = card.matched
                ? "matched"
                : "";

        terms.innerHTML += `
            <div
                id="prompt-${card.id}"
                class="match-item ${selected} ${matched}"
                onclick="selectPrompt(${card.id})">
                ${card.prompt}
            </div>
        `;
    });
    
    shuffledAnswers.forEach(card => {

    const matched =
        card.matched
            ? "matched"
            : "";

    const answerSelected =
        selectedAnswer &&
        selectedAnswer.id === card.id
            ? "selected"
            : "";

    answers.innerHTML += `
        <div
            id="answer-${card.id}"
            class="match-item ${matched} ${answerSelected}"
            onclick="selectAnswer(${card.id})">

            ${card.answer}

        </div>
    `;
});
        
}

function selectPrompt(id) {
    const card = currentSet.find(c => c.id === id);
    if (!card || card.matched) {
        return;
    }

    selectedPrompt = card;
    renderMatchBoard();
    checkMatch();
}

function selectAnswer(id) {
    const card = currentSet.find(c => c.id === id);
    if(!card || card.matched) {
        return;
    }

    selectedAnswer = card;
    renderMatchBoard();
    checkMatch();
}

function checkMatch() {
    if (!selectedPrompt || !selectedAnswer) {
        return;
    }

    if (selectedPrompt.id === selectedAnswer.id) {
        selectedPrompt.matched = true;
        updateProgress();
        selectedPrompt = null;
        selectedAnswer = null;
        renderMatchBoard();
        const allMatched = currentSet.every(card => card.matched);

        if (allMatched) {const remaining = cards.filter(card => !card.matched);
            if (remaining.length === 0) {
                showCompletion();
                return;
            }
            createMatchSet();
        }
    } else {
        const alreadyTracked = missedCards.some(card => card.prompt === selectedPrompt.prompt);
        if (!alreadyTracked) {
            missedCards.push({
                prompt:
                    selectedPrompt.prompt,
                answer:
                    selectedPrompt.answer
            });
        }

        const promptBox = document.getElementById(`prompt-${selectedPrompt.id}`);
        const answerBox = document.getElementById(`answer-${selectedAnswer.id}`);

        promptBox.classList.add(
            "incorrect"
        );

        answerBox.classList.add(
            "incorrect"
        );

        setTimeout(() => {

            selectedPrompt = null;
            selectedAnswer = null;

            renderMatchBoard();

        }, 1000);
    }
}

function updateProgress() {

    const matched =
        cards.filter(card => card.matched).length;

    const percent = Math.round(
        (matched / totalCards) * 100
    );

    const bar =
        document.getElementById("progress-bar");

    if (!bar) return;

    bar.style.width = `${percent}%`;
}

function showCompletion() {

    const accuracy =
        totalCards > 0
            ? Math.round(
                (
                    (totalCards - missedCards.length)
                    / totalCards
                ) * 100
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

                <p>
                    You matched every card correctly
                    on the first attempt.
                </p>
              `;

    document.querySelector(
        ".practice-container"
    ).innerHTML = `

        <div class="completion-container">

            <div class="practice-summary">

                <h2>Match It Complete</h2>

                <p class="final-score">
                    Accuracy: ${accuracy}%
                </p>

                <div class="divider">
                    <span class="divider-line"></span>
                    <span class="divider-dot"></span>
                    <span class="divider-star">✦</span>
                    <span class="divider-dot"></span>
                    <span class="divider-line"></span>
                </div>

                ${focusList}

            </div>

            <div class="completion-buttons">

                <button
                    class="study-btn"
                    onclick="restartMatchPractice()">

                    Practice Again

                </button>

                <button
                    class="study-btn"
                    onclick="window.location.href='../flashcards/decks.html'">

                    Back To Deck

                </button>

            </div>

        </div>
    `;
}

function restartMatchPractice() {

    cards.forEach(card => {
        card.matched = false;
    });

    missedCards.length = 0;

    updateProgress();

    createMatchSet();
}