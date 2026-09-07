/**
 * validator.js - Business validation rules for Academic Aid ERP
 */

import { Calculations } from './calculations.js';

export const Validator = {
  /**
   * Validate Work Entry Times
   */
  validateWorkTimes(startTime, endTime) {
    if (!startTime) return { valid: false, message: 'Start time is required.' };
    if (!endTime) return { valid: false, message: 'End time is required.' };

    const duration = Calculations.calculateDurationMinutes(startTime, endTime);
    if (duration <= 0) {
      return { valid: false, message: 'End time must be later than Start time. Negative or zero duration is not allowed.' };
    }

    if (duration > 16 * 60) {
      return { valid: false, message: 'Work entry duration exceeds realistic limit (16 hours). Please verify your time range.' };
    }

    return { valid: true, durationMinutes: duration };
  },

  /**
   * Validate Allocation Dates
   */
  validateAllocationDates(startDate, endDate) {
    if (!startDate) return { valid: false, message: 'Allocation Start Date is required.' };
    if (!endDate) return { valid: false, message: 'Allocation End Date is required.' };

    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');

    if (end < start) {
      return { valid: false, message: 'Allocation End Date cannot be earlier than Start Date.' };
    }

    return { valid: true };
  },

  /**
   * Check for overlapping work entries for the same aid on the same date
   */
  checkWorkTimeOverlap(existingEntries, newEntry, ignoreEntryId = null) {
    const newStart = this._timeToMinutes(newEntry.startTime);
    const newEnd = this._timeToMinutes(newEntry.endTime);

    for (const entry of existingEntries) {
      if (ignoreEntryId && entry.id === ignoreEntryId) continue;
      if (entry.date !== newEntry.date) continue;

      const existingStart = this._timeToMinutes(entry.startTime);
      const existingEnd = this._timeToMinutes(entry.endTime);

      // Check if [newStart, newEnd] overlaps with [existingStart, existingEnd]
      if (Math.max(newStart, existingStart) < Math.min(newEnd, existingEnd)) {
        return {
          hasOverlap: true,
          conflictingEntry: entry,
          message: `This time slot overlaps with an existing logged entry (${Calculations.formatTime(entry.startTime)} - ${Calculations.formatTime(entry.endTime)}: ${entry.workDescription.slice(0, 30)}...).`
        };
      }
    }

    return { hasOverlap: false };
  },

  _timeToMinutes(timeStr) {
    if (!timeStr) return 0;
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }
};
