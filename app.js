const express = require("express");
const path = require("path");
const auth = require("./lib/auth")();   
const CustomError = require("./lib/error");
const Response = require("./lib/response");

const app = express();


app.disable("x-powered-by");
app.use(express.json());
app.use(auth.initialize());
app.use(express.static(path.join(__dirname, "public")));


app.use("/api", require("./routes"));

app.use((err, req, res, next) => {
  const error = err.type === "entity.parse.failed"
    ? new CustomError(400, "Doğrulama hatası", "Gönderilen JSON bozuk")
    : err;
  const errorResponse = Response.errorResponse(error);
  res.status(errorResponse.code).json(errorResponse);
});

module.exports = app;