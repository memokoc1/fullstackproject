const express = require("express");
const mongoose = require("mongoose");

const Users = require("../db/models/users");
const Response = require("../lib/response");
const CustomError = require("../lib/error");
const auth = require("../lib/auth")();
const { HTTP_CODES } = require("../config/Enumfile");

const router = express.Router();


router.use(auth.authenticate(), auth.checkAdmin());


router.get("/users", async (req, res) => {
  try {
   
    const users = await Users.find({}, { password: 0 }).sort({ created_at: -1 });
    res.json(Response.successResponse(users));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});


router.post("/delete", async (req, res) => {
  try {
    const { _id } = req.body;

    if (!mongoose.isValidObjectId(_id)) {
      throw new CustomError(HTTP_CODES.BAD_REQUEST, "Doğrulama hatası", "Geçerli bir kullanıcı _id gönderilmeli");
    }
    if (_id === req.user.id) {
      throw new CustomError(HTTP_CODES.BAD_REQUEST, "İşlem hatası", "Kendi hesabınızı buradan silemezsiniz");
    }

    const result = await Users.deleteOne({ _id });
    if (result.deletedCount === 0) {
      throw new CustomError(HTTP_CODES.NOT_FOUND, "Bulunamadı", "Bu kullanıcı bulunamadı");
    }

    console.log(`[ADMİN SİLDİ] ${_id} (silen: ${req.user.email})`);
    res.json(Response.successResponse({ success: true }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

module.exports = router;