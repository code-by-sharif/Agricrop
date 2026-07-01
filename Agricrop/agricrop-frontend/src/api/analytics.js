import client from './client';

// ── Dashboard & Analytics ───────────────────────────────────────────

/**
 * Fetch high-level dashboard statistics (total scans, farms, etc.).
 *
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getDashboardStats = () => client.get('/analytics/dashboard');

/**
 * Fetch disease distribution data for charts.
 *
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getDiseaseDistribution = () =>
  client.get('/analytics/disease-distribution');

/**
 * Fetch historical moisture trend data.
 *
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getMoistureTrends = () =>
  client.get('/analytics/moisture-trends');

/**
 * Fetch overall farm health scores.
 *
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getFarmHealth = () => client.get('/analytics/farm-health');

/**
 * Fetch disease outbreak reports, optionally filtered.
 *
 * @param {Object} [filters={}] - Query parameters (e.g. { disease, severity, startDate, endDate }).
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getOutbreaks = (filters = {}) =>
  client.get('/analytics/outbreaks', { params: filters });

/**
 * Fetch geo-coded data points for the disease heatmap.
 *
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getHeatmapData = (filters = {}) =>
  client.get('/analytics/heatmap', { params: filters });

// ── Alerts ──────────────────────────────────────────────────────────

/**
 * Fetch all alerts for the authenticated user.
 *
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getAlerts = () => client.get('/alerts');

/**
 * Mark a single alert as read.
 *
 * @param {string} id - Alert document ID.
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const markAlertRead = (id) => client.put(`/alerts/${id}/read`);

/**
 * Mark every unread alert as read.
 *
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const markAllAlertsRead = () => client.put('/alerts/read-all');

/**
 * Get the count of unread alerts.
 *
 * @returns {Promise<import('axios').AxiosResponse>}
 */
export const getUnreadCount = () => client.get('/alerts/unread-count');
