const CustomError = require("../lib/error");
const { HTTP_CODES, PASS_LENGTH } = require("../config/Enumfile");

const isEmail = (v) => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const isPhone = (v) => typeof v === "string" && /^0\d{10}$/.test(v);

const rules = [
  ["first_name", (v) => typeof v === "string" && v.trim().length >= 2, "Ad en az 2 karakter olmalı"],
  ["last_name", (v) => typeof v === "string" && v.trim().length >= 2, "Soyad en az 2 karakter olmalı"],
  ["email", isEmail, "Geçerli bir e-posta girin (örn: ornek@email.com)"],
  ["phone_number", isPhone, "Telefon 11 haneli olmalı ve 0 ile başlamalı (örn: 05551234567)"],
  ["password", (v) => typeof v === "string" && v.length >= PASS_LENGTH, `Şifre en az ${PASS_LENGTH} karakter olmalı`]
];

function validateFields(body, requireAll) {
  for (const [field, check, message] of rules) {
    const value = body[field];

    if (value === undefined || value === "") {
      if (requireAll) {
        throw new CustomError(HTTP_CODES.BAD_REQUEST, "Doğrulama hatası", "Tüm alanlar doldurulmalıdır");
      }
      continue; 
    }

    if (!check(value)) {
      throw new CustomError(HTTP_CODES.BAD_REQUEST, "Doğrulama hatası", message);
    }
  }
}

module.exports = { validateFields, isEmail };