import { useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useNotifications } from '../contexts/NotificationContext';

// Real-time notifications with aggressive polling when tab is active
export const useRealtimeNotifications = () => {
  const { user } = useUser();
  const { updateAllNotifications } = useNotifications();

  useEffect(() => {
    if (!user?.id) return;

    let interval: NodeJS.Timeout;
    let isVisible = true;

    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
      
      if (isVisible) {
        // When tab becomes visible, immediately update notifications
        updateAllNotifications();
        // Start less frequent polling (every 30 seconds) when tab is active - reduced from 2s
        interval = setInterval(updateAllNotifications, 30000);
      } else {
        // When tab is hidden, stop frequent polling
        clearInterval(interval);
      }
    };

    // Initial setup
    handleVisibilityChange();

    // Listen for visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user?.id, updateAllNotifications]);

  // Also update notifications on mouse movement (user is active)
  useEffect(() => {
    if (!user?.id) return;

    let mouseTimeout: NodeJS.Timeout;
    let lastUpdate = 0;

    const handleMouseMove = () => {
      const now = Date.now();
      // Throttle to once per 30 seconds - reduced from 3s
      if (now - lastUpdate > 30000) {
        clearTimeout(mouseTimeout);
        mouseTimeout = setTimeout(() => {
          updateAllNotifications();
          lastUpdate = Date.now();
        }, 500); // Debounce by 500ms
      }
    };

    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      clearTimeout(mouseTimeout);
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, [user?.id, updateAllNotifications]);
};