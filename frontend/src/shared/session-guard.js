(() => {
    const LOGIN_PAGE = "/frontend/src/authentication/login.html";
    let shown = false;

    // Returns a message if the user needs to log in, otherwise null
    function sessionProblem() {
        const token = localStorage.getItem("token");
        if (!token) return "Please log in to continue.";

        try {
            const payload = JSON.parse(
                atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
            );
            if (payload.exp && Date.now() >= payload.exp * 1000) {
                return "Your session has timed out. Please log in again.";
            }
        } catch {
            return "Please log in to continue.";
        }
        return null;
    }

    function showPopup(message) {
        if (shown) return;
        shown = true;
        localStorage.removeItem("token");

        const overlay = document.createElement("div");
        overlay.setAttribute("role", "alertdialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.style.cssText =
            "position:fixed;inset:0;z-index:5000;display:flex;align-items:center;" +
            "justify-content:center;padding:20px;background:rgba(10,12,35,0.8);";

        overlay.innerHTML = `
            <div style="background:#343d6e;color:#fff;border-radius:20px;padding:32px;
                        max-width:360px;text-align:center;font-family:Lora,serif;">
                <h2>✦ Hold on ✦</h2>
                <p>${message}</p>
                <button type="button" style="background:#ffc46b;color:#232a52;border:0;
                        border-radius:999px;padding:10px 28px;font-weight:bold;">
                    Go to Login
                </button>
            </div>
        `;

        document.body.appendChild(overlay);

        const button = overlay.querySelector("button");
        button.addEventListener("click", () => window.location.replace(LOGIN_PAGE));
        button.focus();
    }

    function checkSession() {
        const problem = sessionProblem();
        if (problem) showPopup(problem);
    }

    // Catch requests the server rejects
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
        const response = await originalFetch(...args);
        if (response.status === 401) {
            showPopup("Your session has ended. Please log in again.");
        }
        return response;
    };

    checkSession();                    // when the page opens
    setInterval(checkSession, 10000);  // every 10 seconds
    document.addEventListener("visibilitychange", checkSession);
})();