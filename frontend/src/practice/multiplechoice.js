let cards = [];
let questions = [];
let currentQuestion = null;
let totalQuestions = 0;
let score = 0;

const missedCards = [];

window.onload = async () => {
    const deckId = sessionStorage.getItem("practiceDeckId");
    await loadCards(deckId);
};

async function loadCards(deckId) {

    const res = await fetch(
        `${API}/api/flashcards/deck/${deckId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    cards = await res.json();

    console.log("Cards:", cards);

    totalQuestions = cards.length;

    createQuestions();

    loadQuestion();
}

function createQuestions() {
    questions = [];

    cards.forEach(card => {
        const alternatives = cards
            .filter(c => c.id !== card.id)
            .map(c => c.answer)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);

        const choices = [
            card.answer,
            ...alternatives
        ].sort(() => Math.random() - 0.5);

        questions.push({
            prompt: card.prompt,
            answer: card.answer,
            choices
        });
    });

    questions.sort(() => Math.random() - 0.5);
}

function loadQuestion() {
    if (questions.length === 0) {
        showCompletion();
        return;
    }

    currentQuestion = questions[0];

    document.getElementById("question-card").textContent =
        currentQuestion.prompt;

    const container = document.getElementById("choices-container");
    container.innerHTML = "";

    currentQuestion.choices.forEach(choice => {
        const button = document.createElement("button");

        button.className = "choice-btn";
        button.textContent = choice;

        button.addEventListener("click", () => {
            answerQuestion(choice);
        });

        container.appendChild(button);
    });
}

function answerQuestion(choice) {
    const buttons = document.querySelectorAll(".choice-btn");

    const isCorrect =
        choice === currentQuestion.answer;

    buttons.forEach(button => {
        button.disabled = true;

        // Show correct answer in green
        if (button.textContent === currentQuestion.answer) {
            button.classList.add("correct");
        }

        // Show selected wrong answer in red
        if (
            !isCorrect &&
            button.textContent === choice
        ) {
            button.classList.add("incorrect");
        }
    });

    if (isCorrect) {

        score++;

        questions.shift();

        updateProgress();

        setTimeout(() => {
            loadQuestion();
        }, 1200);

    } else {

        const alreadyTracked = missedCards.some(
            card => card.prompt === currentQuestion.prompt
        );

        if (!alreadyTracked) {
            missedCards.push({
                prompt: currentQuestion.prompt,
                answer: currentQuestion.answer
            });
        }

        const missedQuestion = questions.shift();
        questions.push(missedQuestion);

        setTimeout(() => {
            loadQuestion();
        }, 2000);
    }
}

function updateProgress() {
    const completed =
        totalQuestions - questions.length;

    const percent = Math.round(
        (completed / totalQuestions) * 100
    );

    const bar = document.getElementById("progress-bar");

    bar.style.width = `${percent}%`;
    bar.setAttribute("aria-valuenow", percent);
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
                <h2>Multiple Choice Complete</h2>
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