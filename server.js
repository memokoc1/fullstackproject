require("dotenv").config();
const config = require("./config");
const Database = require("../myproje/db/database");
const app = require("./app");

new Database()
  .connect({ CONNECTION_STRING: config.CONNECTION_STRING })
  .then(() => {
    app.listen(config.PORT, () => {
      console.log(`Sunucu çalışıyor: http://localhost:${config.PORT}`);
    });
  });