const express = require("express");
const {
  registerForEvent,
  logEngagement,
  checkIn,
  getEventRegistrations,
  getMyRegistrations,
} = require("../controllers/registrationController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/me", protect, getMyRegistrations);
router.get("/event/:eventId", protect, authorize("organizer", "admin"), getEventRegistrations);
router.post("/:eventId", protect, registerForEvent);
router.patch("/:id/engagement", protect, logEngagement);
router.patch("/:id/check-in", protect, authorize("organizer", "admin"), checkIn);

module.exports = router;
