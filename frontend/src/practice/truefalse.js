let questions = [];

let currentQuestion = null;

let completed = 0;

let totalQuestions = 0;

window.onload = async () => {

    const deckId =
        sessionStorage.getItem(
            "practiceDeckId"
        );

    await loadCards(
        deckId
    );

};

async function loadCards(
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

    const cards =
        await res.json();

    console.log(cards);

    createQuestions(
        cards
    );

    totalQuestions =
        questions.length;

    loadQuestion();

}

function createQuestions(cards) {

    questions = [];

    cards.forEach(card => {

        const makeTrue =
            Math.random() > 0.5;

        if (makeTrue) {

            questions.push({

                text:
                    `${card.prompt}: ${card.answer}`,

                correct: true

            });

        } else {

            const randomCard =
                cards[
                    Math.floor(
                        Math.random() *
                        cards.length
                    )
                ];

            questions.push({

                text:
                    `${card.prompt}: ${randomCard.answer}`,

                correct:
                    randomCard.answer ===
                    card.answer

            });

        }

    });

}

function loadQuestion() {

    if (
        questions.length === 0
    ) {

        showCompletion();

        return;

    }

    currentQuestion =
        questions[0];

    document.getElementById(
        "question-card"
    ).textContent =
        currentQuestion.text;

    document.getElementById(
        "card-counter"
    ).textContent =
        `${completed + 1} of ${totalQuestions}`;

}


function answerQuestion(choice) {

    if (
        choice ===
        currentQuestion.correct
    ) {

        completed++;

    }

    questions.shift();

    updateProgress();

    loadQuestion();

}

function updateProgress() {

    const percent =
        Math.round(
            (
                completed /
                totalQuestions
            ) * 100
        );

    const bar =
        document.getElementById(
            "progress-bar"
        );

    bar.style.width =
        `${percent}%`;

    bar.textContent =
        `${percent}%`;

}

function showCompletion() {

    document.querySelector(
        ".practice-container"
    ).innerHTML = `

        <h2>
            Session Complete
        </h2>

        <p>
            You answered
            ${completed}
            of
            ${totalQuestions}
            correctly.
        </p>

        <div class="practice-buttons">

            <button
                class="study-btn"
                onclick="location.reload()">

                Practice Again

            </button>

            <button
                class="study-btn"
                onclick="
                    window.location.href=
                    '../flashcards/decks.html'
                ">

                Back To Deck

            </button>

        </div>

    `;
}
