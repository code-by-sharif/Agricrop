import {
  createContext,
  useState,
  useEffect,
  useContext,
  useCallback,
} from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import * as analyticsApi from '../api/analytics';

/**
 * @typedef {Object} AlertContextValue
 * @property {Array}    alerts           - Full list of user alerts.
 * @property {number}   unreadCount      - Number of unread alerts.
 * @property {Function} fetchAlerts      - Re-fetch all alerts from the API.
 * @property {Function} markRead         - (id) → mark a single alert as read.
 * @property {Function} markAllRead      - () → mark every alert as read.
 * @property {Function} showNotification - (message, type) → display a toast.
 */

const AlertContext = createContext(null);

/** How often (ms) to poll the unread-alert count while authenticated. */
const POLL_INTERVAL_MS = 60_000;

/**
 * Provides alert state, polling, and toast helpers to the component tree.
 *
 * Alerts are fetched on mount when the user is authenticated, and the
 * unread count is polled every 60 seconds so the UI badge stays current.
 */
export const AlertProvider = ({ children }) => {
  const { user } = useAuth();

  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // ── Fetch helpers ────────────────────────────────────────────────
  const fetchAlerts = useCallback(async () => {
    try {
      const response = await analyticsApi.getAlerts();
      setAlerts(response.data.data || response.data.alerts || []);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await analyticsApi.getUnreadCount();
      const count = response.data.data?.unread_count ?? response.data.count ?? 0;
      setUnreadCount(count);
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  }, []);

  // ── Mark as read ─────────────────────────────────────────────────
  const markRead = useCallback(
    async (id) => {
      try {
        await analyticsApi.markAlertRead(id);
        setAlerts((prev) =>
          prev.map((a) => (a._id === id ? { ...a, is_read: true } : a)),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (err) {
        console.error('Failed to mark alert as read:', err);
      }
    },
    [],
  );

  const markAllRead = useCallback(async () => {
    try {
      await analyticsApi.markAllAlertsRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all alerts as read:', err);
    }
  }, []);

  // ── Toast wrapper ────────────────────────────────────────────────
  /**
   * Display a toast notification.
   *
   * @param {string} message - Text to display.
   * @param {'success'|'error'|'info'|'warning'} [type='info'] - Toast variant.
   */
  const showNotification = useCallback((message, type = 'info') => {
    switch (type) {
      case 'success':
        toast.success(message);
        break;
      case 'error':
        toast.error(message);
        break;
      case 'warning':
        toast(message, { icon: '⚠️' });
        break;
      case 'info':
      default:
        toast(message, { icon: 'ℹ️' });
        break;
    }
  }, []);

  // ── Initial fetch when user authenticates ────────────────────────
  useEffect(() => {
    if (user) {
      fetchAlerts();
      fetchUnreadCount();
    } else {
      // Reset on logout
      setAlerts([]);
      setUnreadCount(0);
    }
  }, [user, fetchAlerts, fetchUnreadCount]);

  // ── Poll unread count ────────────────────────────────────────────
  useEffect(() => {
    if (!user) return undefined;

    const intervalId = setInterval(fetchUnreadCount, POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [user, fetchUnreadCount]);

  const value = {
    alerts,
    unreadCount,
    fetchAlerts,
    markRead,
    markAllRead,
    showNotification,
  };

  return (
    <AlertContext.Provider value={value}>{children}</AlertContext.Provider>
  );
};

/**
 * Convenience hook to consume the AlertContext.
 *
 * @returns {AlertContextValue}
 */
export const useAlerts = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlerts must be used within an <AlertProvider>');
  }
  return context;
};

export default AlertContext;
