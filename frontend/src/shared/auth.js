const token = localStorage.getItem("token");

function requireAuth() {
    if (!token) {
        alert("You must log in first");
        window.location.href = "login.html";
    }
}