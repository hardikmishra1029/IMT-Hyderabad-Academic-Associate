/**
 * AllocationHistory.js - Academic Aid Historical & Timeline Allocations
 */

import { Storage } from '../../db/storage.js';
import { Calculations } from '../../utils/calculations.js';

export const AllocationHistory = {
  render(currentUser) {
    const aidId = currentUser.linkedId || 'AID-001';
    const profile = Storage.getAidProfileData(aidId);
    if (!profile) return '';

    const { allocations, timelineItems } = profile;

    return `
      <div class="space-y-6">
        
        <!-- Header -->
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
              <span class="w-2 h-2 rounded-full bg-blue-600"></span> Tenure Archive
            </div>
            <h2 class="text-2xl font-black text-slate-900 tracking-tight">Allocation History & Timeline</h2>
            <p class="text-sm text-slate-500 mt-1">Review your past, active, and upcoming faculty and department assignments</p>
          </div>

          <div class="text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200 px-3.5 py-2 rounded-xl">
            📅 ${allocations.length} Allocations Recorded
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Left (2 Cols): Visual Chronological Timeline -->
          <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-6">
            <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Chronological Career & Allocation Timeline
            </h3>

            <div class="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              ${timelineItems.map(item => {
                const isTemp = item.type === 'temporary';
                return `
                  <div class="relative group">
                    <!-- Bullet -->
                    <div class="absolute -left-6 top-1.5 w-4 h-4 rounded-full border-2 bg-white ${
                      isTemp ? 'border-amber-500 ring-2 ring-amber-100' :
                      item.status === 'Active' ? 'border-emerald-500 ring-2 ring-emerald-100 bg-emerald-50' :
                      item.status === 'Upcoming' ? 'border-blue-500 ring-2 ring-blue-100' :
                      'border-slate-400'
                    }"></div>

                    <!-- Card -->
                    <div class="p-4 rounded-xl border transition-all ${
                      isTemp ? 'bg-amber-50/60 border-amber-200' :
                      item.status === 'Active' ? 'bg-emerald-50/40 border-emerald-200' :
                      'bg-slate-50 border-slate-200'
                    }">
                      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span class="font-bold text-slate-900 text-sm">${item.title}</span>
                        <div class="flex items-center gap-1.5">
                          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isTemp ? 'bg-amber-100 text-amber-800' :
                            item.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                            item.status === 'Upcoming' ? 'bg-blue-100 text-blue-800' :
                            'bg-slate-200 text-slate-700'
                          }">
                            ${item.status || item.badge}
                          </span>
                        </div>
                      </div>

                      <div class="text-xs font-semibold text-blue-800 mt-1">
                        Period: ${Calculations.formatDate(item.date)} ${item.date !== item.endDate ? `to ${Calculations.formatDate(item.endDate)}` : ''}
                      </div>

                      <p class="text-xs text-slate-600 mt-1 leading-relaxed">${item.subtitle}</p>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Right (1 Col): Historical Summary Card -->
          <div class="space-y-4">
            <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3">
              <h3 class="text-sm font-bold text-slate-900">Allocation Breakdown</h3>
              <div class="space-y-2.5 text-xs">
                ${allocations.map(a => `
                  <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-slate-900">${a.supervisorDisplay}</span>
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold ${
                        a.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                        a.status === 'Upcoming' ? 'bg-blue-100 text-blue-800' :
                        'bg-slate-200 text-slate-700'
                      }">${a.status}</span>
                    </div>
                    <div class="text-slate-500 text-[11px]">${Calculations.formatDate(a.startDate)} – ${Calculations.formatDate(a.endDate)} (${a.totalDays}d)</div>
                    <div class="text-[11px] text-blue-700 font-medium">${a.allocationType}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

        </div>

      </div>
    `;
  },

  attachEvents() {}
};
