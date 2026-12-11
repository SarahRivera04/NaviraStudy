// Helpers shared by Explain It, Fill in the Blank, Quiz and Exam.
// Everything lives on one object (Practice) so it can't clash with utils.js.
const Practice = {
    byId: id => document.getElementById(id),

    esc(value) {
        const div = document.createElement("div");
        div.textContent = value ?? "";
        return div.innerHTML;
    },

    shuffle(list) {
        const a = [...list];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    },

    // lowercase, no accents or punctuation, single spaces
    norm(text) {
        return String(text ?? "").toLowerCase().normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\p{L}\p{N}\s]/gu, "")
            .replace(/\s+/g, " ").trim();
    },

    distance(a, b) {
        const row = Array.from({ length: b.length + 1 }, (_, i) => i);
        for (let i = 1; i <= a.length; i++) {
            let prev = row[0];
            row[0] = i;
            for (let j = 1; j <= b.length; j++) {
                const tmp = row[j];
                row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
                prev = tmp;
            }
        }
        return row[b.length];
    },

    // exact match, or one small typo on longer answers
    closeEnough(given, expected) {
        const a = this.norm(given), b = this.norm(expected);
        if (!a || !b) return false;
        if (a === b) return true;
        if (b.length < 5) return false;
        return this.distance(a, b) <= (b.length >= 10 ? 2 : 1);
    },

    async loadDeckCards() {
        const deckId = sessionStorage.getItem("practiceDeckId");
        if (!deckId) {
            window.location.href = "../flashcards/decks.html";
            return [];
        }
        const res = await fetch(`${API}/api/flashcards/deck/${deckId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error(`Could not load cards (${res.status})`);
        return res.json();
    },

    // feeds the profile stats (duration is in seconds, like the Pomodoro timer)
    async saveSession(type, seconds, accuracy) {
        try {
            const res = await fetch(`${API}/api/profile/sessions`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    activity_type: type,
                    duration: Math.max(1, seconds),
                    accuracy,
                    deck_id: Number(sessionStorage.getItem("practiceDeckId")) || null
                })
            });
            if (!res.ok) console.error("Session not saved:", res.status);
        } catch (err) {
            console.error(err);
        }
    },

    setProgress(percent) {
        const bar = this.byId("progress-bar");
        if (!bar) return;
        bar.style.width = `${Math.round(percent)}%`;
        bar.setAttribute("aria-valuenow", Math.round(percent));
    },

    focusHtml(missed, perfectText) {
        if (!missed.length) return `<h3>Excellent Work!</h3><p>${this.esc(perfectText)}</p>`;
        return `
            <h3>Suggested Focus Areas</h3>
            <div class="focus-container">
                ${missed.map(c => `
                    <div class="focus-card">
                        <h5>${this.esc(c.prompt)}</h5>
                        <h6>${this.esc(c.answer)}</h6>
                    </div>`).join("")}
            </div>`;
    },

    renderSummary(title, scoreLine, bodyHtml) {
        document.querySelector(".practice-container").innerHTML = `
            <div class="completion-container">
                <div class="practice-summary">
                    <h2>${this.esc(title)}</h2>
                    <p class="final-score">${this.esc(scoreLine)}</p>
                    <div class="divider">
                        <span class="divider-line"></span><span class="divider-dot"></span>
                        <span class="divider-star">✦</span>
                        <span class="divider-dot"></span><span class="divider-line"></span>
                    </div>
                    ${bodyHtml}
                </div>
                <div class="completion-buttons">
                    <button class="study-btn" onclick="location.reload()">Practice Again</button>
                    <button class="study-btn" onclick="window.location.href='../flashcards/decks.html'">Back to Deck</button>
                </div>
            </div>`;
    }
};
