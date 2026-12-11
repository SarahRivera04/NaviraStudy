// One engine for three pages. The page sets <body data-mode="quiz|exam|fillblank">.
const P = Practice;
const MODE = document.body.dataset.mode;

const CONFIG = {
    quiz:      { types: ["mc", "tf", "fill"], feedback: true,  requeue: false, title: "Quiz Complete",              save: "quiz" },
    exam:      { types: ["mc", "tf", "fill"], feedback: false, requeue: false, title: "Exam Complete",              save: "exam" },
    fillblank: { types: ["fill"],             feedback: true,  requeue: true,  title: "Fill in the Blank Complete", save: "fill_blank" }
}[MODE];

const HINTS = {
    mc: "Choose the correct definition",
    tf: "Is this statement true or false?",
    fill: "Type the missing word"
};

let queue = [];     // questions still to answer
let total = 0;
let done = 0;       // questions finished for good
let attempts = [];  // { q, value, correct }
let locked = false;
let startTime = Date.now();

window.onload = async () => {
    let cards;
    try {
        cards = await P.loadDeckCards();
    } catch (err) {
        console.error(err);
        P.byId("question-card").textContent = "Could not load this deck.";
        return;
    }
    if (!cards.length) {
        P.byId("question-card").textContent = "This deck has no flashcards yet.";
        return;
    }
    queue = buildQuestions(cards);
    total = queue.length;
    startTime = Date.now();
    render();
};

/*---- BUILDING QUESTIONS ----*/
// Blanks out the longest word of the definition
function makeBlank(text) {
    const words = text.split(/\s+/);
    let best = -1, bestLen = 0;
    words.forEach((w, i) => {
        const len = w.replace(/[^\p{L}\p{N}]/gu, "").length;
        if (len >= 4 && len > bestLen) { best = i; bestLen = len; }
    });
    if (best < 0) return null;

    const m = words[best].match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
    words[best] = `${m[1]}_____${m[3]}`;
    return { text: words.join(" "), word: m[2] };
}

function buildQuestions(cards) {
    // multiple choice needs 3 other answers to pick from
    const types = CONFIG.types.filter(t => t !== "mc" || cards.length >= 4);

    return P.shuffle(cards).map((card, i) => {
        const type = types[i % types.length];

        if (type === "mc") {
            const others = P.shuffle(cards.filter(c => c.id !== card.id).map(c => c.answer)).slice(0, 3);
            return { type, card, answer: card.answer, choices: P.shuffle([card.answer, ...others]) };
        }

        if (type === "tf") {
            const other = P.shuffle(cards.filter(c => c.id !== card.id))[0];
            const showTrue = !other || Math.random() < 0.5;
            return {
                type, card,
                statement: `${card.prompt}: ${showTrue ? card.answer : other.answer}`,
                answer: showTrue ? "True" : "False",
                choices: ["True", "False"]
            };
        }

        const blank = makeBlank(card.answer);
        return blank
            ? { type: "fill", card, term: card.prompt, text: blank.text, answer: blank.word }
            : { type: "fill", card, term: null, text: card.answer, answer: card.prompt };  // too short to blank: ask for the term
    });
}

function questionText(q) {
    if (q.type === "mc") return q.card.prompt;
    if (q.type === "tf") return q.statement;
    return q.term ? `${q.term} - ${q.text}` : q.text;
}

/*---- SHOWING A QUESTION ----*/
function render() {
    if (!queue.length) return finish();

    locked = false;
    const q = queue[0];

    P.byId("card-counter").textContent = CONFIG.requeue
        ? `${done} of ${total} correct`
        : `Question ${done + 1} of ${total}`;
    P.byId("question-hint").textContent =
        q.type === "fill" && !q.term ? "Type the term that matches this definition" : HINTS[q.type];
    P.byId("question-card").textContent =
        q.type === "mc" ? q.card.prompt
        : q.type === "tf" ? q.statement
        : q.term ? `${q.term}\n\n${q.text}` : q.text;
    P.byId("feedback").hidden = true;
    P.byId("next-btn").hidden = true;

    const area = P.byId("answer-area");
    area.replaceChildren();

    if (q.type === "fill") {
        const input = document.createElement("input");
        input.className = "answer-input";
        input.placeholder = "Your answer";
        input.autocomplete = "off";
        input.addEventListener("keydown", e => { if (e.key === "Enter") submit(input.value); });

        const btn = document.createElement("button");
        btn.className = "study-btn";
        btn.textContent = CONFIG.feedback ? "Check" : "Next";
        btn.addEventListener("click", () => submit(input.value));

        area.append(input, btn);
        input.focus();
    } else {
        const grid = document.createElement("div");
        grid.className = "choices-container";
        q.choices.forEach(choice => {
            const btn = document.createElement("button");
            btn.className = "choice-btn";
            btn.textContent = choice;
            btn.addEventListener("click", () => submit(choice));
            grid.appendChild(btn);
        });
        area.appendChild(grid);
    }
}

/*---- ANSWERING ----*/
function submit(value) {
    if (locked) return;
    locked = true;

    const q = queue[0];
    const correct = q.type === "fill" ? P.closeEnough(value, q.answer) : value === q.answer;
    attempts.push({ q, value: String(value).trim(), correct });

    // Exam: no feedback, straight to the next question
    if (!CONFIG.feedback) return advance();

    document.querySelectorAll(".choice-btn").forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === q.answer) btn.classList.add("correct");
        else if (!correct && btn.textContent === value) btn.classList.add("incorrect");
    });
    const input = document.querySelector(".answer-input");
    if (input) input.disabled = true;
    const checkBtn = document.querySelector("#answer-area .study-btn");
    if (checkBtn) checkBtn.hidden = true;

    const box = P.byId("feedback");
    box.className = `feedback-box ${correct ? "correct" : "incorrect"}`;
    box.hidden = false;
    box.replaceChildren();
    const strong = document.createElement("strong");
    strong.textContent = correct ? "Correct!" : "Not quite.";
    box.appendChild(strong);
    if (!correct) box.appendChild(document.createTextNode(`The answer is: ${q.answer}`));

    const next = P.byId("next-btn");
    next.hidden = false;
    next.textContent = queue.length === 1 && (correct || !CONFIG.requeue) ? "Finish" : "Next";
    next.focus();
}

function advance() {
    const last = attempts[attempts.length - 1];
    const q = queue.shift();

    if (!last.correct && CONFIG.requeue) queue.push({ ...q, retry: true });
    else done++;

    P.setProgress((done / total) * 100);
    render();
}

/*---- RESULTS ----*/
function finish() {
    P.setProgress(100);
    const first = attempts.filter(a => !a.q.retry);   // score only the first try at each question
    const correct = first.filter(a => a.correct).length;
    const accuracy = Math.round((correct / first.length) * 100);

    P.saveSession(CONFIG.save, Math.round((Date.now() - startTime) / 1000), accuracy);

    let body;
    if (MODE === "exam") {
        body = `
            <h3>Review</h3>
            <div class="focus-container">
                ${first.map((a, i) => `
                    <div class="focus-card">
                        <h5>${i + 1}. ${P.esc(questionText(a.q))}</h5>
                        <h6>${a.correct ? "✓" : "✗"} Your answer: ${P.esc(a.value || "(blank)")}</h6>
                        ${a.correct ? "" : `<h6>Correct answer: ${P.esc(a.q.answer)}</h6>`}
                    </div>`).join("")}
            </div>`;
    } else {
        const missed = first.filter(a => !a.correct)
            .map(a => ({ prompt: a.q.card.prompt, answer: a.q.card.answer }));
        body = P.focusHtml(missed, "You answered every question correctly on the first try.");
    }

    P.renderSummary(CONFIG.title, `Score: ${correct} / ${first.length} (${accuracy}%)`, body);
}
