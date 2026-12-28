function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}
function getToken() { return localStorage.getItem("token"); }
function getUser() { return JSON.parse(localStorage.getItem("user") || "null"); }

function logout() {
  localStorage.clear();
  location.href = "/index.html";
}

async function api(url, method = "GET", body = null) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && !data) {
      logout();
      throw new Error("Oturum sona erdi, tekrar giriş yapın");
    }
    throw new Error(data?.error?.description || "Bir hata oluştu");
  }
  return data.data;
}

function showMessage(text, ok) {
  const el = document.getElementById("message");
  el.textContent = text;
  el.className = ok ? "msg ok" : "msg error";
}