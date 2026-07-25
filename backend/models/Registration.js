const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    attendee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["registered", "checked_in", "cancelled", "no_show"],
      default: "registered",
    },
    checkInTime: { type: Date },
    // Engagement signals collected between registration and event day.
    // These feed directly into the prediction engine (see utils/predictionEngine.js)
    engagement: {
      remindersSent: { type: Number, default: 0 },
      remindersOpened: { type: Number, default: 0 },
      profileViewedEventPage: { type: Number, default: 0 }, // page revisits
      respondedToRSVPCheck: { type: Boolean, default: false },
      daysBetweenRegistrationAndEvent: { type: Number, default: 0 },
    },
    // Per-registration prediction score, calculated after each engagement update
    predictedToAttend: { type: Boolean, default: null },
    attendanceProbability: { type: Number, min: 0, max: 1, default: 0.5 },
  },
  { timestamps: true }
);

registrationSchema.index({ event: 1, attendee: 1 }, { unique: true });

module.exports = mongoose.model("Registration", registrationSchema);
