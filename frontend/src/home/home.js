(() => {
    const API = "/api";
    const $ = id => document.getElementById(id);

    const today = new Date();
    let viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    let selected = null;
    let tasks = [];

    const pad = n => String(n).padStart(2, "0");
    const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const fromKey = key => {
        const [y, m, d] = key.split("-").map(Number);
        return new Date(y, m - 1, d);
    };

    function ordinal(n) {
        if (n >= 11 && n <= 13) return `${n}th`;
        return n + (["th", "st", "nd", "rd"][n % 10] || "th");
    }

    function esc(value) {
        const div = document.createElement("div");
        div.textContent = value ?? "";
        return div.innerHTML;
    }

    async function getJson(path) {
        const res = await fetch(`${API}${path}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        if (!res.ok) throw new Error(`${path} failed (${res.status})`);
        return res.json();
    }

    /* ---- TASKS ---- */
    function normalize(t) {
        const raw = t.due_date || t.dueDate || t.deadline || t.date;
        let date = null;
        if (raw) date = raw.length === 10 ? raw : toKey(new Date(raw));

        return {
            title: t.title || t.name || t.task_name || "Untitled task",
            date,
            done: Boolean(Number(t.completed ?? t.is_completed ?? 0)) || t.status === "completed" || t.task_status === "done"
        };
    }

    async function loadTasks() {
        try {
            const data = await getJson("/tasks");
            console.log("tasks from server:", data);
            const list = Array.isArray(data) ? data : data.tasks || data.data || [];
            tasks = list.map(normalize);
            renderCalendar();
            renderTasks();
        } catch (error) {
            console.error(error);
            $("homeTasks").innerHTML = `<p class="home-empty">Could not load tasks.</p>`;
        }
    }

    function renderTasks() {
        const todayKey = toKey(today);
        const shown = tasks.filter(t =>
            selected ? t.date === selected : !t.done || (t.date && t.date >= todayKey)
        );
        shown.sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));

        const groups = {};
        shown.forEach(t => (groups[t.date || ""] ||= []).push(t));

        const label = key => key
            ? `${fromKey(key).toLocaleString("en-US", { month: "long" })} ${ordinal(fromKey(key).getDate())}`
            : "No due date";

        let html = selected
            ? `<div class="home-filter"><span>${label(selected)}</span>
               <button type="button" id="homeShowAll">Show all</button></div>`
            : "";

        html += Object.keys(groups).sort((a, b) => (a || "9999").localeCompare(b || "9999"))
            .map(key => `
                <div class="home-group">
                    ${selected ? "" : `<h4>${label(key)}</h4>`}
                    ${groups[key].map(t => `
                        <a class="home-task ${t.done ? "done" : ""} text-decoration-none"
                           href="/src/activity-record/activity.html">
                            <span class="home-check"></span>
                            <span class="home-task-title">${esc(t.title)}</span>
                        </a>
                    `).join("")}
                </div>
            `).join("");

        if (!shown.length) html += `<p class="home-empty">No tasks here.</p>`;
        $("homeTasks").innerHTML = html;
    }

    /* ---- CALENDAR ---- */
    function renderCalendar() {
        const year = viewMonth.getFullYear();
        const month = viewMonth.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const total = new Date(year, month + 1, 0).getDate();

        $("homeMonth").textContent =
            viewMonth.toLocaleString("en-US", { month: "long", year: "numeric" });

        let html = `<div class="home-day empty"></div>`.repeat(firstDay);

        for (let day = 1; day <= total; day++) {
            const key = toKey(new Date(year, month, day));
            const dayTasks = tasks.filter(t => t.date === key);
            const classes = ["home-day"];

            if (dayTasks.length) {
                classes.push(dayTasks.every(t => t.done) ? "all-done" : "has-task");
            }
            if (key === toKey(today)) classes.push("today");
            if (key === selected) classes.push("selected");

            html += `<button type="button" class="${classes.join(" ")}" data-date="${key}">
                        <span>${day}</span>
                     </button>`;
        }

        const leftover = (7 - ((firstDay + total) % 7)) % 7;
        html += `<div class="home-day empty"></div>`.repeat(leftover);

        $("homeCalGrid").innerHTML = html;
    }

    /* ---- STREAK ---- */
    async function loadStreak() {
        try {
            const { streak, weekActivity } = await getJson("/profile/progress");

            $("homeStreak").textContent = streak;
            $("homeStreakSub").textContent = streak
                ? "Keep it going!"
                : "Study today to start one!";

            $("homeWeek").innerHTML = ["S", "M", "T", "W", "T", "F", "S"].map((d, i) => `
                <div class="home-week-day ${i === today.getDay() ? "today" : ""}">
                    <small>${d}</small>
                    <span class="star ${weekActivity[i] ? "active" : ""}">★</span>
                </div>
            `).join("");
        } catch (error) {
            console.error(error);
        }
    }

    /* ---- EVENTS ---- */
    function changeMonth(step) {
        viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + step, 1);
        renderCalendar();
    }

    $("homePrev").addEventListener("click", () => changeMonth(-1));
    $("homeNext").addEventListener("click", () => changeMonth(1));

    $("homeCalGrid").addEventListener("click", e => {
        const day = e.target.closest("[data-date]");
        if (!day) return;
        selected = selected === day.dataset.date ? null : day.dataset.date;
        renderCalendar();
        renderTasks();
    });

    $("homeTasks").addEventListener("click", e => {
        if (!e.target.closest("#homeShowAll")) return;
        selected = null;
        renderCalendar();
        renderTasks();
    });

    $("homeDate").textContent =
        `${today.toLocaleString("en-US", { weekday: "long" })}, ` +
        `${today.toLocaleString("en-US", { month: "long" })} ` +
        `${ordinal(today.getDate())}, ${today.getFullYear()}`;

    renderCalendar();
    loadTasks();
    loadStreak();
})();

function fitHome() {
    const page = document.querySelector(".home-page");
    const top = document.querySelector(".home-top");
    const tiles = document.querySelector(".home-tiles");
    const navHeight = document.querySelector(".navbar").offsetHeight;
    const gap = 24;

    // reset before measuring
    [top, tiles].forEach(el => el.removeAttribute("style"));
    page.removeAttribute("style");

    if (window.innerWidth <= 600) return;   // phones use the CSS layout

    const width = document.documentElement.clientWidth - 64;
    const height = window.innerHeight - navHeight - gap * 2;
    const zoom = Math.min(width / top.offsetWidth, height / (top.offsetHeight + gap + 160));
    const tileHeight = height / zoom - top.offsetHeight - gap;

    page.style.maxWidth = "none";
    page.style.setProperty("margin", "0 auto", "important");
    page.style.paddingTop = `${navHeight + gap}px`;
    tiles.style.margin = `${gap}px auto 0`;
    tiles.style.width = `${top.offsetWidth}px`;
    tiles.style.height = `${Math.floor(tileHeight)}px`;
    top.style.zoom = zoom;
    tiles.style.zoom = zoom;
}

window.addEventListener("resize", fitHome);
window.addEventListener("load", fitHome);
document.fonts.ready.then(fitHome);
fitHome();
