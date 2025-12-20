document.getElementById('RegistrationForm').addEventListener("submit", function(event){
event.preventDefault();

var username = document.getElementById("username").value;
var email = document.getElementById("email").value;
var password = document.getElementById("password").value;
if(localStorage.getItem("email") === email){
    alert("Email already registered. Please use a different email.");
    return;
}else if(localStorage.getItem("username") === username){
    alert("Username already taken. Please choose a different username.");
    return;
}
localStorage.setItem("username", username);
localStorage.setItem("email", email);
localStorage.setItem("password", password);
alert("Registration successful!");

window.location.href = "../Profile/profile.html";
});