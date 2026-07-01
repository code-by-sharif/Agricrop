import React, { useState } from 'react';
import { useAlerts } from '../../contexts/AlertContext';
import { FiBell, FiAlertTriangle, FiDroplet, FiInfo, FiCheck, FiMail, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import GlassCard from '../../components/common/GlassCard';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';

export default function AlertsPage() {
  const { alerts: notifications = [], unreadCount, markRead, markAllRead } = useAlerts();
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'disease_alert', 'moisture_alert', 'system'

  const handleMarkAllRead = async () => {
    try {
      await markAllRead();
      toast.success('All alerts marked as read.');
    } catch (err) {
      toast.error('Failed to mark all as read.');
    }
  };

  const handleMarkRead = async (id, isRead) => {
    if (isRead) return; // Already read
    try {
      await markRead(id);
      toast.success('Alert marked as read.');
    } catch (err) {
      toast.error('Failed to update alert.');
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === 'all') return true;
    return notif.type === activeTab;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Notification Center</h1>
          <p className="text-sm text-gray-500">
            Monitor real-time system alerts, leaf scan diagnoses anomalies, and soil drought warnings.
          </p>
        </div>
        
        {unreadCount > 0 && (
          <Button variant="secondary" onClick={handleMarkAllRead}>
            <FiCheck className="mr-2" /> Mark all as read
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 overflow-x-auto pb-px">
        {[
          { id: 'all', label: 'All Alerts' },
          { id: 'disease_alert', label: 'Disease Alerts' },
          { id: 'moisture_alert', label: 'Soil Water Alerts' },
          { id: 'system', label: 'System Notifications' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'border-green-600 text-green-700 font-extrabold'
                : 'border-transparent text-gray-500 hover:text-green-700 hover:border-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alerts list */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-4">
          {filteredNotifications.map((notif) => {
            const isCritical = notif.severity === 'critical';
            const isWarning = notif.severity === 'warning';
            
            // Assign icon based on type
            let Icon = FiInfo;
            let iconColor = 'text-blue-600 bg-blue-50';
            
            if (notif.type === 'disease_alert') {
              Icon = FiAlertTriangle;
              iconColor = isCritical ? 'text-red-600 bg-red-50' : 'text-amber-600 bg-amber-50';
            } else if (notif.type === 'moisture_alert') {
              Icon = FiDroplet;
              iconColor = 'text-cyan-600 bg-cyan-50';
            }

            return (
              <div
                key={notif._id}
                onClick={() => handleMarkRead(notif._id, notif.is_read)}
                className={`flex items-start justify-between p-5 border rounded-2xl shadow-sm transition-all duration-200 ${
                  notif.is_read 
                    ? 'bg-white/60 border-gray-100 hover:bg-white/80' 
                    : 'bg-white border-green-200/50 hover:bg-white/90 cursor-pointer hover:border-green-400'
                }`}
              >
                <div className="flex items-start space-x-4">
                  {/* Alert type icon */}
                  <div className={`p-3 rounded-xl border border-gray-100 flex-shrink-0 ${iconColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  {/* Text details */}
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-bold text-gray-800">{notif.title}</h4>
                      {!notif.is_read && <Badge variant="danger">Unread</Badge>}
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed max-w-2xl">{notif.message}</p>
                    <span className="text-[10px] text-gray-400 block pt-1">
                      {new Date(notif.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Mark read button */}
                {!notif.is_read && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMarkRead(notif._id, false);
                    }}
                    className="text-xs text-green-700 font-extrabold hover:text-green-800 p-1.5 hover:bg-green-50 rounded-lg transition"
                  >
                    Mark read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={FiBell}
          title="Notification Center is Empty"
          description={`There are currently no active ${
            activeTab === 'all'
              ? 'alerts'
              : activeTab === 'disease_alert'
              ? 'leaf scan disease alerts'
              : activeTab === 'moisture_alert'
              ? 'drought risk warnings'
              : 'system notices'
          }.`}
        />
      )}
    </div>
  );
}
