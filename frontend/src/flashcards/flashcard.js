let currentDeckId = null; 
let editingFlashcardId = null;
let currFlashcardCount = 0;

//---- Open Deck ----
async function openDeck(id, deckName) {
    closePanel();
    currentDeckId = id;

    document.getElementById("deck-title").textContent = deckName;
    document.getElementById("flashcard-panel").classList.add("open");
    
    await loadFlashcards(id);
}

//---- Close
function closeFlashcardPanel() {
    document.getElementById("flashcard-panel").classList.remove("open");
}

//---- Load Flashcards ----
async function loadFlashcards(deckId) {
    try {
        const res = await fetch(`${API}/api/flashcards/deck/${deckId}`, {
            headers: {
                Authorization:
                    `Bearer ${token}`
            }
        });

        const flashcards = await res.json();
        currFlashcardCount = flashcards.length;
        console.log("Flashcards:", flashcards);

        const container = document.getElementById("flashcard-list");

        container.innerHTML = "";

        if(flashcards.length === 0) {
            container.innerHTML = "<p>No flashcards in deck.</p>";
            document.getElementById("study-actions").innerHTML="";
            return;
        }

        flashcards.forEach(card => {

            const div =
                document.createElement("div");

            div.className = "task-card";

            div.innerHTML = `
                <strong>Term: ${card.prompt}</strong>
                <br>
                Definition: ${card.answer}
                <br><br>

                <div class="flash-acts">
                    <button
                        class="task-btn"
                        onclick="editFlashcard(${card.id},'${card.prompt}','${card.answer}',this.parentElement)">
                        Edit
                    </button>

                    <button
                        class="task-btn"
                        onclick="deleteFlashcard(${card.id})">
                        Delete
                    </button>
                </div>
            `;

            container.appendChild(div);

        });

        document.getElementById("study-actions").innerHTML = `
            <div class="study-actions">

                <div class="practice-dropdown">

                    <button class="study-btn" onclick="togglePracticeMenu()">
                        Practice ▼
                    </button>

                    <div class="dropdown-content">
                        <button onclick="startPractice('flashcards')">
                            Flashcards
                        </button>

                        <button
                            disabled
                            class="locked-practice"
                            title="This practice mode is under development">
                            🔒 Explain It (Under development)
                        </button>

                        <button onclick="startPractice('fillblank')">
                            Fill in the Blank
                        </button>

                        ${currFlashcardCount < 4
                            ? `
                                <button
                                    disabled
                                    class="locked-practice"
                                    title="Requires at least 4 flashcards">
                                    🔒 Multiple Choice (4 required)
                                </button>
                            `
                            : `
                                <button onclick="startPractice('multiplechoice')">
                                    Multiple Choice
                                </button>
                            `
                        }

                        <button onclick="startPractice('truefalse')">
                            True or False
                        </button>

                        <button onclick="startPractice('match')">
                            Match It
                        </button>

                        <button onclick="startPractice('quiz')">
                            Quiz
                        </button>

                    </div>

                </div>

                <button
                    class="study-btn exam-btn"
                    onclick="startExam()">

                    Exam

                </button>

            </div>
        `;
    } catch (err) {
        console.error(
            "Error loading flashcards:",
            err
        );
    }  
}

//---- Flashcard Form ---
function openFlashcardForm() {
    document.getElementById("flashcard-form").innerHTML = `
        <div class="field">
            <label>Term</label>
            <input id="flashcard-term">
        </div>

        <div class="field">
            <label>Definition</label>
            <textarea id="flashcard-definition"></textarea>
        </div>

        <div class="btn-group">
            <button class="addflash-btn" onclick="createFlashcard()">Add Flashcard</button>
            <button class="addflash-btn" onclick="closeFlashcardForm()">Cancel</button>
        </div>

        <div class="divider">
            <span class="divider-line"></span>
            <span class="divider-dot"></span>
            <span class="divider-star">✦</span>
            <span class="divider-dot"></span>
            <span class="divider-line"></span>
        </div>
    `;
}

function closeFlashcardForm() {
    document.getElementById("flashcard-form").innerHTML = "";
}

function cancelEdit(button) {
    const card = button.closest(".task-card");
    card.querySelector(".edit-form").remove();
    card.querySelector(".flash-acts").style.display = "";
}

//---- Create Flashcard ---- 
async function createFlashcard() {
    const prompt = document.getElementById("flashcard-term").value;
    const answer = document.getElementById("flashcard-definition").value;

    const res = await fetch(`${API}/api/flashcards`,{
        method: "POST",
        headers: {
            "Content-Type":"application/json",
            Authorization:`Bearer ${token}`
        },
        body: JSON.stringify({
            deck_id: currentDeckId,
            prompt,
            answer
        })
    });
    const data = await res.json();
    console.log("Status:", res.status);
    console.log("Response:", data);

    document.getElementById("flashcard-form").innerHTML = "";
    await loadFlashcards(currentDeckId);
}

function editFlashcard(id, prompt, answer, buttonContainer) {

    if (buttonContainer.parentElement.querySelector(".edit-form")) {
        return;
    }

    // Hide Edit/Delete buttons
    buttonContainer.style.display = "none";

    buttonContainer.parentElement.insertAdjacentHTML(
        "beforeend",
        `
        <div class="edit-form">

            <input id="edit-term-${id}" value="${prompt}">

            <textarea id="edit-definition-${id}">${answer}</textarea>

            <button class="editflash-btn"
                onclick="updateFlashcard(${id})">
                Update
            </button>

            <button class="editflash-btn"
                onclick="cancelEdit(this)">
                Cancel
            </button>

        </div>
        `
    );
}

async function updateFlashcard(id) {

    const prompt =
        document.getElementById(`edit-term-${id}`).value;

    const answer =
        document.getElementById(`edit-definition-${id}`).value;

    try {

        const res = await fetch(
            `${API}/api/flashcards/${id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    prompt,
                    answer
                })
            }
        );

        const data = await res.json();

        console.log("Update Status:", res.status);
        console.log("Update Response:", data);

        await loadFlashcards(currentDeckId);

    } catch (err) {

        console.error(
            "Error updating flashcard:",
            err
        );

    }
}

async function deleteFlashcard(id) {

    try {

        const res = await fetch(
            `${API}/api/flashcards/${id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

        const data = await res.json();

        console.log(
            "Delete Status:",
            res.status
        );

        console.log(
            "Delete Response:",
            data
        );

        if (!res.ok) {

            throw new Error(
                data.message ||
                "Failed to delete flashcard"
            );

        }

        await loadFlashcards(
            currentDeckId
        );

    } catch (err) {

        console.error(
            "Error deleting flashcard:",
            err
        );

        alert(
            "Could not delete flashcard."
        );

    }

}

const PRACTICE_PAGES = {
    flashcards: "flashcards.html",
    truefalse: "truefalsepractice.html",
    match: "matchit.html",
    multiplechoice: "multiplechoice.html",
    explain: "explainit.html",
    fillblank: "fillblank.html",
    quiz: "quiz.html",
    exam: "exam.html"
};

function startPractice(mode) {
    const page = PRACTICE_PAGES[mode];
    if (!page) return;

    sessionStorage.setItem("practiceDeckId", currentDeckId);
    window.location.href = `../practice/${page}`;
}

function startExam() {
    startPractice("exam");
}

function togglePracticeMenu() {

    document
        .querySelector(".dropdown-content")
        .classList.toggle("open");

}

function showNotice(message) {

    const notice = document.createElement("div");

    notice.className = "notice";

    notice.textContent = message;

    document.body.appendChild(notice);

    setTimeout(() => {
        notice.remove();
    }, 3000);
}