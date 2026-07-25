const asyncHandler = require("express-async-handler");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { forecastEventAttendance } = require("../utils/predictionEngine");

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (organizer)
const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create({ ...req.body, organizer: req.user._id });
  res.status(201).json({ success: true, data: event });
});

// @desc    List events (with filters + pagination)
// @route   GET /api/events
// @access  Public
const getEvents = asyncHandler(async (req, res) => {
  const { category, status, search, page = 1, limit = 12, mine } = req.query;
  const query = {};

  if (category) query.category = category;
  if (status) query.status = status;
  if (search) query.$text = { $search: search };
  if (mine === "true") query.organizer = req.user._id;

  const events = await Event.find(query)
    .populate("organizer", "name email")
    .sort({ startDate: 1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Event.countDocuments(query);

  res.json({
    success: true,
    data: events,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate("organizer", "name email");
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  res.json({ success: true, data: event });
});

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (owning organizer)
const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to modify this event");
  }
  Object.assign(event, req.body);
  await event.save();
  res.json({ success: true, data: event });
});

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (owning organizer)
const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to delete this event");
  }
  await Registration.deleteMany({ event: event._id });
  await event.deleteOne();
  res.json({ success: true, message: "Event and its registrations were deleted" });
});

// @desc    Recalculate and return the attendance forecast for an event
// @route   GET /api/events/:id/forecast
// @access  Private (owning organizer)
const getEventForecast = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  const registrations = await Registration.find({
    event: event._id,
    status: { $ne: "cancelled" },
  });

  const forecast = forecastEventAttendance(registrations, event.venue.capacity);

  event.stats.predictedAttendance = forecast.predictedAttendance;
  event.stats.predictedAttendanceRate = forecast.predictedAttendanceRate;
  event.stats.lastPredictedAt = new Date();
  await event.save();

  res.json({ success: true, data: { ...forecast, capacity: event.venue.capacity } });
});

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventForecast,
};
