(() => {
    const API = "http://localhost:3000/api";
    const DEFAULT_PFP = "/frontend/images/default-pfp.png";
    const DEFAULT_BANNER = "/frontend/images/default-banner.jpg";
    const POLL_MS = 30000;

    let allFriends = [];
    let showAllFriends = false;

    /*---- HELPERS ----*/
    const $ = id => document.getElementById(id);

    function authHeaders(json = false) {
        const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
        if (json) headers["Content-Type"] = "application/json";
        return headers;
    }

    function esc(value) {
        const div = document.createElement("div");
        div.textContent = value ?? "";
        return div.innerHTML;
    }

    function img(path) {
        return typeof resolveImage === "function"
            ? resolveImage(path, DEFAULT_PFP)
            : (path || DEFAULT_PFP);
    }

    function showMessage(el, text, isError) {
        if (!el) return;
        el.textContent = text || "";
        el.classList.remove("msg-error", "msg-success");
        if (text) el.classList.add(isError ? "msg-error" : "msg-success");
    }

    async function readJson(response) {
        try { return await response.json(); } catch { return {}; }
    }

    document.addEventListener("DOMContentLoaded", () => {
        loadProfile();
        loadRequestCount();
        loadProgress();
        setInterval(loadRequestCount, POLL_MS);

        document.addEventListener("visibilitychange", () => {
            if (!document.hidden) loadRequestCount();
        });

        $("receiverId")?.addEventListener("keydown", e => {
            if (e.key === "Enter") sendFriendRequest();
        });

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") closeModal();
        });
    });

    /*---- PROFILE ----*/
    async function loadProfile() {
        try {
            const response = await fetch(`${API}/profile`, { headers: authHeaders() });
            if (!response.ok) throw new Error(`Profile request failed (${response.status})`);
            renderProfile(await readJson(response));
        } catch (error) {
            console.error(error);
        }
    }

    function renderProfile(data) {
        const {user} = data;

        $("fullName").textContent = `${user.first_name} ${user.last_name}`;
        $("schoolName").textContent = user.school_name || "";
        $("classification").textContent = user.classification || "";
        $("bio").textContent = user.bio || "";

        const profileImage = img(user.profile_picture);
        $("profilePicture").src = profileImage;

        const DEFAULT_BANNER = "/frontend/images/default-banner.png";

        function bannerSrc(path) {
            if (!path) return DEFAULT_BANNER;
            if (/^(\/frontend\/|https?:|data:)/.test(path)) return path; // preset or full URL
            return typeof resolveImage === "function" ? resolveImage(path, DEFAULT_BANNER) : path;
        }

        // in renderProfile:
        $("profileBanner").src = bannerSrc(user.profile_banner);

        if ($("userIdDisplay")) $("userIdDisplay").textContent = user.id;
        if ($("userNameDisplay")) $("userNameDisplay").textContent = user.username;

        buildActivityGrid();
        buildStudyBreakdown();

        allFriends = data.friends || [];
        renderFriends();
    }

    /*---- FRIEND"S LIST ----*/
    function renderFriends() {
        const list = $("friendsList");
        const viewAll = $("viewAllFriends");
        const maxVisible = window.innerWidth < 768 ? 2 : 4;

        const visible = showAllFriends ? allFriends : allFriends.slice(0, maxVisible);

        const friendsHtml = visible.map(friend => `
            <div class="friend">
                <img src="${esc(img(friend.profile_picture))}" alt="">
                <span class="friend-name">${esc(friend.first_name)}</span>
            </div>
        `).join("");

        list.innerHTML = friendsHtml + `
            <div class="add-friend-card">
                <button id="addFriendBtn" aria-label="Add friends">
                    <i class="bi bi-plus-lg"></i>
                </button>
                <span>Add Friends</span>
            </div>
        `;

        viewAll.hidden = allFriends.length <= maxVisible;
        viewAll.textContent = showAllFriends ? "Show Less" : "View All";
        list.classList.toggle("wrap", showAllFriends);
    }

    /*---- FRIEND REQUEST MODAL ----*/
    function openModal(tab = "find") {
        $("friendsModal").classList.remove("hidden");
        showMessage($("sendRequestMessage"), "");
        showMessage($("requestsMessage"), "");
        switchTab(tab);
    }

    function closeModal() {
        $("friendsModal")?.classList.add("hidden");
    }

    function switchTab(tab) {
        const isFind = tab === "find";

        $("findFriendsTab").classList.toggle("active", isFind);
        $("friendRequestsTab").classList.toggle("active", !isFind);
        $("findFriendsContent").classList.toggle("hidden", !isFind);
        $("friendRequestsContent").classList.toggle("hidden", isFind);

        if (!isFind) loadFriendRequests();
    }

    async function sendFriendRequest() {
        const input = $("receiverId");
        const message = $("sendRequestMessage");
        const identifier = input.value.trim();

        if (!identifier) {
            showMessage(message, "Enter a username or user ID.", true);
            return;
        }

        try {
            const response = await fetch(`${API}/friends/request`, {
                method: "POST",
                headers: authHeaders(true),
                body: JSON.stringify({ identifier })
            });

            const data = await readJson(response);

            if (!response.ok) {
                showMessage(message, data.error || "Something went wrong.", true);
                return;
            }

            showMessage(message, data.message, false);
            input.value = "";
        } catch (err) {
            console.error(err);
            showMessage(message, "Could not reach the server.", true);
        }
    }

    function updateBadges(total) {
        const bell = $("notificationBadge");
        const tab = $("requestsTabBadge");

        [bell, tab].forEach(badge => {
            if (!badge) return;
            badge.textContent = total > 9 ? "9+" : total;
            badge.hidden = total === 0;
        });
    }

    async function loadRequestCount() {
        try {
            const response = await fetch(`${API}/friends/request-count`, {
                headers: authHeaders()
            });
            if (!response.ok) return;
            const { total } = await readJson(response);
            updateBadges(total);
        } catch (err) {
            console.error(err);
        }
    }

    async function loadFriendRequests() {
        const container = $("requestsList");
        if (!container) return;

        try {
            const response = await fetch(`${API}/friends/requests`, {
                headers: authHeaders()
            });

            if (!response.ok) throw new Error("Failed to load requests");

            const requests = await readJson(response);
            updateBadges(requests.length);

            if (!requests.length) {
                container.innerHTML = `<p class="empty-requests">No pending friend requests.</p>`;
                return;
            }

            container.innerHTML = requests.map(r => `
                <div class="request-card">
                    <div class="request-user">
                        <img src="${esc(img(r.profile_picture))}" alt="">
                        <div>
                            <strong>${esc(r.first_name)} ${esc(r.last_name)}</strong>
                            <small>@${esc(r.username)}</small>
                        </div>
                    </div>
                    <div class="request-actions">
                        <button class="req-btn" data-action="accept" data-id="${r.id}">Accept</button>
                        <button class="req-btn decline" data-action="decline" data-id="${r.id}">Decline</button>
                    </div>
                </div>
            `).join("");
        } catch (error) {
            console.error(error);
            container.innerHTML = `<p class="empty-requests">Could not load requests.</p>`;
        }
    }

    async function respondToRequest(requestId, action) {
        const message = $("requestsMessage");

        try {
            const response = await fetch(`${API}/friends/${action}/${requestId}`, {
                method: "POST",
                headers: authHeaders()
            });
            const data = await readJson(response);

            if (!response.ok) {
                showMessage(message, data.error || "Something went wrong.", true);
            } else {
                showMessage(message, data.message, false);
            }

            await loadFriendRequests();
            if (action === "accept" && response.ok) await loadProfile();
        } catch (error) {
            console.error(error);
            showMessage(message, "Could not reach the server.", true);
        }
    }

    /*---- CLICK HANDLING ----*/
    document.addEventListener("click", e => {
        const t = e.target;

        if (t.closest("#addFriendBtn")) return openModal("find");
        if (t.closest("#notificationBtn")) return openModal("requests");
        if (t.closest("#closeFriendsModal") || t.id === "friendsModal") return closeModal();
        if (t.closest("#findFriendsTab")) return switchTab("find");
        if (t.closest("#friendRequestsTab")) return switchTab("requests");
        if (t.closest("#sendFriendRequestBtn")) return sendFriendRequest();

        if (t.closest("#viewAllFriends")) {
            showAllFriends = !showAllFriends;
            return renderFriends();
        }

        const actionBtn = t.closest("[data-action]");
        if (actionBtn) {
            respondToRequest(actionBtn.dataset.id, actionBtn.dataset.action);
        }
    });

    $("editProfileBtn")?.addEventListener("click", () => {
        window.location.href = "../profile/edit-profile.html";
    });

    window.addEventListener("resize", () => {
        if (allFriends.length) renderFriends();
    });

    /* ---------- placeholder sections (unchanged) ---------- */

    function buildActivityGrid() {
        const grid = $("activityGrid");
        if (!grid) return;
        grid.innerHTML = "";
        for (let i = 0; i < 35; i++) {
            const square = document.createElement("div");
            square.classList.add("activity-cell");
            if (Math.random() > 0.4) square.classList.add("active");
            grid.appendChild(square);
        }
    }

    function buildStudyBreakdown() {
        const container = $("studyBreakdown");
        if (!container) return;

        const modes = [
            { name: "Flashcards", percent: 90 },
            { name: "Multiple Choice", percent: 70 },
            { name: "Match It", percent: 45 },
            { name: "Pomodoro", percent: 30 }
        ];

        container.innerHTML = modes.map(mode => `
            <div class="breakdown-item">
                <div class="breakdown-label">${mode.name}</div>
                <div class="breakdown-bar">
                    <div class="breakdown-fill" style="width:${mode.percent}%"></div>
                </div>
            </div>
        `).join("");
    }

    function renderWeekStars(week) {
        const container = $("weekStars");
        if (!container) return;

        const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const today = new Date().getDay();

        container.innerHTML = labels.map((label, i) => `
            <div class="week-day ${i === today ? "today" : ""}">
                <small>${label}</small>
                <span class="star ${week[i] ? "active" : ""}">${week[i] ? "★" : "☆"}</span>
            </div>
        `).join("");
    }

    /*---- MY PROGRESS ----*/
    async function loadProgress() {
        try {
            const response = await fetch(`${API}/profile/progress`, { headers: authHeaders() });
            if (!response.ok) throw new Error(`Progress request failed (${response.status})`);
            renderProgress(await readJson(response));
        } catch (error) {
            console.error(error);
        }
    }

    function activityLabel(type) {
        return String(type)
            .split("_")
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
    }

    function formatMinutes(mins) {
        if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"}`;
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return m ? `${h} hr ${m} min` : `${h} hr`;
    }

    function renderProgress(p) {
        $("streakNumber").textContent = p.streak;
        renderWeekStars(p.weekActivity);

        $("reviewMonth").textContent = p.monthName;
        $("monthTotal").textContent = formatMinutes(p.totalMinutes);

        const pct = (p.studiedDays / p.daysInMonth) * 100;
        const ring = document.querySelector(".review-ring");
        if (ring) {
            ring.style.border = "none";
            ring.style.background =
                `conic-gradient(#ffc46b ${pct}%, rgba(255, 255, 255, 0.18) 0)`;
            ring.title = `Studied ${p.studiedDays} of ${p.daysInMonth} days`;
        }

        const bars = $("progressBars");
        if (!p.breakdown.length) {
            bars.innerHTML = `<p class="empty-progress">No study sessions yet this month.</p>`;
            return;
        }

        bars.innerHTML = p.breakdown.map(item => `
            <div class="progress-item">
                <div class="progress-label">
                    <span>${esc(activityLabel(item.type))}</span>
                    <small>${formatMinutes(item.minutes)}</small>
                </div>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${item.percent}%"></div>
                </div>
            </div>
        `).join("");
    }
})();

