const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      console.error(
        "MongoDB connection error: missing MONGO_URI. Set MONGO_URI in backend/.env (MongoDB Atlas connection string)."
      );
      process.exit(1);
    }

    // Allow real Atlas credentials; only block obviously-unset placeholders.
    // (Some templates use <username>/<password> while others use different tokens.)
    // NOTE: we intentionally do NOT block template-looking strings here,
    // because some environments set actual credentials that may not match
    // this exact placeholder format. If credentials are wrong, the
    // mongoose.connect() below will report the precise error.



    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
