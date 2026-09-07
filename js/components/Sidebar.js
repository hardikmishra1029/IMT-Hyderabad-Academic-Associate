/**
 * Sidebar.js - Role-aware Sidebar navigation for College ERP
 */

export const Sidebar = {
  render(currentRole, currentRoute, badgeCounts = {}) {
    const adminLinks = [
      {
        id: 'admin/dashboard',
        label: 'Dashboard',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>`
      },
      {
        id: 'admin/aids',
        label: 'Academic Aids',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>`,
        badge: badgeCounts.activeAids ? `${badgeCounts.activeAids} Active` : null
      },
      {
        id: 'admin/faculty',
        label: 'Faculty',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>`
      },
      {
        id: 'admin/allocations',
        label: 'Allocations',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>`,
        badge: badgeCounts.activeAllocations ? `${badgeCounts.activeAllocations} Active` : null
      },
      {
        id: 'admin/daily-work',
        label: 'Daily Work',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>`
      },
      {
        id: 'admin/temp-work',
        label: 'Temporary Assignments',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>`
      },
      {
        id: 'admin/reports',
        label: 'Reports & Exports',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>`
      },
      {
        id: 'admin/missing-submissions',
        label: 'Pending Submissions',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`,
        badge: badgeCounts.missingCount > 0 ? `${badgeCounts.missingCount} Pending` : null,
        badgeClass: 'bg-rose-100 text-rose-700 border border-rose-200'
      },
      {
        id: 'admin/audit-log',
        label: 'Audit Log',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>`
      },
      {
        id: 'admin/settings',
        label: 'Settings & Holidays',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>`
      }
    ];

    const facultyLinks = [
      {
        id: 'faculty/dashboard',
        label: 'Dashboard',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>`
      },
      {
        id: 'faculty/aids',
        label: 'My Academic Aids',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>`,
        badge: badgeCounts.assignedAids ? `${badgeCounts.assignedAids} Assigned` : null
      },
      {
        id: 'faculty/daily-work',
        label: 'Daily Work Entries',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>`,
        badge: badgeCounts.pendingReviewCount > 0 ? `${badgeCounts.pendingReviewCount} To Review` : null,
        badgeClass: 'bg-amber-100 text-amber-800 border border-amber-200'
      },
      {
        id: 'faculty/history',
        label: 'Work History',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`
      }
    ];

    const aidLinks = [
      {
        id: 'aid/dashboard',
        label: 'Dashboard',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>`
      },
      {
        id: 'aid/today-work',
        label: "Today's Work",
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>`,
        badge: badgeCounts.hasSubmittedToday ? 'Logged' : 'Pending',
        badgeClass: badgeCounts.hasSubmittedToday ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
      },
      {
        id: 'aid/temp-work',
        label: 'Temporary Work',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>`
      },
      {
        id: 'aid/my-allocation',
        label: 'My Allocation',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>`
      },
      {
        id: 'aid/work-history',
        label: 'Work History',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>`
      },
      {
        id: 'aid/allocation-history',
        label: 'Allocation History',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>`
      },
      {
        id: 'aid/profile',
        label: 'My Profile',
        icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>`
      }
    ];

    const navItems = {
      admin: adminLinks,
      faculty: facultyLinks,
      aid: aidLinks
    }[currentRole] || [];

    const sectionTitle = {
      admin: 'Academic Office ERP',
      faculty: 'Faculty Supervisor Portal',
      aid: 'Academic Aid Workspace'
    }[currentRole] || 'Navigation';

    return `
      <aside id="app-sidebar" class="w-64 bg-slate-900 text-slate-300 flex-shrink-0 flex flex-col fixed inset-y-0 left-0 z-40 lg:static transform -translate-x-full lg:translate-x-0 transition-transform duration-200 ease-in-out border-r border-slate-800 shadow-xl lg:shadow-none">
        
        <!-- Sidebar Header Section -->
        <div class="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-2.5 h-2.5 rounded-full ${
              currentRole === 'admin' ? 'bg-indigo-400 ring-4 ring-indigo-400/20' :
              currentRole === 'faculty' ? 'bg-emerald-400 ring-4 ring-emerald-400/20' :
              'bg-blue-400 ring-4 ring-blue-400/20'
            }"></div>
            <span class="text-xs font-bold tracking-wider uppercase text-slate-300">${sectionTitle}</span>
          </div>
          <button id="mobile-sidebar-close" class="lg:hidden text-slate-400 hover:text-white p-1">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <!-- Navigation Links -->
        <nav class="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto custom-scrollbar">
          ${navItems.map(item => {
            const isActive = currentRoute === item.id || (item.id === `${currentRole}/dashboard` && !currentRoute);
            return `
              <a href="#${item.id}" class="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive 
                  ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/20' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80'
              }">
                <div class="flex items-center gap-3">
                  <span class="${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}">
                    ${item.icon}
                  </span>
                  <span>${item.label}</span>
                </div>
                ${item.badge ? `
                  <span class="text-[11px] font-bold px-2 py-0.5 rounded-full ${item.badgeClass || (isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-300 border border-slate-700')}">
                    ${item.badge}
                  </span>
                ` : ''}
              </a>
            `;
          }).join('')}
        </nav>

        <!-- Institutional Footer / Quick Meta -->
        <div class="p-4 border-t border-slate-800 bg-slate-950/40">
          <div class="bg-slate-800/60 rounded-xl p-3 border border-slate-700/60">
            <div class="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <span>Portal Mode:</span>
              <span class="text-white font-semibold capitalize">${currentRole}</span>
            </div>
            <div class="flex items-center justify-between text-[11px] text-slate-400">
              <span>DB Status:</span>
              <span class="text-emerald-400 font-semibold flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Synced
              </span>
            </div>
          </div>
        </div>

      </aside>
    `;
  },

  attachEvents() {
    document.getElementById('mobile-sidebar-close')?.addEventListener('click', () => {
      const sidebar = document.getElementById('app-sidebar');
      if (sidebar) sidebar.classList.add('-translate-x-full');
    });

    // Close on navigation click for mobile
    const links = document.querySelectorAll('#app-sidebar a');
    links.forEach(l => {
      l.addEventListener('click', () => {
        const sidebar = document.getElementById('app-sidebar');
        if (sidebar && window.innerWidth < 1024) {
          sidebar.classList.add('-translate-x-full');
        }
      });
    });
  }
};
