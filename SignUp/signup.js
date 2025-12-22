document.getElementById('RegistrationForm').addEventListener("submit", function(event){
event.preventDefault();

var username = document.getElementById("username").value;
var email = document.getElementById("email").value;
var password = document.getElementById("password").value;

// Load all users from localStorage
let users = JSON.parse(localStorage.getItem("users")) || [];

// Check if email or username already exists
const emailExists = users.some(user => user.email === email);
const usernameExists = users.some(user => user.username === username);

if(emailExists){
    alert("Email already registered. Please use a different email.");
    return;
} else if(usernameExists){
    alert("Username already taken. Please choose a different username.");
    return;
}

// Generate a unique userId
const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Create new user object
const newUser = {
    userId: userId,
    username: username,
    email: email,
    password: password,
    registeredAt: new Date().toISOString()
};

// Add new user to users array
users.push(newUser);

// Keep only the 10 most recent users (remove oldest if exceeds 10)
if(users.length > 10){
    users = users.slice(-10);
}

// Save updated users array to localStorage
localStorage.setItem("users", JSON.stringify(users));

alert("Registration successful!");

window.location.href = "../Profile/profile.html";
});