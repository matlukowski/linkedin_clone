import React from 'react';

interface NotificationBadgeProps {
  count: number;
  className?: string;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({ count, className = '' }) => {
  if (count === 0) return null;

  return (
    <div className={`absolute -top-1 -right-1 ${className}`}>
      <div className="bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 border-2 border-white">
        {count > 99 ? '99+' : count}
      </div>
    </div>
  );
};

export default NotificationBadge;