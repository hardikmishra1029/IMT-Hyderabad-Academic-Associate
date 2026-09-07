/**
 * AidProfileDetail.js - Rich Academic Aid Profile Viewer with Timeline & History
 */

import { Calculations } from '../../utils/calculations.js';
import { Storage } from '../../db/storage.js';

export const AidProfileDetail = {
  render(aidId) {
    const profileData = Storage.getAidProfileData(aidId);
    if (!profileData) {
      return `<div class="p-8 text-center text-slate-500">Academic Aid record not found.</div>`;
    }

    const { aid, allocations, dailyEntries, tempAssignments, facultyWorkedUnder, totalHoursFormatted, timelineItems } = profileData;
    const currentAlloc = aid.currentAllocation;

    return `
      <div class="space-y-6">
        
        <!-- Header Card -->
        <div class="bg-gradient-to-r from-slate-900 to-blue-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-2xl bg-white/10 ring-2 ring-white/20 text-white flex items-center justify-center font-black text-2xl shadow-inner">
              ${aid.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <div class="flex items-center gap-2.5">
                <h2 class="text-xl font-bold tracking-tight">${aid.name}</h2>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  aid.status === 'Active' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-slate-500/20 text-slate-300 border border-slate-400/30'
                }">
                  ${aid.status}
                </span>
              </div>
              <p class="text-xs text-blue-200 mt-0.5">${aid.aidCode} | Employee ID: ${aid.empId} | Department: ${aid.departmentName}</p>
              <div class="flex flex-wrap items-center gap-4 text-xs text-slate-300 mt-2">
                <span class="flex items-center gap-1">
                  <svg class="w-3.5 h-3.5 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                  ${aid.email}
                </span>
                ${aid.phone ? `
                  <span class="flex items-center gap-1">
                    <svg class="w-3.5 h-3.5 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                    ${aid.phone}
                  </span>
                ` : ''}
                <span>Joined: ${Calculations.formatDate(aid.dateJoined)}</span>
              </div>
            </div>
          </div>

          <!-- Quick Stats Pills -->
          <div class="flex items-center gap-3 bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/10">
            <div class="text-center px-3 border-r border-white/10">
              <div class="text-lg font-bold text-white">${totalHoursFormatted}</div>
              <div class="text-[10px] text-blue-200 uppercase font-semibold">Total Logged</div>
            </div>
            <div class="text-center px-3 border-r border-white/10">
              <div class="text-lg font-bold text-white">${allocations.length}</div>
              <div class="text-[10px] text-blue-200 uppercase font-semibold">Allocations</div>
            </div>
            <div class="text-center px-3">
              <div class="text-lg font-bold text-white">${tempAssignments.length}</div>
              <div class="text-[10px] text-blue-200 uppercase font-semibold">Temp Duties</div>
            </div>
          </div>
        </div>

        <!-- Current Assignment Banner -->
        ${currentAlloc ? `
          <div class="bg-blue-50 border border-blue-200 rounded-xl p-4.5">
            <div class="flex items-center justify-between gap-2 mb-2">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping"></span>
                <h4 class="text-xs font-bold uppercase tracking-wider text-blue-900">Current Active Allocation</h4>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
                ${currentAlloc.allocationType}
              </span>
            </div>
            <p class="text-sm font-semibold text-slate-900">
              Assigned to <span class="text-blue-800 font-bold">${currentAlloc.facultyName !== 'N/A' ? currentAlloc.facultyName : currentAlloc.departmentName}</span> 
              from <span class="font-medium">${Calculations.formatDate(currentAlloc.startDate)}</span> to <span class="font-medium">${Calculations.formatDate(currentAlloc.endDate)}</span>
            </p>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">${currentAlloc.workDescription}</p>
            <div class="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-blue-200/60 text-xs">
              <div><span class="text-slate-500">Allocation Duration:</span> <strong class="text-slate-800">${currentAlloc.totalDays} Days</strong></div>
              <div><span class="text-slate-500">Days Completed:</span> <strong class="text-emerald-700">${currentAlloc.daysCompleted} Days</strong></div>
              <div><span class="text-slate-500">Days Remaining:</span> <strong class="text-blue-700">${currentAlloc.daysRemaining} Days</strong></div>
              <div><span class="text-slate-500">Expected Daily Load:</span> <strong class="text-slate-800">${currentAlloc.expectedHoursPerDay || 4} Hours/day</strong></div>
            </div>
          </div>
        ` : `
          <div class="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800 flex items-center gap-3">
            <svg class="w-5 h-5 text-amber-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            <span>This Academic Aid is currently <strong>Unassigned</strong> to any active faculty or department.</span>
          </div>
        `}

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Left Column: Faculty Worked Under & Details -->
          <div class="space-y-6">
            <div class="bg-white rounded-xl border border-slate-200 p-4.5 shadow-2xs">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                Faculty Worked Under (${facultyWorkedUnder.length})
              </h4>
              ${facultyWorkedUnder.length > 0 ? `
                <div class="space-y-2.5">
                  ${facultyWorkedUnder.map(f => `
                    <div class="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                      <div class="font-bold text-slate-800">${f.name}</div>
                      <div class="text-slate-500 text-[11px]">${f.designation} &bull; ${f.department}</div>
                      <div class="text-blue-700 text-[11px] font-semibold mt-1">Period: ${f.period}</div>
                    </div>
                  `).join('')}
                </div>
              ` : `
                <p class="text-xs text-slate-400 italic">No faculty supervisor allocations yet.</p>
              `}
            </div>

            <!-- Notes & Background -->
            <div class="bg-white rounded-xl border border-slate-200 p-4.5 shadow-2xs text-xs space-y-2">
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">Qualifications & Skills</h4>
              <p class="text-slate-700 font-medium">${aid.qualifications || 'No qualifications specified.'}</p>
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 pt-2">Notes</h4>
              <p class="text-slate-600 leading-relaxed">${aid.notes || 'No administrative notes recorded.'}</p>
            </div>
          </div>

          <!-- Right Column: Chronological Work & Allocation Timeline -->
          <div class="lg:col-span-2 space-y-6">
            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
              <div class="flex items-center justify-between mb-4">
                <h4 class="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Allocation & Temporary Work Chronological Timeline
                </h4>
                <span class="text-xs text-slate-400 font-medium">${timelineItems.length} Events</span>
              </div>

              <div class="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                ${timelineItems.map(item => {
                  const isTemp = item.type === 'temporary';
                  return `
                    <div class="relative group">
                      <!-- Bullet -->
                      <div class="absolute -left-6 top-1 w-4 h-4 rounded-full border-2 bg-white ${
                        isTemp ? 'border-amber-500 ring-2 ring-amber-100' : 
                        item.status === 'Active' ? 'border-emerald-500 ring-2 ring-emerald-100 bg-emerald-50' : 
                        item.status === 'Upcoming' ? 'border-blue-500 ring-2 ring-blue-100' :
                        'border-slate-400'
                      }"></div>
                      
                      <!-- Card -->
                      <div class="p-3.5 rounded-xl border transition-all ${
                        isTemp ? 'bg-amber-50/50 border-amber-200' :
                        item.status === 'Active' ? 'bg-emerald-50/40 border-emerald-200' :
                        'bg-slate-50/70 border-slate-200'
                      }">
                        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span class="font-bold text-slate-900">${item.title}</span>
                          <div class="flex items-center gap-1.5">
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${
                              isTemp ? 'bg-amber-100 text-amber-800' :
                              item.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                              item.status === 'Upcoming' ? 'bg-blue-100 text-blue-800' :
                              'bg-slate-200 text-slate-700'
                            }">
                              ${item.status || item.badge}
                            </span>
                            <span class="text-slate-400">&bull;</span>
                            <span class="font-semibold text-slate-600">
                              ${Calculations.formatDate(item.date)} ${item.date !== item.endDate ? `to ${Calculations.formatDate(item.endDate)}` : ''}
                            </span>
                          </div>
                        </div>
                        <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">${item.subtitle}</p>
                        ${isTemp ? `
                          <div class="mt-2 text-[11px] text-amber-800 font-semibold bg-amber-100/60 px-2 py-0.5 rounded inline-block">
                            Temporary duty outside regular assignment — permanent allocation preserved
                          </div>
                        ` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Recent Daily Work Logs (Mini Table) -->
            <div class="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
              <div class="flex items-center justify-between mb-3">
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Recent Daily Work Logs (${dailyEntries.length} Total Submissions)
                </h4>
              </div>
              ${dailyEntries.length > 0 ? `
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs">
                    <thead>
                      <tr class="text-slate-400 border-b border-slate-100">
                        <th class="pb-2 font-semibold">Date</th>
                        <th class="pb-2 font-semibold">Type</th>
                        <th class="pb-2 font-semibold">Time / Duration</th>
                        <th class="pb-2 font-semibold">Description</th>
                        <th class="pb-2 font-semibold">Supervisor Feedback</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-slate-700">
                      ${dailyEntries.slice(0, 5).map(e => `
                        <tr>
                          <td class="py-2.5 font-semibold text-slate-900 whitespace-nowrap">${Calculations.formatDate(e.date)}</td>
                          <td class="py-2.5 whitespace-nowrap">
                            <span class="px-2 py-0.5 rounded text-[10px] font-semibold ${
                              e.isTemporary ? 'bg-amber-100 text-amber-800' : 'bg-blue-50 text-blue-700'
                            }">
                              ${e.workType}
                            </span>
                          </td>
                          <td class="py-2.5 whitespace-nowrap font-medium text-slate-900">
                            ${Calculations.formatTime(e.startTime)} - ${Calculations.formatTime(e.endTime)} 
                            <span class="text-slate-400 font-normal">(${Calculations.formatMinutes(e.durationMinutes)})</span>
                          </td>
                          <td class="py-2.5 max-w-xs truncate" title="${e.workDescription}">${e.workDescription}</td>
                          <td class="py-2.5 text-[11px] text-slate-500 italic">${e.facultyRemarks || '<span class="text-slate-300">Pending</span>'}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              ` : `
                <p class="text-xs text-slate-400 italic">No work logs submitted yet.</p>
              `}
            </div>

          </div>

        </div>

      </div>
    `;
  }
};
