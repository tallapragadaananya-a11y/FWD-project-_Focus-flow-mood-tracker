// login.js
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');

    // Very basic demo "authentication"
    const DEMO_PASSWORD = "flow123";

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        if (!username || !password) {
            alert("Please fill in both fields");
            return;
        }

        if (password === DEMO_PASSWORD) {
            // Simulate successful login
            localStorage.setItem('focusUser', JSON.stringify({
                username: username || "Guest",
                loggedIn: true,
                loginTime: new Date().toISOString()
            }));

            // Redirect to dashboard
            window.location.href = "index.html";
        } else {
            alert("Incorrect password. Try 'flow123' (demo)");
            passwordInput.value = "";
            passwordInput.focus();
        }
    });

    // Optional: quick links behavior (just placeholders)
    document.getElementById('forgot-password')?.addEventListener('click', (e) => {
        e.preventDefault();
        alert("Password recovery not implemented in demo.\nUse 'flow123' to login.");
    });

    document.getElementById('signup-link')?.addEventListener('click', (e) => {
        e.preventDefault();
        alert("Sign up not implemented yet.\nUse any username + 'flow123' to login.");
    });
});