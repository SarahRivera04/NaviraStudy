(() => {
    const CHAT_URL = "http://localhost:3000/api/ai/chat";
    const MAX_HISTORY = 12;   // last messages sent so Polaris remembers the conversation
    const GREETING = "Hi! I'm Polaris, your study buddy. What are you working on today?";

    const sendBtn = document.getElementById("send-btn");
    const messageInput = document.getElementById("message-input");
    const chatContainer = document.getElementById("chat-container");

    let history = [];         // [{ role: "user" | "model", text }]
    let sending = false;

    sendBtn.addEventListener("click", sendMessage);
    messageInput.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    });

    /*---- RENDERING ----
       Everything is built with createElement/textContent, never innerHTML,
       so nothing a user or the AI writes can inject HTML into the page. */

    // **bold** -> <strong>, everything else stays plain text
    function appendInline(el, text) {
        text.split(/(\*\*[^*]+\*\*)/g).forEach(part => {
            if (/^\*\*[^*]+\*\*$/.test(part)) {
                const strong = document.createElement("strong");
                strong.textContent = part.slice(2, -2);
                el.appendChild(strong);
            } else if (part) {
                el.appendChild(document.createTextNode(part));
            }
        });
    }

    // blank line = new paragraph, "1." = numbered list, "-" = bullet list
    function renderRich(container, text) {
        let lines = [];
        let list = null;

        const flushParagraph = () => {
            if (!lines.length) return;
            const p = document.createElement("p");
            lines.forEach((line, i) => {
                if (i) p.appendChild(document.createElement("br"));
                appendInline(p, line);
            });
            container.appendChild(p);
            lines = [];
        };

        for (const raw of text.replace(/\r/g, "").split("\n")) {
            const line = raw.trim();

            if (!line) {
                flushParagraph();
                list = null;
                continue;
            }

            const numbered = line.match(/^(\d+)[.)]\s+(.*)/);
            const bullet = line.match(/^[-•]\s+(.*)/);

            if (numbered || bullet) {
                flushParagraph();
                const tag = numbered ? "ol" : "ul";
                if (!list || list.tagName.toLowerCase() !== tag) {
                    list = document.createElement(tag);
                    if (numbered) list.start = Number(numbered[1]);
                    container.appendChild(list);
                }
                const li = document.createElement("li");
                appendInline(li, numbered ? numbered[2] : bullet[1]);
                list.appendChild(li);
            } else {
                list = null;
                lines.push(line);
            }
        }
        flushParagraph();
    }

    function addMessage(sender, text, cls) {
        const div = document.createElement("div");
        div.className = `msg ${cls}`;

        const label = document.createElement("strong");
        label.className = "msg-sender";
        label.textContent = sender;

        const body = document.createElement("section");
        body.className = "msg-body";

        if (cls.includes("bot") && !cls.includes("thinking") && !cls.includes("error")) {
            renderRich(body, text);
        } else {
            body.textContent = text;
        }

        div.append(label, body);
        chatContainer.appendChild(div);
        chatContainer.scrollTop = chatContainer.scrollHeight;
        return div;
    }

    function setSending(value) {
        sending = value;
        sendBtn.disabled = value;
        messageInput.disabled = value;
    }

    /*---- CHAT ----*/
    async function sendMessage() {
        const message = messageInput.value.trim();
        if (!message || sending) return;

        addMessage("You", message, "user");
        messageInput.value = "";
        setSending(true);
        const thinking = addMessage("Polaris", "Thinking...", "bot thinking");

        try {
            const res = await fetch(CHAT_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({ message, history: history.slice(-MAX_HISTORY) })
            });

            const data = await res.json().catch(() => ({}));

            if (res.status === 401) throw new Error("Your session expired. Please log in again.");
            if (!res.ok || !data.reply) {
                throw new Error(data.reply || data.message || "Polaris is unavailable right now. Please try again in a moment.");
            }

            const reply = data.reply.trim();
            thinking.remove();
            addMessage("Polaris", reply, "bot");
            history.push({ role: "user", text: message }, { role: "model", text: reply });
        } catch (err) {
            console.error("Polaris error:", err);
            thinking.remove();
            addMessage(
                "Polaris",
                err instanceof TypeError ? "Could not reach the server." : err.message,
                "bot error"
            );
        } finally {
            setSending(false);
            messageInput.focus();
        }
    }

    // start with a fresh greeting built the same way as every other message
    chatContainer.innerHTML = "";
    addMessage("Polaris", GREETING, "bot");
})();
