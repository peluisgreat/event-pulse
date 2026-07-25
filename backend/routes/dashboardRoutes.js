const express = require("express");
const { getOrganizerSummary, getEventAnalytics } = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/summary", protect, authorize("organizer", "admin"), getOrganizerSummary);
router.get("/events/:id", protect, authorize("organizer", "admin"), getEventAnalytics);

module.exports = router;
