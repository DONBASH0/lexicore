document.addEventListener("DOMContentLoaded", function () {

    const currentPage = window.location.pathname;

    // ---------------- REGISTER ----------------
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const username = document.getElementById("username").value;
            const email = document.getElementById("email").value;
            const password = document.getElementById("password").value;

            if (password.length < 8) {
                alert("Password must be at least 8 characters.");
                return;
            }

            const user = { username, email, password };

            localStorage.setItem("lexicoreUser", JSON.stringify(user));
            alert("Account created successfully!");
            registerForm.reset();
        });
    }

    // ---------------- LOGIN ----------------
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const loginEmail = document.getElementById("loginEmail").value;
            const loginPassword = document.getElementById("loginPassword").value;

            const storedUser = JSON.parse(localStorage.getItem("lexicoreUser"));

            if (!storedUser) {
                alert("No account found.");
                return;
            }

            if (
                loginEmail === storedUser.email &&
                loginPassword === storedUser.password
            ) {
                sessionStorage.setItem("lexicoreSession", "active");
sessionStorage.setItem("lexicoreActiveUser", JSON.stringify(storedUser));
                alert("Login successful!");
                window.location.href = "social.html";
            } else {
                alert("Invalid credentials.");
            }
        });
    }

    // ---------------- ROUTE PROTECTION ----------------
    if (currentPage.includes("social.html")) {
        const session = sessionStorage.getItem("lexicoreSession");

        if (!session) {
            alert("Access denied. Please login first.");
            window.location.href = "login.html";
        }
    }
// ---------------- LOGOUT ----------------
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        sessionStorage.removeItem("lexicoreSession");
        alert("You have been logged out.");
        window.location.href = "login.html";
    });
}
// ---------------- SHOW USERNAME ----------------
const welcomeUser = document.getElementById("welcomeUser");
const activeUser = JSON.parse(sessionStorage.getItem("lexicoreActiveUser"));

if (welcomeUser && activeUser) {
    welcomeUser.textContent = "Welcome, " + activeUser.username;
}

// ---------------- CREATE POST ----------------
const postBtn = document.getElementById("postBtn");
const feed = document.getElementById("feed");

if (postBtn && activeUser) {

    // Load existing posts
    let posts = JSON.parse(localStorage.getItem("lexicorePosts")) || [];
    renderPosts(posts);

    postBtn.addEventListener("click", function () {
        const content = document.getElementById("postContent").value.trim();

        if (content === "") {
            alert("Post cannot be empty.");
            return;
        }

        const newPost = {
            username: activeUser.username,
            content: content,
            timestamp: new Date().toLocaleString()
        };

        posts.unshift(newPost);
        localStorage.setItem("lexicorePosts", JSON.stringify(posts));

        document.getElementById("postContent").value = "";
        renderPosts(posts);
    });
}

// ---------------- RENDER POSTS ----------------
function renderPosts(posts) {
    if (!feed) return;

    feed.innerHTML = "";

    posts.forEach(post => {
        const postDiv = document.createElement("div");
        postDiv.classList.add("post");

        postDiv.innerHTML = `
            <h3>@${post.username}</h3>
            <p>${post.content}</p>
            <small>${post.timestamp}</small>
        `;

        feed.appendChild(postDiv);
    });
}

});