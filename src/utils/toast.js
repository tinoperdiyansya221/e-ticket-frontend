// Toast utility functions that work with the existing ToastContext
// This is a simple wrapper to provide a consistent API

let toastContext = null;

// Function to set the toast context (called from components that have access to useToast)
export const setToastContext = (context) => {
  toastContext = context;
};

/**
 * Show toast notification
 * @param {string} message - The message to display
 * @param {string} type - The type of toast ('success', 'error', 'warning', 'info')
 * @param {number} duration - Duration in milliseconds
 */
export const showToast = (message, type = "info", duration = 4000) => {
  if (!toastContext) {
    // Fallback to console if toast context is not available
    console.log(`[${type.toUpperCase()}] ${message}`);
    return;
  }

  switch (type) {
    case "success":
      return toastContext.showSuccess(message, duration);
    case "error":
      return toastContext.showError(message, duration);
    case "warning":
      return toastContext.showWarning(message, duration);
    case "info":
    default:
      return toastContext.showInfo(message, duration);
  }
};

export default {
  showToast,
  setToastContext,
};
