const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    role: {
      type: String,
      enum: ["organizer", "attendee", "admin"],
      default: "attendee",
    },
    phone: { type: String, trim: true },
    // Behavioural signals used as inputs to the attendance prediction engine
    engagementHistory: {
      eventsRegistered: { type: Number, default: 0 },
      eventsAttended: { type: Number, default: 0 },
      emailOpens: { type: Number, default: 0 },
      lastActiveAt: { type: Date, default: Date.now },
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Historical attendance rate for this user - a key predictor input
userSchema.virtual("attendanceRate").get(function () {
  const { eventsRegistered, eventsAttended } = this.engagementHistory;
  if (!eventsRegistered) return 0.5; // neutral prior for new users
  return eventsAttended / eventsRegistered;
});

userSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("User", userSchema);
