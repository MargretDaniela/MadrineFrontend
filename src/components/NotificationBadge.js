// components/NotificationBadge.js
import React from 'react';
import '../styles/notificationbadge.css';

const NotificationBadge = ({ count }) => {
  // Don't show the badge if count is 0 or undefined
  if (!count || count === 0) return null;

  return (
    <span className="notification-badge" title={`${count} new`}>
      {count}
    </span>
  );
};

export default NotificationBadge;
