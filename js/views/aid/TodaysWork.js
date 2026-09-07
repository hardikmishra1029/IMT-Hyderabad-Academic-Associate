/**
 * TodaysWork.js - Daily Work Entry Logger (Multi-activity, auto duration calculation)
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Validator } from '../../utils/validator.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';

export const TodaysWork = {
  render(currentUser) {
    const aidId = currentUser.linkedId || 'AID-001';
    const todayStr = Calculations.getTodayDateString();
    const aid = Storage.getAcademicAidById(aidId, true);
    const activeAlloc = Storage.getActiveAllocationForAid(aidId, todayStr);

    const todayEntries = Storage.getDailyWorkEntries(true).filter(e => e.aidId === aidId && e.date === todayStr);
    const totalMinutesToday = todayEntries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Daily Timesheet
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Log Daily Work Activities</h2>
            <p class="text-sm text-slate-500 mt-1">Record the tasks performed today, working time intervals, and duty details</p>
          </div>

          <div class="p-3.5 bg-purple-50 rounded-xl border border-purple-200 flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-purple-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
              ⏱️
            </div>
            <div>
              <div class="text-[10px] text-purple-700 font-bold uppercase">Total Logged Today</div>
              <div class="text-lg font-black text-purple-900">${Calculations.formatMinutes(totalMinutesToday, true)}</div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Left Column (2 Cols): Daily Work Entry Form -->
          <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
            
            <!-- Current Regular Allocation Info Banner -->
            <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-500 uppercase tracking-wider text-[11px]">Regular Assignment:</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">${activeAlloc ? activeAlloc.allocationType : 'General Pool'}</span>
              </div>
              <div class="font-bold text-slate-900 text-sm">
                ${activeAlloc ? `Supervisor: ${activeAlloc.supervisorDisplay} &bull; ${activeAlloc.departmentName}` : 'Unassigned to specific faculty'}
              </div>
              ${activeAlloc ? `<p class="text-slate-600 leading-relaxed">${activeAlloc.workDescription}</p>` : ''}
            </div>

            <!-- The Work Submission Form -->
            <form id="form-daily-entry" class="space-y-4">
              
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- Date (Auto-defaulted to Today) -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Work Date *</label>
                  <input type="date" id="work-date" value="${todayStr}" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-100 font-semibold focus:ring-2 focus:ring-blue-500 focus:outline-none" readonly>
                  <span class="text-[10px] text-slate-400 mt-0.5 block">Automatically defaulted to today's date</span>
                </div>

                <!-- Work Type Dropdown -->
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Work Category *</label>
                  <select id="work-type" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium">
                    <option value="Regular Assigned Work">Regular Assigned Work</option>
                    <option value="Faculty Work">Faculty Work</option>
                    <option value="Department Work">Department Work</option>
                    <option value="Examination Work">Examination Work</option>
                    <option value="Research Work">Research Work</option>
                    <option value="Administrative Work">Administrative Work</option>
                    <option value="Event Work">Event Work</option>
                    <option value="Temporary Work">Temporary Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <!-- Time Inputs with Live Duration Calculation -->
              <div class="p-4 bg-blue-50/50 rounded-xl border border-blue-100 space-y-3">
                <div class="text-xs font-bold text-blue-900 uppercase tracking-wider">Working Duration & Time Slot</div>
                
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 mb-1">Start Time *</label>
                    <input type="time" id="work-start-time" value="10:00" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-bold">
                  </div>

                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 mb-1">End Time *</label>
                    <input type="time" id="work-end-time" value="12:30" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-bold">
                  </div>

                  <!-- Auto-Calculated Duration Pill -->
                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 mb-1">Calculated Duration</label>
                    <div id="live-duration-display" class="px-3 py-2 rounded-lg bg-blue-600 text-white font-bold text-xs text-center shadow-xs">
                      2 Hours 30 Minutes
                    </div>
                  </div>
                </div>
              </div>

              <!-- Work Done Today -->
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Work Done Today *</label>
                <textarea id="work-description" rows="3" required placeholder="Explain the actual work performed. Example: Prepared attendance data and updated student records for Prof. ABC." class="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed"></textarea>
                <span class="text-[10px] text-slate-400 mt-0.5 block">Be specific and descriptive so the faculty supervisor and academic office can review accurately.</span>
              </div>

              <!-- Remarks -->
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Additional Remarks (Optional)</label>
                <input type="text" id="work-remarks" placeholder="Optional notes, challenges faced, or files updated" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">
              </div>

              <div class="pt-2 flex items-center justify-end gap-3">
                <button type="reset" class="px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                  Reset Form
                </button>
                <button type="submit" id="btn-submit-daily-work" class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                  Submit Work Entry
                </button>
              </div>

            </form>

          </div>

          <!-- Right Column (1 Col): Today's Multi-Activity List & Summary -->
          <div class="space-y-4">
            
            <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
              <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 class="text-sm font-bold text-slate-900">Today's Logged Activities</h3>
                <span class="text-xs font-bold bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded-full">${todayEntries.length} logged</span>
              </div>

              <div class="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                ${todayEntries.map(e => `
                  <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition-all text-xs space-y-1.5 relative group">
                    <div class="flex items-center justify-between">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold ${
                        e.isTemporary ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                      }">
                        ${e.workType}
                      </span>
                      <span class="font-bold text-purple-700">${e.durationFormatted}</span>
                    </div>

                    <div class="font-semibold text-slate-800">
                      ${Calculations.formatTime(e.startTime)} – ${Calculations.formatTime(e.endTime)}
                    </div>

                    <p class="text-slate-600 line-clamp-2 leading-relaxed">${e.workDescription}</p>

                    ${e.facultyRemarks ? `
                      <div class="text-[10px] text-emerald-800 bg-emerald-50 p-1.5 rounded border border-emerald-200">
                        <strong>Supervisor:</strong> ${e.facultyRemarks}
                      </div>
                    ` : ''}

                    <div class="pt-2 flex items-center justify-end gap-2 border-t border-slate-200/60">
                      <button class="text-blue-600 hover:text-blue-800 font-bold text-[11px] btn-edit-today-entry" data-id="${e.id}">
                        Edit
                      </button>
                      <span class="text-slate-300">&bull;</span>
                      <button class="text-rose-600 hover:text-rose-800 font-bold text-[11px] btn-delete-today-entry" data-id="${e.id}">
                        Delete
                      </button>
                    </div>
                  </div>
                `).join('')}

                ${todayEntries.length === 0 ? `
                  <div class="py-8 text-center text-slate-400 text-xs italic">
                    No activities recorded yet today.<br>Fill the form to submit your first entry.
                  </div>
                ` : ''}
              </div>

              <!-- Cumulative Total Footer -->
              <div class="pt-3 border-t border-slate-200 text-xs font-bold flex justify-between items-center text-slate-900 bg-slate-50 p-3 rounded-xl">
                <span>Total Work Duration Today:</span>
                <span class="text-purple-700 text-sm">${Calculations.formatMinutes(totalMinutesToday, true)}</span>
              </div>
            </div>

            <!-- Guidelines Callout -->
            <div class="bg-blue-50/60 border border-blue-200/60 rounded-2xl p-4 text-xs text-blue-900 space-y-1.5">
              <h4 class="font-bold flex items-center gap-1.5">
                <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Logging Guidelines
              </h4>
              <p class="text-blue-900/80 leading-relaxed">
                You may submit multiple entries on the same day if you worked on different tasks (e.g. 2 hrs lab work, 2.5 hrs research data entry). Durations sum automatically.
              </p>
            </div>

          </div>

        </div>

      </div>
    `;
  },

  attachEvents(currentUser, onRefresh) {
    const aidId = currentUser.linkedId || 'AID-001';
    const todayStr = Calculations.getTodayDateString();
    const activeAlloc = Storage.getActiveAllocationForAid(aidId, todayStr);

    const startTimeInput = document.getElementById('work-start-time');
    const endTimeInput = document.getElementById('work-end-time');
    const durationDisplay = document.getElementById('live-duration-display');

    // Live calculation of duration
    const updateLiveDuration = () => {
      const s = startTimeInput?.value;
      const e = endTimeInput?.value;
      if (s && e) {
        const mins = Calculations.calculateDurationMinutes(s, e);
        if (mins > 0) {
          durationDisplay.className = 'px-3 py-2 rounded-lg bg-blue-600 text-white font-bold text-xs text-center shadow-xs';
          durationDisplay.innerText = Calculations.formatMinutes(mins, true);
        } else {
          durationDisplay.className = 'px-3 py-2 rounded-lg bg-rose-600 text-white font-bold text-xs text-center shadow-xs';
          durationDisplay.innerText = 'Invalid: End time must be after Start time';
        }
      }
    };

    startTimeInput?.addEventListener('input', updateLiveDuration);
    endTimeInput?.addEventListener('input', updateLiveDuration);
    updateLiveDuration();

    // Form Submission Handler
    document.getElementById('form-daily-entry')?.addEventListener('submit', (e) => {
      e.preventDefault();

      const startTime = startTimeInput.value;
      const endTime = endTimeInput.value;
      const workType = document.getElementById('work-type').value;
      const workDescription = document.getElementById('work-description').value.trim();
      const remarks = document.getElementById('work-remarks').value.trim();

      const timeValidation = Validator.validateWorkTimes(startTime, endTime);
      if (!timeValidation.valid) {
        Toast.error(timeValidation.message);
        return;
      }

      // Check for time overlap with existing entries today
      const todayEntries = Storage.getDailyWorkEntries(false).filter(entry => entry.aidId === aidId && entry.date === todayStr);
      const overlapCheck = Validator.checkWorkTimeOverlap(todayEntries, {
        date: todayStr,
        startTime,
        endTime,
        workDescription
      });

      if (overlapCheck.hasOverlap) {
        Toast.warning(overlapCheck.message);
      }

      Storage.createDailyWorkEntry({
        aidId,
        date: todayStr,
        allocationId: activeAlloc ? activeAlloc.id : null,
        isTemporary: workType === 'Temporary Work',
        workType,
        workDescription,
        startTime,
        endTime,
        remarks
      }, currentUser);

      Toast.success('Daily work entry logged successfully!');
      onRefresh();
    });

    // Delete Entry Handler
    document.querySelectorAll('.btn-delete-today-entry').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        Modal.confirm({
          title: 'Delete Work Entry',
          message: 'Are you sure you want to delete this daily work log?',
          confirmText: 'Delete',
          confirmClass: 'bg-rose-600 hover:bg-rose-700 text-white',
          onConfirm: () => {
            Storage.deleteDailyWorkEntry(id, currentUser);
            Toast.info('Entry deleted.');
            onRefresh();
          }
        });
      });
    });

    // Edit Entry Handler
    document.querySelectorAll('.btn-edit-today-entry').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const entry = Storage.getDailyWorkEntryById(id);
        if (!entry) return;

        Modal.open({
          title: 'Edit Today\'s Work Entry',
          size: 'md',
          content: `
            <form id="form-edit-entry" class="space-y-3 text-xs">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-bold text-slate-700 mb-1">Start Time</label>
                  <input type="time" id="edit-start-time" value="${entry.startTime}" required class="w-full px-3 py-2 rounded-lg border border-slate-300">
                </div>
                <div>
                  <label class="block font-bold text-slate-700 mb-1">End Time</label>
                  <input type="time" id="edit-end-time" value="${entry.endTime}" required class="w-full px-3 py-2 rounded-lg border border-slate-300">
                </div>
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">Work Done Description *</label>
                <textarea id="edit-work-desc" rows="3" required class="w-full px-3 py-2 rounded-lg border border-slate-300">${entry.workDescription}</textarea>
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">Remarks</label>
                <input type="text" id="edit-work-remarks" value="${entry.remarks || ''}" class="w-full px-3 py-2 rounded-lg border border-slate-300">
              </div>
            </form>
          `,
          footer: `
            <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
            <button id="btn-save-edit-entry" class="px-4.5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs">Save Changes</button>
          `
        });

        document.getElementById('btn-save-edit-entry')?.addEventListener('click', () => {
          const s = document.getElementById('edit-start-time').value;
          const e = document.getElementById('edit-end-time').value;
          const desc = document.getElementById('edit-work-desc').value.trim();
          const rem = document.getElementById('edit-work-remarks').value.trim();

          const v = Validator.validateWorkTimes(s, e);
          if (!v.valid) {
            Toast.error(v.message);
            return;
          }

          Storage.updateDailyWorkEntry(id, {
            startTime: s,
            endTime: e,
            workDescription: desc,
            remarks: rem
          }, currentUser);

          Modal.close();
          Toast.success('Work entry updated.');
          onRefresh();
        });
      });
    });
  }
};
