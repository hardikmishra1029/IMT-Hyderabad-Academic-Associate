/**
 * AidProfile.js - Academic Aid Personal Profile View
 */

import { AidProfileDetail } from '../shared/AidProfileDetail.js';

export const AidProfile = {
  render(currentUser) {
    const aidId = currentUser.linkedId || 'AID-001';
    return `
      <div class="space-y-6">
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
            <span class="w-2 h-2 rounded-full bg-blue-600"></span> Profile Details
          </div>
          <h2 class="text-2xl font-black text-slate-900 tracking-tight">My Academic Aid Profile</h2>
          <p class="text-sm text-slate-500 mt-1">Review your personal record, faculty supervisors, and activity milestones</p>
        </div>

        ${AidProfileDetail.render(aidId)}
      </div>
    `;
  },

  attachEvents() {}
};
