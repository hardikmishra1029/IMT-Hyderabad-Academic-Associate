/**
 * TemporaryWork.js - Dedicated Temporary / One-Day Work Submission Module
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Validator } from '../../utils/validator.js';
import { Toast } from '../../components/Toast.js';

export const TemporaryWork = {
  render(currentUser) {
    const aidId = currentUser.linkedId || 'AID-001';
    const todayStr = Calculations.getTodayDateString();
    const activeAlloc = Storage.getActiveAllocationForAid(aidId, todayStr);
    const myTempEntries = Storage.getTemporaryAssignments(true).filter(t => t.aidId === aidId);

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-amber-600"></span> One-Day & Special Duty Reporting
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Report Temporary Work Assignment</h2>
            <p class="text-sm text-slate-500 mt-1">Submit special or one-day assignments performed outside your regular faculty allocation</p>
          </div>

          <div class="text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3.5 py-2 rounded-xl">
            ⚡ ${myTempEntries.length} Special Duties Logged
          </div>
        </div>

        <!-- Architectural Policy Notice Banner -->
        <div class="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 text-xs text-amber-900 shadow-2xs space-y-2">
          <div class="flex items-center gap-2">
            <div class="w-6 h-6 rounded-lg bg-amber-200 text-amber-900 flex items-center justify-center font-bold">ℹ️</div>
            <h4 class="font-bold text-sm text-amber-950">Non-Overwriting Policy Protection</h4>
          </div>
          <p class="text-amber-900/90 leading-relaxed">
            ${activeAlloc ? `
              Your current regular allocation to <strong class="text-amber-950">${activeAlloc.supervisorDisplay} (${Calculations.formatDate(activeAlloc.startDate)} – ${Calculations.formatDate(activeAlloc.endDate)})</strong> 
              will <strong>NOT</strong> be changed or replaced. This temporary duty is recorded independently.
            ` : `
              Submitting temporary duties records your one-day assistance to other departments with independent duration tracking.
            `}
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Left: Temporary Work Submission Form -->
          <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
            
            <form id="form-temp-work" class="space-y-4">
              
              <!-- Key Prompt -->
              <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div class="text-xs font-bold text-slate-900">Is this different from your regular assigned work?</div>
                  <div class="text-[11px] text-slate-500">Select YES to report temporary assistance outside regular supervisor</div>
                </div>
                <div class="flex items-center gap-2">
                  <label class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 cursor-pointer">
                    <input type="radio" name="is-diff" value="yes" checked class="text-emerald-600 focus:ring-emerald-500">
                    YES
                  </label>
                  <label class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 cursor-pointer">
                    <input type="radio" name="is-diff" value="no" class="text-slate-600 focus:ring-slate-500">
                    NO
                  </label>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Date of Temporary Duty *</label>
                  <input type="date" id="temp-date" value="${todayStr}" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:outline-none font-bold">
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Temporary Work Category *</label>
                  <select id="temp-category" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:ring-2 focus:ring-amber-500 focus:outline-none font-medium">
                    <option value="Examination Assistance">Examination Assistance</option>
                    <option value="Event Coordination">Event Coordination</option>
                    <option value="Admissions Helpdesk">Admissions Helpdesk</option>
                    <option value="Accreditation Documentation">Accreditation Documentation</option>
                    <option value="Library Inventory Audit">Library Inventory Audit</option>
                    <option value="Workshop Technical Support">Workshop Technical Support</option>
                    <option value="Special Administrative Task">Special Administrative Task</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Faculty / Department / Office Assisted *</label>
                  <input type="text" id="temp-dept" required placeholder="e.g. Examination & Evaluation Cell" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:outline-none">
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Assigned By (Authority Name / Title) *</label>
                  <input type="text" id="temp-assigned-by" required placeholder="e.g. Prof. K. G. Joshi (Controller of Exams)" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:outline-none">
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Reason / Purpose of Assignment *</label>
                <input type="text" id="temp-reason" required placeholder="e.g. Urgent bundling and security sealing of End-Semester Supplementary question papers" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:outline-none">
              </div>

              <!-- Time Inputs with Live Duration -->
              <div class="p-4 bg-amber-50/50 rounded-xl border border-amber-100 space-y-3">
                <div class="text-xs font-bold text-amber-900 uppercase tracking-wider">Temporary Working Duration</div>
                
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 mb-1">Start Time *</label>
                    <input type="time" id="temp-start-time" value="14:00" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none">
                  </div>

                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 mb-1">End Time *</label>
                    <input type="time" id="temp-end-time" value="17:00" required class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none">
                  </div>

                  <div>
                    <label class="block text-[11px] font-bold text-slate-700 mb-1">Calculated Duration</label>
                    <div id="temp-duration-display" class="px-3 py-2 rounded-lg bg-amber-600 text-white font-bold text-xs text-center shadow-xs">
                      3 Hours
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Work Done Description *</label>
                <textarea id="temp-desc" rows="3" required placeholder="Explain the specific tasks completed during this temporary assignment..." class="w-full px-3 py-2.5 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:outline-none leading-relaxed"></textarea>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Remarks (Optional)</label>
                <input type="text" id="temp-remarks" placeholder="Optional notes or approval reference" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:outline-none">
              </div>

              <div class="pt-2 flex items-center justify-end gap-3">
                <button type="submit" class="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                  Submit Temporary Assignment Log
                </button>
              </div>

            </form>

          </div>

          <!-- Right: Historical Temporary Work Log -->
          <div class="space-y-4">
            <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
              <div class="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 class="text-sm font-bold text-slate-900">Your Temporary Duties Log</h3>
                <span class="text-xs font-bold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full">${myTempEntries.length} Total</span>
              </div>

              <div class="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                ${myTempEntries.map(t => `
                  <div class="p-3.5 rounded-xl border border-amber-200 bg-amber-50/40 text-xs space-y-1.5">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-amber-900">${t.departmentOrFaculty}</span>
                      <span class="font-bold text-purple-700">${t.durationFormatted}</span>
                    </div>

                    <div class="text-slate-500 text-[11px]">
                      ${Calculations.formatDate(t.date)} &bull; ${Calculations.formatTime(t.startTime)} – ${Calculations.formatTime(t.endTime)}
                    </div>

                    <div class="font-semibold text-slate-800">${t.category}</div>
                    <p class="text-slate-600 line-clamp-2 leading-relaxed">${t.description}</p>

                    <div class="text-[10px] text-slate-500 pt-1 border-t border-amber-200/60">
                      Assigned by: <strong>${t.assignedBy}</strong>
                    </div>
                  </div>
                `).join('')}

                ${myTempEntries.length === 0 ? `
                  <div class="py-8 text-center text-slate-400 text-xs italic">
                    No temporary duties recorded yet.
                  </div>
                ` : ''}
              </div>
            </div>
          </div>

        </div>

      </div>
    `;
  },

  attachEvents(currentUser, onRefresh) {
    const aidId = currentUser.linkedId || 'AID-001';
    const sInput = document.getElementById('temp-start-time');
    const eInput = document.getElementById('temp-end-time');
    const durDisplay = document.getElementById('temp-duration-display');

    const updateDuration = () => {
      const s = sInput?.value;
      const e = eInput?.value;
      if (s && e) {
        const mins = Calculations.calculateDurationMinutes(s, e);
        if (mins > 0) {
          durDisplay.className = 'px-3 py-2 rounded-lg bg-amber-600 text-white font-bold text-xs text-center shadow-xs';
          durDisplay.innerText = Calculations.formatMinutes(mins, true);
        } else {
          durDisplay.className = 'px-3 py-2 rounded-lg bg-rose-600 text-white font-bold text-xs text-center shadow-xs';
          durDisplay.innerText = 'Invalid time';
        }
      }
    };

    sInput?.addEventListener('input', updateDuration);
    eInput?.addEventListener('input', updateDuration);
    updateDuration();

    document.getElementById('form-temp-work')?.addEventListener('submit', (e) => {
      e.preventDefault();

      const startTime = sInput.value;
      const endTime = eInput.value;
      const date = document.getElementById('temp-date').value;
      const category = document.getElementById('temp-category').value;
      const departmentOrFaculty = document.getElementById('temp-dept').value.trim();
      const assignedBy = document.getElementById('temp-assigned-by').value.trim();
      const reason = document.getElementById('temp-reason').value.trim();
      const description = document.getElementById('temp-desc').value.trim();
      const remarks = document.getElementById('temp-remarks').value.trim();

      const timeValidation = Validator.validateWorkTimes(startTime, endTime);
      if (!timeValidation.valid) {
        Toast.error(timeValidation.message);
        return;
      }

      Storage.createTemporaryAssignment({
        aidId,
        date,
        category,
        assignedBy,
        departmentOrFaculty,
        reason,
        description,
        startTime,
        endTime,
        remarks
      }, currentUser);

      Toast.success('Temporary duty logged successfully! Your regular allocation remains intact.');
      onRefresh();
    });
  }
};
