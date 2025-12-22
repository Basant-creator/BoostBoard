document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // Load all users from localStorage
    const users = JSON.parse(localStorage.getItem("users")) || [];

    // Find user by email and password
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        // Store the current logged-in userId in sessionStorage
        sessionStorage.setItem("currentUserId", user.userId);
        
        alert("Login successful!");
        window.location.href = "../Profile/Profile.html";
    } else {
        alert("Invalid email or password");
        return;
    }
});
