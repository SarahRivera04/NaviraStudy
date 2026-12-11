requireAuth();

let editingDeckId = null; 

window.onload = () => {
    loadDecks().catch(() => {});
};

//---- New Deck Panel - Open and Close ----
function openPanel() {
    document.getElementById("create-panel").classList.add("open");
    document.getElementById("panel-title").textContent = "New Deck";
    document.getElementById("submit-btn").textContent = "Add Deck";

    document.getElementById("flashcard-panel").classList.remove("open");    

    //Clear Inputs & Messages
    document.getElementById("deck-name").value = "";
    document.getElementById("deck-description").value = "";
    document.getElementById("deck-course").value = "";
    document.getElementById("deck-category").value = "";

    editingDeckId = null;
    clearMessages();
}

function closePanel() {
    document.getElementById("create-panel").classList.remove("open");
}

//---- Load Decks ----
async function loadDecks() {
    try {
        const courseFilter = document.getElementById("filter-course").value.toLowerCase();
        const categoryFilter = document.getElementById("filter-category").value.toLowerCase();
        const sortFilter = document.getElementById("filter-sort").value;

        let url = `${API}/api/decks`;

        const res = await fetch(url, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const decks = await res.json();
        console.log("Deck API Response:", decks);

        let filteredDecks = decks;

        if(courseFilter) {
            filteredDecks = filteredDecks.filter(deck => (deck.course || "").toLowerCase().includes(courseFilter));
        }

        if(categoryFilter) {
            filteredDecks = filteredDecks.filter(deck => (deck.category || "").toLowerCase().includes(categoryFilter));
        }

        if(sortFilter === "newest") {
            filteredDecks.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
        } else if (sortFilter === "oldest") {
            filteredDecks.sort((a,b) => new Date(a.created_at) - new Date(b.created_at));
        }

        const container = document.getElementById("deck-list");
        container.innerHTML = "";

        if(filteredDecks.length === 0) {
            container.innerHTML = "<p>No flashcard decks yet.</p>";
            return;
        }

        filteredDecks.forEach(deck => {
            const div =
                document.createElement("div");

            div.className = "task-card";

            div.innerHTML = `
                <strong>${deck.deck_name}</strong><br>
                ${deck.description || ""}<br>
                <small>Course: ${deck.course || "N/A"}</small><br>
                <small>Category: ${deck.category || "N/A"}</small><br>
                <div class="task-acts">
                    <button class="task-btn" onclick="openDeck(${deck.id}, '${deck.deck_name}')">Open</button>
                    <button class="task-btn" onclick="editDeck(${deck.id})">Edit</button>
                    <button class="task-btn" onclick="deleteDeck(${deck.id})">Delete</button>
                </div>
            `;
            container.appendChild(div);
        });

    } catch (err) {
        console.error(
            "Error loading decks:",
            err
        );
    }
}

//---- Create Decks ----
async function createDeck() {
    const deck_name = document.getElementById("deck-name").value;
    const description = document.getElementById("deck-description").value;
    const course = document.getElementById("deck-course").value;
    const category = document.getElementById("deck-category").value;

    clearMessages();

    if (!deck_name.trim()) {
        setError("Deck name is required");
        return;
    }

    try {
        const url = editingDeckId ? `${API}/api/decks/${editingDeckId}` : `${API}/api/decks`;
        const method = editingDeckId ? "PUT" : "POST";

        const res = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                deck_name,
                description,
                course,
                category
            })
        });
        if(res.status === 201 || res.status === 200) {
            setSuccess(editingDeckId ? "Deck updated!" : "Deck created!");

            editingDeckId = null;

            await loadDecks();

            closePanel();
        } else {
            setError("Failed to save deck");
        }
    } catch (err) {
        console.error(err);
        setError("Server error");
    }
}

//---- Modify Decks ----
async function editDeck(id) {
    try {
        const res = await fetch(
            `${API}/api/decks/${id}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const deck = await res.json();

        document.getElementById("deck-name").value = deck.deck_name || "";
        document.getElementById("deck-description").value = deck.description || "";
        document.getElementById("deck-course").value = deck.course || "";
        document.getElementById("deck-category").value = deck.category || "";

        editingDeckId = id;

        document.getElementById("panel-title").textContent = "Edit Deck";
        document.getElementById("submit-btn").textContent = "Update Deck";
        document.getElementById("create-panel").classList.add("open");
        document.getElementById("flashcard-panel").classList.remove("open");



    } catch (err) {
        console.error("Error loading deck:", err);
    }    
}

//---- Delete Deck ----
async function deleteDeck(id) {
    try {
        await fetch(`${API}/api/decks/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        await loadDecks();

    } catch (err) {
        console.error("Error deleting deck:", err);
    }
}


