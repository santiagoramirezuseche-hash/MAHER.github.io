 // Alternar entre login y registro
function toggleForm() {
  document.getElementById("login-box").classList.toggle("hidden");
  document.getElementById("register-box").classList.toggle("hidden");
  document.getElementById("messageBox").style.display = "none";
}

// Mostrar mensajes
function showMessage(text, color) {
  const msg = document.getElementById("messageBox");
  msg.textContent = text;
  msg.style.background = color;
  msg.style.display = "block";
}

// Validar campos de texto (no permitir números)
function validateTextInput(inputId, fieldName) {
  const input = document.getElementById(inputId);
  input.addEventListener("input", function () {
    if (/\d/.test(this.value)) {
      this.value = this.value.replace(/\d/g, ""); // elimina números
      showMessage(`⚠️ Error: solo se permiten letras en ${fieldName}.`, "rgba(255, 0, 0, 0.6)");
    }
  });
}

// Aplica la validación en nombres y apellidos
validateTextInput("firstName", "nombres");
validateTextInput("lastName", "apellidos");

// Validar inicio de sesión
document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (email !== "" && password !== "") {
    showMessage("✅ Inicio de sesión exitoso", "rgba(0, 128, 0, 0.6)");
  } else {
    showMessage("⚠️ Por favor completa todos los campos", "rgba(255, 0, 0, 0.6)");
  }
});

// Validar registro
document.getElementById("registerForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const nombre = document.getElementById("firstName").value.trim();
  const apellido = document.getElementById("lastName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value.trim();

  if (nombre !== "" && apellido !== "" && email !== "" && password.length >= 6) {
    showMessage("✅ Registro exitoso", "rgba(0, 128, 0, 0.6)");
  } else {
    showMessage(
      "⚠️ Todos los campos son obligatorios y la contraseña debe tener al menos 6 caracteres",
      "rgba(255, 0, 0, 0.6)"
    );
  }
});

// Menú desplegable (hamburguesa)
document.getElementById("menu-toggle").addEventListener("click", function () {
  document.getElementById("menu").classList.toggle("active");
});
