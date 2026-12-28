const express = require("express");
const fs = require("fs");

const router = express.Router();

for (const file of fs.readdirSync(__dirname)) {
  if (file.endsWith(".js") && file !== "index.js") {
    router.use("/" + file.replace(".js", ""), require("./" + file));
  }
}

module.exports = router;