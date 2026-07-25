/**
 * Attendance Prediction Engine
 * ------------------------------------------------------------------
 * A transparent, explainable scoring model (rather than a black-box ML
 * model) is used deliberately for the MVP: with limited historical event
 * data (see Concept Note, Feasibility section) a weighted heuristic is
 * more reliable than a trained classifier, and it is easy for organizers
 * to trust and audit. The weights can later be tuned/replaced by a
 * logistic regression trained on accumulated Registration data once
 * enough historical records exist (see predictionEngine.trainWeights stub).
 */

// Default feature weights - sum to 1.0
const DEFAULT_WEIGHTS = {
  userAttendanceRate: 0.35, // historical reliability of this specific user
  reminderEngagement: 0.25, // did they open reminder emails?
  rsvpConfirmation: 0.2, // did they explicitly confirm?
  pageRevisits: 0.1, // repeated interest signal
  proximityToEvent: 0.1, // registered recently vs. long ago (recency = higher intent)
};

function clamp01(n) {
  return Math.min(1, Math.max(0, n));
}

/**
 * Calculates a 0-1 probability that a specific registrant will attend.
 * @param {Object} params
 * @param {number} params.userAttendanceRate - user's historical attendance rate (0-1)
 * @param {number} params.remindersSent
 * @param {number} params.remindersOpened
 * @param {number} params.pageViews
 * @param {boolean} params.rsvpConfirmed
 * @param {number} params.daysUntilEvent - days between registration and event at time of calc
 * @param {Object} [weights] - override default weights
 */
function calculateAttendanceProbability(params, weights = DEFAULT_WEIGHTS) {
  const {
    userAttendanceRate = 0.5,
    remindersSent = 0,
    remindersOpened = 0,
    pageViews = 0,
    rsvpConfirmed = false,
    daysUntilEvent = 7,
  } = params;

  const reminderScore = remindersSent > 0 ? clamp01(remindersOpened / remindersSent) : 0.5;
  const rsvpScore = rsvpConfirmed ? 1 : 0.3;
  const revisitScore = clamp01(pageViews / 5); // 5+ revisits = max signal
  // Registering close to the event (low daysUntilEvent) suggests strong intent;
  // very long lead time slightly lowers the score (more time to forget/cancel)
  const proximityScore = clamp01(1 - daysUntilEvent / 60);

  const probability =
    weights.userAttendanceRate * clamp01(userAttendanceRate) +
    weights.reminderEngagement * reminderScore +
    weights.rsvpConfirmation * rsvpScore +
    weights.pageRevisits * revisitScore +
    weights.proximityToEvent * proximityScore;

  return Number(clamp01(probability).toFixed(3));
}

/**
 * Aggregates individual registration probabilities into an event-level forecast.
 * @param {Array<{attendanceProbability:number}>} registrations
 * @param {number} venueCapacity
 */
function forecastEventAttendance(registrations, venueCapacity) {
  if (!registrations.length) {
    return { predictedAttendance: 0, predictedAttendanceRate: 0, capacityUtilization: 0 };
  }
  const sumProbability = registrations.reduce((sum, r) => sum + (r.attendanceProbability ?? 0.5), 0);
  const predictedAttendance = Math.round(sumProbability);
  const predictedAttendanceRate = Number((sumProbability / registrations.length).toFixed(3));
  const capacityUtilization = venueCapacity
    ? Number((predictedAttendance / venueCapacity).toFixed(3))
    : 0;

  return { predictedAttendance, predictedAttendanceRate, capacityUtilization };
}

/**
 * Placeholder for a future data-driven approach: once enough completed
 * events with actual check-in outcomes exist, weights can be refit here
 * (e.g. via logistic regression) instead of using DEFAULT_WEIGHTS.
 */
function trainWeights(historicalRegistrations) {
  // historicalRegistrations: [{ features..., actuallyAttended: bool }]
  // Intentionally left as a documented extension point for the next
  // project iteration (see Concept Note limitations: "restricted access
  // to previous event data" during the 11-week MVP window).
  throw new Error("trainWeights() is a planned extension, not implemented in the MVP.");
}

module.exports = {
  DEFAULT_WEIGHTS,
  calculateAttendanceProbability,
  forecastEventAttendance,
  trainWeights,
};
