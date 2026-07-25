const asyncHandler = require("express-async-handler");
const Event = require("../models/Event");
const Registration = require("../models/Registration");

// @desc    Organizer analytics summary across all their events
// @route   GET /api/dashboard/summary
// @access  Private (organizer)
const getOrganizerSummary = asyncHandler(async (req, res) => {
  const events = await Event.find({ organizer: req.user._id });
  const eventIds = events.map((e) => e._id);

  const registrations = await Registration.find({ event: { $in: eventIds } });

  const totalEvents = events.length;
  const totalRegistrations = registrations.length;
  const totalCheckedIn = registrations.filter((r) => r.status === "checked_in").length;
  const avgPredictedRate =
    events.reduce((sum, e) => sum + (e.stats.predictedAttendanceRate || 0), 0) /
    (totalEvents || 1);

  const upcoming = events
    .filter((e) => e.startDate > new Date())
    .sort((a, b) => a.startDate - b.startDate)
    .slice(0, 5);

  res.json({
    success: true,
    data: {
      totalEvents,
      totalRegistrations,
      totalCheckedIn,
      overallAttendanceRate: totalRegistrations ? Number((totalCheckedIn / totalRegistrations).toFixed(3)) : 0,
      avgPredictedAttendanceRate: Number(avgPredictedRate.toFixed(3)),
      upcomingEvents: upcoming,
    },
  });
});

// @desc    Per-event analytics (registration trend, prediction vs actual)
// @route   GET /api/dashboard/events/:id
// @access  Private (organizer)
const getEventAnalytics = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  const registrations = await Registration.find({ event: event._id });

  const registrationsByDay = {};
  registrations.forEach((r) => {
    const day = r.createdAt.toISOString().slice(0, 10);
    registrationsByDay[day] = (registrationsByDay[day] || 0) + 1;
  });

  const probabilityBuckets = { high: 0, medium: 0, low: 0 };
  registrations.forEach((r) => {
    if (r.attendanceProbability >= 0.7) probabilityBuckets.high += 1;
    else if (r.attendanceProbability >= 0.4) probabilityBuckets.medium += 1;
    else probabilityBuckets.low += 1;
  });

  res.json({
    success: true,
    data: {
      event: {
        title: event.title,
        capacity: event.venue.capacity,
        stats: event.stats,
      },
      registrationsByDay,
      probabilityBuckets,
      totalRegistrations: registrations.length,
      totalCheckedIn: registrations.filter((r) => r.status === "checked_in").length,
    },
  });
});

module.exports = { getOrganizerSummary, getEventAnalytics };
