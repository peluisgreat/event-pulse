const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ["concert", "conference", "university", "religious", "exhibition", "other"],
      default: "other",
    },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    venue: {
      name: { type: String, required: true },
      address: String,
      capacity: { type: Number, required: true, min: 1 },
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    registrationDeadline: { type: Date },
    coverImage: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "published", "completed", "cancelled"],
      default: "published",
    },
    // Cached figures kept in sync via post-save hooks in the registration controller
    stats: {
      totalRegistered: { type: Number, default: 0 },
      totalAttended: { type: Number, default: 0 },
      predictedAttendance: { type: Number, default: 0 },
      predictedAttendanceRate: { type: Number, default: 0 },
      lastPredictedAt: { type: Date },
    },
  },
  { timestamps: true }
);

eventSchema.index({ organizer: 1, startDate: -1 });
eventSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Event", eventSchema);
