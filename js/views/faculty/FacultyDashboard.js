/**
 * FacultyDashboard.js - Faculty Supervisor Monitoring Dashboard
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';
import { Modal } from '../../components/Modal.js';
import { Toast } from '../../components/Toast.js';
import { AidProfileDetail } from '../shared/AidProfileDetail.js';

export const FacultyDashboard = {
  render(currentUser) {
    const facultyId = currentUser.linkedId || 'FAC-001';
    const stats = Storage.getFacultyDashboardStats(facultyId);

    if (!stats || !stats.faculty) {
      return `
        <div class="p-8 bg-white rounded-2xl border border-slate-200 text-center">
          <h3 class="text-base font-bold text-slate-800">Faculty Supervisor Profile Not Linked</h3>
          <p class="text-xs text-slate-500 mt-1">Please select an active faculty profile from the persona switcher in the top bar.</p>
        </div>
      `;
    }

    const { faculty, activeAssignedAidsCount, activeAllocations, pendingReviewCount, totalHoursSupervised, todayEntries, recentEntries } = stats;

    return `
      <div class="space-y-6">
        
        <!-- Welcome Card -->
        <div class="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
              <span class="w-2 h-2 rounded-full bg-emerald-400"></span> Faculty Supervisor Portal
            </div>
            <h2 class="text-2xl font-black tracking-tight">Welcome, ${faculty.name}</h2>
            <p class="text-xs text-emerald-200 mt-1">${faculty.designation} &bull; ${faculty.departmentName}</p>
          </div>

          <div class="flex items-center gap-3">
            <a href="#faculty/daily-work" class="px-4 py-2.5 bg-white text-emerald-950 hover:bg-emerald-50 text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2">
              <svg class="w-4 h-4 text-emerald-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
              Review Daily Work Logs ${pendingReviewCount > 0 ? `(${pendingReviewCount} Pending)` : ''}
            </a>
          </div>
        </div>

        <!-- 4 Core Supervisor KPIs -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          
          <div class="bg-white p-4.5 rounded-xl border border-slate-200 shadow-2xs">
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Assigned Aids</div>
            <div class="text-2xl font-black text-slate-900 mt-1">${activeAssignedAidsCount}</div>
            <div class="text-[10px] text-slate-500 font-medium mt-1">Currently working under you</div>
          </div>

          <div class="bg-white p-4.5 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-2xs">
            <div class="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Today's Logs</div>
            <div class="text-2xl font-black text-emerald-700 mt-1">${todayEntries.length}</div>
            <div class="text-[10px] text-emerald-600 font-medium mt-1">Entries recorded today</div>
          </div>

          <div class="bg-white p-4.5 rounded-xl border border-amber-200 bg-amber-50/20 shadow-2xs">
            <div class="text-[11px] font-bold text-amber-700 uppercase tracking-wider flex items-center justify-between">
              <span>Pending Review</span>
              ${pendingReviewCount > 0 ? `<span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>` : ''}
            </div>
            <div class="text-2xl font-black text-amber-700 mt-1">${pendingReviewCount}</div>
            <div class="text-[10px] text-amber-600 font-medium mt-1">Awaiting supervisory remarks</div>
          </div>

          <div class="bg-white p-4.5 rounded-xl border border-purple-200 bg-purple-50/20 shadow-2xs">
            <div class="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Total Hours</div>
            <div class="text-2xl font-black text-purple-700 mt-1">${totalHoursSupervised}h</div>
            <div class="text-[10px] text-purple-600 font-medium mt-1">Supervised assistance</div>
          </div>

        </div>

        <!-- Assigned Academic Aids Cards -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-base font-bold text-slate-900">Currently Assigned Academic Aids</h3>
              <p class="text-xs text-slate-500">Active allocations with remaining tenure and duty details</p>
            </div>
            <a href="#faculty/aids" class="text-xs font-bold text-blue-700 hover:underline">View All &rarr;</a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${activeAllocations.map(a => {
              const progressPct = a.totalDays > 0 ? Math.min(100, Math.round((a.daysCompleted / a.totalDays) * 100)) : 0;
              return `
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 transition-all flex flex-col justify-between">
                  <div>
                    <div class="flex items-center justify-between mb-2">
                      <span class="font-bold text-slate-900 text-sm">${a.aidName}</span>
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">${a.aidCode}</span>
                    </div>
                    <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">${a.workDescription}</p>
                  </div>

                  <div class="pt-3 border-t border-slate-200/80 text-xs space-y-2">
                    <div class="flex justify-between text-slate-600 font-medium">
                      <span>Period:</span>
                      <strong class="text-slate-900">${Calculations.formatDate(a.startDate)} – ${Calculations.formatDate(a.endDate)}</strong>
                    </div>

                    <div class="flex justify-between text-[11px] font-semibold">
                      <span class="text-slate-500">${a.daysCompleted} days completed</span>
                      <span class="text-blue-700">${a.daysRemaining} days remaining</span>
                    </div>

                    <div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div class="bg-blue-600 h-full rounded-full" style="width: ${progressPct}%"></div>
                    </div>

                    <button class="w-full mt-2 py-1.5 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-bold rounded-lg transition-colors btn-view-aid-profile" data-id="${a.aidId}">
                      View Complete Aid Profile
                    </button>
                  </div>
                </div>
              `;
            }).join('')}

            ${activeAllocations.length === 0 ? `
              <div class="col-span-3 py-8 text-center text-slate-400 italic">
                No Academic Aids are currently allocated to your department/lab.
              </div>
            ` : ''}
          </div>
        </div>

        <!-- Recent Work Submissions Table -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
            <div>
              <h3 class="text-base font-bold text-slate-900">Recent Daily Work Submissions</h3>
              <p class="text-xs text-slate-500 mt-0.5">Review and add remarks to work logged by your assigned aids</p>
            </div>
            <a href="#faculty/daily-work" class="text-xs font-bold text-blue-700 hover:underline">Full Review Panel &rarr;</a>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="bg-slate-100/75 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <th class="py-3 px-4">Date</th>
                  <th class="py-3 px-4">Academic Aid</th>
                  <th class="py-3 px-4">Work Category</th>
                  <th class="py-3 px-4">Duration</th>
                  <th class="py-3 px-4">Work Done Description</th>
                  <th class="py-3 px-4">Your Remarks / Feedback</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                ${recentEntries.slice(0, 5).map(e => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    
                    <td class="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">${Calculations.formatDate(e.date)}</td>

                    <td class="py-3.5 px-4">
                      <div class="font-bold text-blue-900">${e.aidName}</div>
                      <div class="text-[10px] text-slate-400">${e.aidCode}</div>
                    </td>

                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="px-2 py-0.5 rounded text-[10px] font-semibold ${
                        e.isTemporary ? 'bg-amber-100 text-amber-800' : 'bg-blue-50 text-blue-700'
                      }">
                        ${e.workType}
                      </span>
                    </td>

                    <td class="py-3.5 px-4 whitespace-nowrap font-bold text-purple-700">${e.durationFormatted}</td>

                    <td class="py-3.5 px-4 max-w-xs truncate" title="${e.workDescription}">${e.workDescription}</td>

                    <td class="py-3.5 px-4 max-w-xs truncate text-[11px] italic text-slate-600">
                      ${e.facultyRemarks || '<span class="text-amber-600 font-medium not-italic">Review pending</span>'}
                    </td>

                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <button class="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold btn-add-remarks" data-id="${e.id}" data-aid="${e.aidName}" data-date="${e.date}" data-remarks="${(e.facultyRemarks || '').replace(/"/g, '&quot;')}">
                        ${e.facultyRemarks ? 'Edit Remarks' : 'Add Remarks'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;
  },

  attachEvents(currentUser, onRefresh) {
    // View Aid Profile Modal
    document.querySelectorAll('.btn-view-aid-profile').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const aid = Storage.getAcademicAidById(id);
        Modal.open({
          title: `Academic Aid Profile — ${aid.name}`,
          size: '2xl',
          content: AidProfileDetail.render(id),
          footer: `
            <button class="px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-lg" onclick="window.Modal.close()">Close</button>
          `
        });
      });
    });

    // Add / Edit Supervisory Remarks Modal
    document.querySelectorAll('.btn-add-remarks').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const aidName = e.currentTarget.getAttribute('data-aid');
        const date = e.currentTarget.getAttribute('data-date');
        const existingRemarks = e.currentTarget.getAttribute('data-remarks') || '';

        Modal.open({
          title: `Supervisor Feedback / Remarks — ${aidName}`,
          size: 'md',
          content: `
            <div class="space-y-3">
              <p class="text-xs text-slate-600">
                Provide supervisory feedback or validation for daily work performed on <strong>${Calculations.formatDate(date)}</strong>.
              </p>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Supervisor Remarks *</label>
                <textarea id="supervisor-feedback-input" rows="3" required placeholder="e.g. Verified lab grading records. Good work." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none">${existingRemarks}</textarea>
              </div>
            </div>
          `,
          footer: `
            <button class="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg" onclick="window.Modal.close()">Cancel</button>
            <button id="btn-submit-feedback" class="px-4.5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs">Save Remarks & Approve</button>
          `
        });

        document.getElementById('btn-submit-feedback')?.addEventListener('click', () => {
          const text = document.getElementById('supervisor-feedback-input').value.trim();
          if (!text) {
            Toast.error('Please enter supervisory remarks.');
            return;
          }

          Storage.updateDailyWorkEntry(id, {
            facultyRemarks: text,
            status: 'Reviewed'
          }, currentUser);

          Modal.close();
          Toast.success('Supervisory remarks recorded successfully!');
          onRefresh();
        });
      });
    });
  }
};
