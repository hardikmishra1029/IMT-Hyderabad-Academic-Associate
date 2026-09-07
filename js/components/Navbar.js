/**
 * Navbar.js - Top institutional header with Persona Switcher and live date/time
 */

import { Calculations } from '../utils/calculations.js';

export const Navbar = {
  render(currentUser, allUsers, onSwitchPersona, onResetData, onExportData, onImportData) {
    const todayStr = Calculations.formatDate(Calculations.getTodayDateString());

    const roleBadgeColor = {
      admin: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      faculty: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      aid: 'bg-blue-100 text-blue-800 border-blue-200'
    }[currentUser.role] || 'bg-slate-100 text-slate-800 border-slate-200';

    const roleLabel = {
      admin: 'Administrator (Academic Office)',
      faculty: 'Faculty Member',
      aid: 'Academic Aid'
    }[currentUser.role] || 'User';

    return `
      <header class="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div class="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          
          <!-- Left: College Branding & Mobile Toggle -->
          <div class="flex items-center gap-3">
            <button id="mobile-sidebar-toggle" class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>

            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-900 via-blue-800 to-indigo-700 text-white flex items-center justify-center shadow-md font-black tracking-wider text-lg ring-2 ring-blue-100">
                AIT
              </div>
              <div class="leading-tight">
                <div class="flex items-center gap-2">
                  <h1 class="text-base font-bold text-slate-900 tracking-tight">Apex Institute of Technology</h1>
                  <span class="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-blue-50 text-blue-700 border border-blue-200">ERP 2.0</span>
                </div>
                <p class="text-xs text-slate-500 font-medium">Enterprise Resource Planning Portal</p>
              </div>
            </div>
          </div>

          <!-- Center: Live Institutional Date Indicator -->
          <div class="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100/80 border border-slate-200 text-xs font-semibold text-slate-700">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="text-slate-500 font-normal">Academic Session:</span>
            <span>Monsoon 2026</span>
            <span class="text-slate-300">|</span>
            <span>${todayStr}</span>
          </div>

          <!-- Right: Persona Switcher & Profile -->
          <div class="flex items-center gap-3">
            
            <!-- Quick Persona Switcher Dropdown -->
            <div class="relative flex items-center">
              <label for="persona-switcher" class="hidden md:inline-block text-xs font-semibold text-slate-500 mr-2">Switch Persona:</label>
              <div class="relative">
                <select id="persona-switcher" class="appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold rounded-lg pl-3 pr-8 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer transition-colors shadow-2xs">
                  <optgroup label="Academic Office / Administrator">
                    ${allUsers.filter(u => u.role === 'admin').map(u => `
                      <option value="${u.id}" ${u.id === currentUser.id ? 'selected' : ''}>👑 ${u.name} (Academic Office Admin)</option>
                    `).join('')}
                  </optgroup>
                  <optgroup label="Faculty Members">
                    ${allUsers.filter(u => u.role === 'faculty').map(u => `
                      <option value="${u.id}" ${u.id === currentUser.id ? 'selected' : ''}>🎓 ${u.name} (${u.department})</option>
                    `).join('')}
                  </optgroup>
                  <optgroup label="Academic Aids">
                    ${allUsers.filter(u => u.role === 'aid').map(u => `
                      <option value="${u.id}" ${u.id === currentUser.id ? 'selected' : ''}>👤 ${u.name} (${u.title})</option>
                    `).join('')}
                  </optgroup>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>

            <!-- Current User Badge -->
            <div class="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div class="w-8 h-8 rounded-full bg-blue-800 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                ${currentUser.avatar || 'U'}
              </div>
              <div class="hidden md:block text-left leading-tight">
                <div class="text-xs font-bold text-slate-900">${currentUser.name}</div>
                <div class="text-[10px] font-semibold ${roleBadgeColor} inline-block px-1.5 py-0.2 rounded border">
                  ${roleLabel}
                </div>
              </div>
            </div>

            <!-- Quick Database Tools Menu Button -->
            <div class="relative group">
              <button id="quick-tools-btn" title="ERP Database Tools" class="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors focus:outline-none">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              </button>
              
              <div class="hidden group-hover:block absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-xs text-slate-700">
                <div class="px-3 py-1 font-bold text-[11px] text-slate-400 uppercase tracking-wider">ERP System Controls</div>
                <button id="btn-export-backup" class="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 font-medium">
                  <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                  Export Database (JSON Backup)
                </button>
                <label class="w-full text-left px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2 font-medium cursor-pointer">
                  <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l4-4m0 0l4 4m-4-4v12"></path></svg>
                  Restore Backup from JSON
                  <input type="file" id="input-import-backup" accept=".json" class="hidden">
                </label>
                <div class="border-t border-slate-100 my-1"></div>
                <button id="btn-reset-defaults" class="w-full text-left px-3.5 py-2 text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium">
                  <svg class="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                  Reset to Initial Seed Data
                </button>
              </div>
            </div>

          </div>

        </div>
      </header>
    `;
  },

  attachEvents(onSwitchPersona, onResetData, onExportData, onImportData) {
    document.getElementById('persona-switcher')?.addEventListener('change', (e) => {
      onSwitchPersona(e.target.value);
    });

    document.getElementById('btn-export-backup')?.addEventListener('click', () => {
      onExportData();
    });

    document.getElementById('btn-reset-defaults')?.addEventListener('click', () => {
      onResetData();
    });

    document.getElementById('input-import-backup')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          onImportData(event.target.result);
        };
        reader.readAsText(file);
      }
    });

    // Mobile sidebar toggle
    document.getElementById('mobile-sidebar-toggle')?.addEventListener('click', () => {
      const sidebar = document.getElementById('app-sidebar');
      if (sidebar) {
        sidebar.classList.toggle('-translate-x-full');
      }
    });
  }
};
