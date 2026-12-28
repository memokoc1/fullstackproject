const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jwt-simple");

const Users = require("../db/models/users");
const Response = require("../lib/response");
const CustomError = require("../lib/error");
const config = require("../config");
const auth = require("../lib/auth")();
const { validateFields, isEmail } = require("../helpers/validation");
const { HTTP_CODES, ROLES } = require("../config/Enumfile");

const router = express.Router();

const publicUser = (u) => ({
  _id: u._id,
  email: u.email,
  first_name: u.first_name,
  last_name: u.last_name,
  phone_number: u.phone_number,
  role: u.role
});



router.post("/register", async (req, res) => {
  try {
    const body = req.body;

    validateFields(body, true);

    const email = body.email.toLowerCase().trim();
    const exists = await Users.findOne({ email });
    if (exists) {
      throw new CustomError(HTTP_CODES.CONFLICT, "Kayıt hatası", "Bu e-posta ile zaten bir hesap var");
    }

    const password = bcrypt.hashSync(body.password, bcrypt.genSaltSync(8));

  
    const role = email === config.ADMIN_EMAIL.toLowerCase() ? ROLES.ADMIN : ROLES.USER;

    await Users.create({
      email,
      password,
      first_name: body.first_name,
      last_name: body.last_name,
      phone_number: body.phone_number,
      role
    });

    console.log(`[KAYIT] ${email} (${role})`);
    res.status(HTTP_CODES.CREATED).json(Response.successResponse({ success: true }, HTTP_CODES.CREATED));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});


router.post("/auth", async (req, res) => {
  try {
    const { email, password } = req.body;


    const wrong = new CustomError(HTTP_CODES.UNAUTHORIZED, "Giriş hatası", "E-posta veya şifre hatalı");

    if (!isEmail(email) || typeof password !== "string") throw wrong;

    const user = await Users.findOne({ email: email.toLowerCase().trim() });
    if (!user) throw wrong;                       
    if (!user.validPassword(password)) throw wrong;


    const payload = {
      id: user._id,
      exp: parseInt(Date.now() / 1000) + config.JWT.EXPIRE_TIME  
    };
    const token = jwt.encode(payload, config.JWT.SECRET);

    console.log(`[GİRİŞ] ${user.email}`);
    res.json(Response.successResponse({ token, user: publicUser(user) }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});



router.use(auth.authenticate());


router.get("/me", async (req, res) => {
  try {

    const user = await Users.findById(req.user.id);
    res.json(Response.successResponse(publicUser(user)));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});


router.post("/update", async (req, res) => {
  try {
    const body = req.body;

  
    validateFields(body, false);


    const updates = {};
    if (body.first_name) updates.first_name = body.first_name;
    if (body.last_name) updates.last_name = body.last_name;
    if (body.phone_number) updates.phone_number = body.phone_number;

    if (body.email) {
      const email = body.email.toLowerCase().trim();
   
      const taken = await Users.findOne({ email, _id: { $ne: req.user.id } });
      if (taken) {
        throw new CustomError(HTTP_CODES.CONFLICT, "Güncelleme hatası", "Bu e-posta başka bir hesapta kullanılıyor");
      }
      updates.email = email;
    }

    if (body.password) {
      updates.password = bcrypt.hashSync(body.password, bcrypt.genSaltSync(8));
    }

    if (Object.keys(updates).length === 0) {
      throw new CustomError(HTTP_CODES.BAD_REQUEST, "Güncelleme hatası", "Güncellenecek bir alan gönderilmedi");
    }

    await Users.updateOne({ _id: req.user.id }, updates);
    const user = await Users.findById(req.user.id);

    console.log(`[GÜNCELLEME] ${user.email}`);
    res.json(Response.successResponse(publicUser(user)));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.post("/delete", async (req, res) => {
  try {

    await Users.deleteOne({ _id: req.user.id });

    console.log(`[HESAP SİLİNDİ] ${req.user.email}`);
    res.json(Response.successResponse({ success: true }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

module.exports = router;