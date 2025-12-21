document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const storedEmail = localStorage.getItem("email");
    const storedPassword = localStorage.getItem("password");

    if (storedEmail === email && storedPassword === password) {
        alert("Login successful!");
        window.location.href = "../Profile/Profile.html";
    } else {
        alert("Invalid email or password");
        return;
    }
});
