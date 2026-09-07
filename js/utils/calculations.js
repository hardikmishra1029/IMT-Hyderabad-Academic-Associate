/**
 * calculations.js - Date, Time, Duration and Status calculations for Academic Aid ERP
 */

export const Calculations = {
  /**
   * Format a date string (YYYY-MM-DD) to a human readable format (e.g., 21 Aug 2026)
   */
  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const date = new Date(year, month, day);
        return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      }
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  },

  /**
   * Format time string (HH:mm in 24h) to 12h AM/PM format (e.g., 10:00 AM)
   */
  formatTime(timeStr) {
    if (!timeStr) return '';
    try {
      const [hStr, mStr] = timeStr.split(':');
      let hour = parseInt(hStr, 10);
      const minute = mStr || '00';
      const ampm = hour >= 12 ? 'PM' : 'AM';
      hour = hour % 12;
      hour = hour ? hour : 12; // 0 becomes 12
      return `${hour}:${minute.padStart(2, '0')} ${ampm}`;
    } catch (e) {
      return timeStr;
    }
  },

  /**
   * Calculate duration in minutes between two HH:mm strings
   */
  calculateDurationMinutes(startTime, endTime) {
    if (!startTime || !endTime) return 0;
    try {
      const [sh, sm] = startTime.split(':').map(Number);
      const [eh, em] = endTime.split(':').map(Number);
      const startMin = sh * 60 + sm;
      const endMin = eh * 60 + em;
      return Math.max(0, endMin - startMin);
    } catch (e) {
      return 0;
    }
  },

  /**
   * Format minutes to human readable string (e.g., "2h 30m" or "45m" or "3 Hours")
   */
  formatMinutes(totalMinutes, verbose = false) {
    if (!totalMinutes || totalMinutes <= 0) return verbose ? '0 Hours' : '0m';
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (verbose) {
      if (hours > 0 && minutes > 0) {
        return `${hours} ${hours === 1 ? 'Hour' : 'Hours'} ${minutes} ${minutes === 1 ? 'Minute' : 'Minutes'}`;
      } else if (hours > 0) {
        return `${hours} ${hours === 1 ? 'Hour' : 'Hours'}`;
      } else {
        return `${minutes} ${minutes === 1 ? 'Minute' : 'Minutes'}`;
      }
    }

    if (hours > 0 && minutes > 0) {
      return `${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${minutes}m`;
    }
  },

  /**
   * Format decimal hours to human readable string (e.g., 2.5 -> "2h 30m")
   */
  formatDecimalHours(hours) {
    if (!hours || isNaN(hours)) return '0h';
    const mins = Math.round(hours * 60);
    return this.formatMinutes(mins);
  },

  /**
   * Calculate total allocation duration in days: (End Date - Start Date + 1)
   */
  calculateAllocationDurationDays(startDateStr, endDateStr) {
    if (!startDateStr || !endDateStr) return 0;
    const start = new Date(startDateStr + 'T00:00:00');
    const end = new Date(endDateStr + 'T00:00:00');
    const diffTime = end.getTime() - start.getTime();
    if (diffTime < 0) return 0;
    return Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  },

  /**
   * Calculate Days Completed for an allocation relative to a given date (defaults to today)
   */
  calculateDaysCompleted(startDateStr, endDateStr, asOfDateStr = null) {
    if (!startDateStr || !endDateStr) return 0;
    const today = asOfDateStr ? new Date(asOfDateStr + 'T00:00:00') : new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDateStr + 'T00:00:00');
    const end = new Date(endDateStr + 'T00:00:00');

    if (today < start) return 0;
    const targetDate = today > end ? end : today;
    const diffTime = targetDate.getTime() - start.getTime();
    return Math.max(0, Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1);
  },

  /**
   * Calculate Days Remaining for an allocation relative to a given date (defaults to today)
   */
  calculateDaysRemaining(startDateStr, endDateStr, asOfDateStr = null) {
    if (!startDateStr || !endDateStr) return 0;
    const today = asOfDateStr ? new Date(asOfDateStr + 'T00:00:00') : new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDateStr + 'T00:00:00');
    const end = new Date(endDateStr + 'T00:00:00');

    if (today > end) return 0;
    if (today < start) {
      return this.calculateAllocationDurationDays(startDateStr, endDateStr);
    }
    const diffTime = end.getTime() - today.getTime();
    return Math.max(0, Math.round(diffTime / (1000 * 60 * 60 * 24)));
  },

  /**
   * Calculate dynamic status of an allocation based on dates and existing status
   */
  determineAllocationStatus(startDateStr, endDateStr, explicitStatus = null, asOfDateStr = null) {
    if (explicitStatus === 'Cancelled') return 'Cancelled';
    if (!startDateStr || !endDateStr) return 'Unknown';

    const today = asOfDateStr ? new Date(asOfDateStr + 'T00:00:00') : new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDateStr + 'T00:00:00');
    const end = new Date(endDateStr + 'T00:00:00');

    if (today < start) return 'Upcoming';
    if (today > end) return 'Completed';
    return 'Active';
  },

  /**
   * Get current date in YYYY-MM-DD format
   */
  getTodayDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * Check if a given date is a weekend (Saturday or Sunday)
   */
  isWeekend(dateStr) {
    if (!dateStr) return false;
    const d = new Date(dateStr + 'T00:00:00');
    const day = d.getDay();
    return day === 0 || day === 6;
  },

  /**
   * Check if a given date matches an institutional holiday
   */
  isHoliday(dateStr, holidays = []) {
    if (!dateStr || !holidays) return null;
    return holidays.find(h => h.date === dateStr) || null;
  }
};
