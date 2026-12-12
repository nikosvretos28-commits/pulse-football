'use strict';

// Alerts stay off until the user approves separate definitions and delivery rules.
// This module intentionally contains no thresholds and sends no notifications.
const ALERTS_ENABLED = false;
function getAlertPolicy() {
  return { enabled: ALERTS_ENABLED, definitions: [], delivery: 'disabled', thresholds: 'not_configured' };
}
module.exports = { ALERTS_ENABLED, getAlertPolicy };
