const asyncHandler = require("express-async-handler");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const User = require("../models/User");
const { calculateAttendanceProbability } = require("../utils/predictionEngine");

async function recalcProbability(registration) {
  const attendee = await User.findById(registration.attendee);
  const probability = calculateAttendanceProbability({
    userAttendanceRate: attendee?.attendanceRate ?? 0.5,
    remindersSent: registration.engagement.remindersSent,
    remindersOpened: registration.engagement.remindersOpened,
    pageViews: registration.engagement.profileViewedEventPage,
    rsvpConfirmed: registration.engagement.respondedToRSVPCheck,
    daysUntilEvent: registration.engagement.daysBetweenRegistrationAndEvent,
  });
  registration.attendanceProbability = probability;
  registration.predictedToAttend = probability >= 0.5;
  await registration.save();
  return registration;
}

// @desc    Register the logged-in user for an event
// @route   POST /api/registrations/:eventId
// @access  Private
const registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  const existing = await Registration.findOne({ event: event._id, attendee: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error("You are already registered for this event");
  }

  if (event.stats.totalRegistered >= event.venue.capacity) {
    res.status(400);
    throw new Error("This event has reached full capacity");
  }

  const daysUntilEvent = Math.max(
    0,
    Math.ceil((event.startDate - Date.now()) / (1000 * 60 * 60 * 24))
  );

  let registration = await Registration.create({
    event: event._id,
    attendee: req.user._id,
    engagement: { daysBetweenRegistrationAndEvent: daysUntilEvent },
  });

  registration = await recalcProbability(registration);

  event.stats.totalRegistered += 1;
  await event.save();

  await User.findByIdAndUpdate(req.user._id, {
    $inc: { "engagementHistory.eventsRegistered": 1 },
  });

  res.status(201).json({ success: true, data: registration });
});

// @desc    Log an engagement signal (reminder opened, page revisit, RSVP confirmed)
// @route   PATCH /api/registrations/:id/engagement
// @access  Private
const logEngagement = asyncHandler(async (req, res) => {
  const registration = await Registration.findById(req.params.id);
  if (!registration) {
    res.status(404);
    throw new Error("Registration not found");
  }

  const { type } = req.body; // "reminder_sent" | "reminder_opened" | "page_view" | "rsvp_confirmed"
  switch (type) {
    case "reminder_sent":
      registration.engagement.remindersSent += 1;
      break;
    case "reminder_opened":
      registration.engagement.remindersOpened += 1;
      break;
    case "page_view":
      registration.engagement.profileViewedEventPage += 1;
      break;
    case "rsvp_confirmed":
      registration.engagement.respondedToRSVPCheck = true;
      break;
    default:
      res.status(400);
      throw new Error("Unknown engagement type");
  }

  const updated = await recalcProbability(registration);
  res.json({ success: true, data: updated });
});

// @desc    Check in an attendee (marks actual attendance - ground truth for future model tuning)
// @route   PATCH /api/registrations/:id/check-in
// @access  Private (organizer)
const checkIn = asyncHandler(async (req, res) => {
  const registration = await Registration.findById(req.params.id).populate("event");
  if (!registration) {
    res.status(404);
    throw new Error("Registration not found");
  }
  if (registration.event.organizer.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to check in attendees for this event");
  }

  registration.status = "checked_in";
  registration.checkInTime = new Date();
  await registration.save();

  await Event.findByIdAndUpdate(registration.event._id, { $inc: { "stats.totalAttended": 1 } });
  await User.findByIdAndUpdate(registration.attendee, {
    $inc: { "engagementHistory.eventsAttended": 1 },
  });

  res.json({ success: true, data: registration });
});

// @desc    List registrations for an event (organizer view)
// @route   GET /api/registrations/event/:eventId
// @access  Private (organizer)
const getEventRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ event: req.params.eventId })
    .populate("attendee", "name email phone")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: registrations });
});

// @desc    List the logged-in user's own registrations
// @route   GET /api/registrations/me
// @access  Private
const getMyRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ attendee: req.user._id })
    .populate("event")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: registrations });
});

module.exports = {
  registerForEvent,
  logEngagement,
  checkIn,
  getEventRegistrations,
  getMyRegistrations,
};
