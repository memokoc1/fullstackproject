const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

if (getToken()) goToHome();

function goToHome() {
  const user = getUser();
  location.href = user && user.role === "admin" ? "/admin.html" : "/profile.html";
}

document.getElementById("showRegister").onclick = () => {
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");
  showMessage("", true);
  document.getElementById("message").className = "msg"; 
};
document.getElementById("showLogin").onclick = () => {
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
  document.getElementById("message").className = "msg";
};


async function login(email, password) {
  const data = await api("/api/users/auth", "POST", { email, password });
  saveSession(data.token, data.user);
}

// GİRİŞ
loginForm.onsubmit = async (e) => {
  e.preventDefault(); 
  try {
    await login(
      document.getElementById("loginEmail").value,
      document.getElementById("loginPassword").value
    );
    goToHome();
  } catch (err) {
    showMessage(err.message, false);
  }
};

registerForm.onsubmit = async (e) => {
  e.preventDefault();
  const email = document.getElementById("regEmail").value;
  const password = document.getElementById("regPassword").value;

  try {
    await api("/api/users/register", "POST", {
      first_name: document.getElementById("regFirstName").value,
      last_name: document.getElementById("regLastName").value,
      email,
      phone_number: document.getElementById("regPhone").value,
      password
    });

    showMessage("Kayıt oldunuz, sayfaya yönlendiriliyorsunuz...", true);

    await login(email, password);
    setTimeout(goToHome, 1500);
  } catch (err) {
    showMessage(err.message, false);
  }
};