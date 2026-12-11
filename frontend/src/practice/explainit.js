const P = Practice;
const VERDICT_LABEL = {
    correct: "You've got it!",
    partial: "Almost there",
    incorrect: "Not quite yet"
};

let cards = [];
let index = 0;
let results = [];      // { card, verdict, explanation }
let busy = false;
let startTime = Date.now();

window.onload = async () => {
    try {
        cards = P.shuffle(await P.loadDeckCards());
    } catch (err) {
        console.error(err);
        P.byId("question-card").textContent = "Could not load this deck.";
        return;
    }
    if (!cards.length) {
        P.byId("question-card").textContent = "This deck has no flashcards yet.";
        document.querySelector(".practice-buttons").hidden = true;
        P.byId("explanation").hidden = true;
        return;
    }
    startTime = Date.now();
    showCard();
};

function setButtons({ check, skip, next }) {
    P.byId("check-btn").hidden = !check;
    P.byId("skip-btn").hidden = !skip;
    P.byId("next-btn").hidden = !next;
    P.byId("next-btn").textContent = index === cards.length - 1 ? "Finish" : "Next card";
}

function showFeedback(kind, title, body) {
    const box = P.byId("feedback");
    box.className = `feedback-box ${kind}`;
    box.hidden = false;
    box.replaceChildren();
    const strong = document.createElement("strong");
    strong.textContent = title;
    box.appendChild(strong);
    if (body) box.appendChild(document.createTextNode(body));
}

function showCard() {
    if (index >= cards.length) return finish();

    busy = false;
    const card = cards[index];
    P.byId("card-counter").textContent = `Card ${index + 1} of ${cards.length}`;
    P.byId("question-card").textContent = card.prompt;
    P.byId("feedback").hidden = true;

    const box = P.byId("explanation");
    box.value = "";
    box.disabled = false;
    box.focus();

    P.byId("check-btn").disabled = false;
    setButtons({ check: true, skip: true, next: false });
    P.setProgress((index / cards.length) * 100);
}

function lockCard() {
    P.byId("explanation").disabled = true;
    setButtons({ check: false, skip: false, next: true });
}

async function checkExplanation() {
    if (busy) return;
    const card = cards[index];
    const explanation = P.byId("explanation").value.trim();

    if (explanation.length < 10) {
        showFeedback("partial", "Say a little more", "Try explaining it in a full sentence or two, as if you were teaching a friend.");
        return;
    }

    busy = true;
    P.byId("check-btn").disabled = true;
    showFeedback("partial", "Polaris is reading your explanation...", "");

    try {
        const res = await fetch(`${API}/api/ai/evaluate`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ term: card.prompt, definition: card.answer, explanation })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.verdict) {
            throw new Error(data.message || "Polaris couldn't check this one. Please try again.");
        }

        results.push({ card, verdict: data.verdict, explanation });
        showFeedback(
            data.verdict,
            VERDICT_LABEL[data.verdict],
            `${data.feedback}\n\nDefinition on your card: ${card.answer}`
        );
        lockCard();
    } catch (err) {
        console.error(err);
        busy = false;
        P.byId("check-btn").disabled = false;
        showFeedback("incorrect", "Something went wrong", err instanceof TypeError ? "Could not reach the server." : err.message);
    }
}

function skipCard() {
    const card = cards[index];
    results.push({ card, verdict: "incorrect", explanation: "" });
    showFeedback("incorrect", "Skipped", `Definition on your card: ${card.answer}`);
    lockCard();
}

function nextCard() {
    index++;
    showCard();
}

function finish() {
    P.setProgress(100);
    const points = results.reduce(
        (sum, r) => sum + (r.verdict === "correct" ? 1 : r.verdict === "partial" ? 0.5 : 0), 0);
    const accuracy = Math.round((points / results.length) * 100);
    const missed = results.filter(r => r.verdict !== "correct")
        .map(r => ({ prompt: r.card.prompt, answer: r.card.answer }));

    P.saveSession("explain_it", Math.round((Date.now() - startTime) / 1000), accuracy);
    P.renderSummary(
        "Explain It Complete",
        `Understanding: ${accuracy}%`,
        P.focusHtml(missed, "You explained every concept well.")
    );
}
