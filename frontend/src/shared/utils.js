const API_BASE = "http://localhost:3000";

function clearMessages() {
    document.getElementById('auth-error').textContent = '';
    document.getElementById('auth-success').textContent = '';
}

function setError(msg) {
    const el = document.getElementById('auth-error');
    if(!el) {
        console.warn("auth-error element not found");
        return;
    }
    el.textContent = msg;
}

function setSuccess(msg) {
    const el = document.getElementById('auth-success');
    if(!el) {
        console.warn("auth-success element not found");
        return
    }
    el.textContent = msg;
}

function resolveImage(path, fallback) {
    if (!path) return fallback;
    if (/^(https?:|data:)/.test(path)) return path;
    return API_BASE + path;
}