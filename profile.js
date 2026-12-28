const el = (id) => document.getElementById(id);

if (!getToken()) {
  location.href = "/index.html";
} else {
  loadProfile();
}

async function loadProfile() {
  try {
    const u = await api("/api/users/me");
    el("welcome").textContent = "Merhaba, " + u.first_name;
    el("firstName").value = u.first_name;
    el("lastName").value = u.last_name;
    el("email").value = u.email;
    el("phone").value = u.phone_number;
    if (u.role === "admin") el("adminLink").classList.remove("hidden");
  } catch (err) {
    showMessage(err.message, false);
  }
}

el("profileForm").onsubmit = async (e) => {
  e.preventDefault();

  const body = {
    first_name: el("firstName").value,
    last_name: el("lastName").value,
    email: el("email").value,
    phone_number: el("phone").value
  };

  if (el("password").value) body.password = el("password").value;

  try {
    const user = await api("/api/users/update", "POST", body);
    localStorage.setItem("user", JSON.stringify(user)); 
    el("password").value = "";
    el("welcome").textContent = "Merhaba, " + user.first_name;
    showMessage("Bilgileriniz güncellendi.", true);
  } catch (err) {
    showMessage(err.message, false);
  }
};

el("deleteBtn").onclick = async () => {
  if (!confirm("Hesabınız kalıcı olarak silinecek. Emin misiniz?")) return;
  try {
    await api("/api/users/delete", "POST");
    showMessage("Hesabınız silindi, yönlendiriliyorsunuz...", true);
    setTimeout(logout, 1500);
  } catch (err) {
    showMessage(err.message, false);
  }
};

el("logoutBtn").onclick = logout;