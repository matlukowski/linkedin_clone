// Utility functions to trigger immediate notification updates

export const triggerNewMessageNotification = () => {
  window.dispatchEvent(new CustomEvent('newMessage'));
};

export const triggerNewConnectionRequestNotification = () => {
  window.dispatchEvent(new CustomEvent('newConnectionRequest'));
};

// Simulate receiving a new message (for demo purposes)
export const simulateNewMessage = () => {
  triggerNewMessageNotification();
};

// Simulate receiving a new connection request (for demo purposes)
export const simulateNewConnectionRequest = () => {
  triggerNewConnectionRequestNotification();
};