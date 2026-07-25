const express = require("express");
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventForecast,
} = require("../controllers/eventController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.route("/").get(getEvents).post(protect, authorize("organizer", "admin"), createEvent);

router
  .route("/:id")
  .get(getEventById)
  .put(protect, authorize("organizer", "admin"), updateEvent)
  .delete(protect, authorize("organizer", "admin"), deleteEvent);

router.get("/:id/forecast", protect, authorize("organizer", "admin"), getEventForecast);

module.exports = router;
