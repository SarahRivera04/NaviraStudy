const API_URL = "http://localhost:3000/api";

let studyMinutes = 25;
let shortBreakMinutes = 5;
let longBreakMinutes = 15;
let totalRounds = 4;
let currentRound = 1;
let currentMode = "study";   // study | shortBreak | longBreak

let timer = null;        // interval: countdown logic
let frameId = null;      // animation frame: smooth moon
let remainingMs = 0;
let endTime = 0;
let isRunning = false;

const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement("div"); d.textContent = s ?? ""; return d.innerHTML; };

window.onload = () => {
    remainingMs = phaseSeconds() * 1000;
    updateDisplay();
    setMoon(remainingMs);
};

document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeModals();
});

function phaseSeconds() {
    const minutes = currentMode === "study" ? studyMinutes
        : currentMode === "shortBreak" ? shortBreakMinutes
        : longBreakMinutes;
    return minutes * 60;
}

async function saveSession(activityType, seconds) {
    try {
        const response = await fetch(`${API_URL}/profile/sessions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({ activity_type: activityType, duration: seconds })
        });
        if (!response.ok) console.error("Session not saved:", response.status);
    } catch (error) {
        console.error(error);
    }
}

/*---- DISPLAY ----*/
function updateDisplay() {
    const total = Math.ceil(remainingMs / 1000);
    const minutes = Math.floor(total / 60);
    const seconds = String(total % 60).padStart(2, "0");
    const mode = currentMode === "study" ? "Study Timer"
        : currentMode === "shortBreak" ? "Short Break"
        : "Long Break";

    document.querySelectorAll(".time-text").forEach(el => el.textContent = `${minutes}:${seconds}`);
    document.querySelectorAll(".mode-text").forEach(el => el.textContent = mode);
    $("round-display").textContent = `Round ${currentRound} / ${totalRounds}`;
    document.title = `${minutes}:${seconds} - Navira`;
}

// The shadow slides over the moon while studying and slides away during breaks.
// The light-blue text lives inside the shadow and is counter-moved, so it stays
// put but only shows where the shadow covers the moon.
function setMoon(ms) {
    const progress = 1 - ms / (phaseSeconds() * 1000);
    const x = currentMode === "study" ? 100 - progress * 100 : progress * 100;
    const coverage = currentMode === "study" ? progress : 1 - progress;

    $("moon-shadow").style.transform = `translate3d(${x}%, 0, 0)`;
    $("shadow-text").style.transform = `translate3d(${-x}%, 0, 0)`;
    $("moon-timer").style.setProperty("--dark", coverage.toFixed(3));
}

function animateMoon() {
    if (!isRunning) return;
    setMoon(Math.max(0, endTime - Date.now()));
    frameId = requestAnimationFrame(animateMoon);
}

/*---- TIMER ----*/
// Counts with the clock instead of ticks, so it stays accurate in background tabs
function tick() {
    remainingMs = Math.max(0, endTime - Date.now());
    updateDisplay();
    if (remainingMs <= 0) finishPhase();
}

function startTimer() {
    clearInterval(timer);
    endTime = Date.now() + remainingMs;
    timer = setInterval(tick, 250);
    isRunning = true;
    $("pause-btn").textContent = "❚❚";
    cancelAnimationFrame(frameId);
    animateMoon();
}

function pauseTimer() {
    if (isRunning) remainingMs = Math.max(0, endTime - Date.now());
    clearInterval(timer);
    cancelAnimationFrame(frameId);
    isRunning = false;
    $("pause-btn").textContent = "▶";
    updateDisplay();
    setMoon(remainingMs);
}

function togglePause() {
    isRunning ? pauseTimer() : startTimer();
}

function finishPhase() {
    pauseTimer();
    // save only finished study periods, not breaks
    if (currentMode === "study") saveSession("pomodoro", studyMinutes * 60);
    nextPhase();
}

function skipPhase() {
    pauseTimer();
    nextPhase();
}

function nextPhase() {
    if (currentMode === "study") {
        currentMode = currentRound < totalRounds ? "shortBreak" : "longBreak";
    } else {
        // after the long break the cycle starts over
        currentRound = currentMode === "longBreak" ? 1 : currentRound + 1;
        currentMode = "study";
    }
    remainingMs = phaseSeconds() * 1000;
    updateDisplay();
    setMoon(remainingMs);
}

/*---- MODALS ----*/
function openModal(id) {
    closeModals();
    $(id).classList.add("open");
}

// Called from the X button, a backdrop click, or Escape
function closeModals(event) {
    if (event && event.target !== event.currentTarget) return;  // click landed inside the card
    document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.remove("open"));
}

function saveSettings() {
    const read = (id, fallback) => {
        const value = Math.floor(Number($(id).value));
        return value >= 1 ? value : fallback;
    };

    studyMinutes = read("study-minutes", studyMinutes);
    shortBreakMinutes = read("short-break", shortBreakMinutes);
    longBreakMinutes = read("long-break", longBreakMinutes);
    totalRounds = read("rounds", totalRounds);

    // restart the cycle with the new values
    pauseTimer();
    currentMode = "study";
    currentRound = 1;
    remainingMs = phaseSeconds() * 1000;
    updateDisplay();
    setMoon(remainingMs);
    closeModals();
}

async function openTasks() {
    openModal("tasks-modal");
    const list = $("tasks-list");
    list.innerHTML = `<p class="pomo-empty">Loading...</p>`;

    try {
        const res = await fetch(`${API_URL}/tasks`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        if (!res.ok) throw new Error(`Tasks request failed (${res.status})`);

        const tasks = (await res.json()).filter(t => t.task_status !== "done");
        list.innerHTML = tasks.length
            ? tasks.map(t => `
                <div class="pomo-task">
                    <strong>${esc(t.title)}</strong>
                    <small>${t.due_date ? "Due " + t.due_date.split("T")[0] : "No due date"}</small>
                </div>`).join("")
            : `<p class="pomo-empty">No pending tasks.</p>`;
    } catch (err) {
        console.error(err);
        list.innerHTML = `<p class="pomo-empty">Could not load tasks.</p>`;
    }
}
