const mongoose = require("mongoose");

let instance = null;

class Database {
  constructor() {
    if (!instance) {
      this.mongoConnection = null;
      instance = this;
    }
    return instance;
  }

  async connect(options) {
    try {
      console.log("DB CONNECTING...");
      this.mongoConnection = await mongoose.connect(options.CONNECTION_STRING);
      console.log("DB CONNECTED.");
    } catch (err) {
      console.error(err);
      process.exit(1); 
    }
  }
}

module.exports = Database;