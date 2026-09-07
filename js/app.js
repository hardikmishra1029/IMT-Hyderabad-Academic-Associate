/**
 * app.js - Master Application Coordinator & Router for College ERP
 */

import { Storage } from './db/storage.js';
import { Navbar } from './components/Navbar.js';
import { Sidebar } from './components/Sidebar.js';
import { Toast } from './components/Toast.js';
import { Modal } from './components/Modal.js';
import { Calculations } from './utils/calculations.js';

// Admin Views
import { AdminDashboard } from './views/admin/AdminDashboard.js';
import { AcademicAids } from './views/admin/AcademicAids.js';
import { FacultyView } from './views/admin/FacultyView.js';
import { Allocations } from './views/admin/Allocations.js';
import { DailyWorkAll } from './views/admin/DailyWorkAll.js';
import { TempWorkAll } from './views/admin/TempWorkAll.js';
import { MissingSubmissions } from './views/admin/MissingSubmissions.js';
import { Reports } from './views/admin/Reports.js';
import { AuditLogView } from './views/admin/AuditLogView.js';
import { SettingsView } from './views/admin/SettingsView.js';

// Faculty Views
import { FacultyDashboard } from './views/faculty/FacultyDashboard.js';
import { MyAcademicAids } from './views/faculty/MyAcademicAids.js';
import { FacultyDailyWork } from './views/faculty/FacultyDailyWork.js';
import { FacultyHistory } from './views/faculty/FacultyHistory.js';

// Aid Views
import { AidDashboard } from './views/aid/AidDashboard.js';
import { TodaysWork } from './views/aid/TodaysWork.js';
import { TemporaryWork } from './views/aid/TemporaryWork.js';
import { MyAllocation } from './views/aid/MyAllocation.js';
import { AidWorkHistory } from './views/aid/AidWorkHistory.js';
import { AllocationHistory } from './views/aid/AllocationHistory.js';
import { AidProfile } from './views/aid/AidProfile.js';

class App {
  constructor() {
    this.currentUser = null;
    this.currentRoute = '';
    this.init();
  }

  init() {
    // Load last active user or default to Admin
    const users = Storage.getUsers();
    const savedUserId = localStorage.getItem('ACADEMIC_AID_CURRENT_USER_ID');
    this.currentUser = (savedUserId && users.find(u => u.id === savedUserId)) || users[0] || {
      id: 'USR-ADMIN',
      role: 'admin',
      name: 'Dr. Rajesh Verma',
      title: 'Academic Registrar'
    };

    // Modal global ref
    window.Modal = Modal;

    // Hash change listener
    window.addEventListener('hashchange', () => this.handleRouting());

    // Initial route
    if (!window.location.hash) {
      window.location.hash = `#${this.currentUser.role}/dashboard`;
    } else {
      this.handleRouting();
    }
  }

  switchPersona(userId) {
    const user = Storage.getUserById(userId);
    if (!user) return;

    this.currentUser = user;
    localStorage.setItem('ACADEMIC_AID_CURRENT_USER_ID', user.id);

    Toast.info(`Switched view to ${user.name} (${user.role.toUpperCase()})`);

    // Route to default dashboard for the new role
    window.location.hash = `#${user.role}/dashboard`;
    this.render();
  }

  handleRouting() {
    let hash = window.location.hash.replace(/^#\/?/, '');
    if (!hash) {
      hash = `${this.currentUser.role}/dashboard`;
      window.location.hash = `#${hash}`;
      return;
    }

    const routeRole = hash.split('/')[0];
    // If navigating to a route for a different role, automatically switch persona or correct route
    if (routeRole && routeRole !== this.currentUser.role && ['admin', 'faculty', 'aid'].includes(routeRole)) {
      const matchUser = Storage.getUsers().find(u => u.role === routeRole);
      if (matchUser) {
        this.currentUser = matchUser;
        localStorage.setItem('ACADEMIC_AID_CURRENT_USER_ID', matchUser.id);
      }
    }

    this.currentRoute = hash;
    this.render();
  }

  getBadgeCounts() {
    const today = Calculations.getTodayDateString();
    const activeAids = Storage.getAcademicAids(true).filter(a => a.status === 'Active').length;
    const activeAllocations = Storage.getAllocations(true).filter(a => a.status === 'Active').length;
    const missingData = Storage.getMissingSubmissionsForDate(today);

    let assignedAids = 0;
    let pendingReviewCount = 0;
    if (this.currentUser.role === 'faculty') {
      const facStats = Storage.getFacultyDashboardStats(this.currentUser.linkedId);
      if (facStats) {
        assignedAids = facStats.activeAssignedAidsCount;
        pendingReviewCount = facStats.pendingReviewCount;
      }
    }

    let hasSubmittedToday = false;
    if (this.currentUser.role === 'aid') {
      const aidStats = Storage.getAidDashboardStats(this.currentUser.linkedId);
      if (aidStats) {
        hasSubmittedToday = aidStats.hasSubmittedToday;
      }
    }

    return {
      activeAids,
      activeAllocations,
      missingCount: missingData.missingCount,
      assignedAids,
      pendingReviewCount,
      hasSubmittedToday
    };
  }

  render() {
    const root = document.getElementById('app');
    if (!root) return;

    const allUsers = Storage.getUsers();
    const badges = this.getBadgeCounts();

    // Render Navigation & Shell
    const navbarHtml = Navbar.render(
      this.currentUser,
      allUsers,
      (uid) => this.switchPersona(uid),
      () => this.handleResetData(),
      () => this.handleExportData(),
      (json) => this.handleImportData(json)
    );

    const sidebarHtml = Sidebar.render(this.currentUser.role, this.currentRoute, badges);

    // Resolve Active View Component
    let viewHtml = '';
    let activeViewModule = null;

    switch (this.currentRoute) {
      // Admin Routes
      case 'admin/dashboard':
        viewHtml = AdminDashboard.render();
        activeViewModule = AdminDashboard;
        break;
      case 'admin/aids':
        viewHtml = AcademicAids.render();
        activeViewModule = AcademicAids;
        break;
      case 'admin/faculty':
        viewHtml = FacultyView.render();
        activeViewModule = FacultyView;
        break;
      case 'admin/allocations':
        viewHtml = Allocations.render();
        activeViewModule = Allocations;
        break;
      case 'admin/daily-work':
        viewHtml = DailyWorkAll.render();
        activeViewModule = DailyWorkAll;
        break;
      case 'admin/temp-work':
        viewHtml = TempWorkAll.render();
        activeViewModule = TempWorkAll;
        break;
      case 'admin/reports':
        viewHtml = Reports.render();
        activeViewModule = Reports;
        break;
      case 'admin/missing-submissions':
        viewHtml = MissingSubmissions.render();
        activeViewModule = MissingSubmissions;
        break;
      case 'admin/audit-log':
        viewHtml = AuditLogView.render();
        activeViewModule = AuditLogView;
        break;
      case 'admin/settings':
        viewHtml = SettingsView.render();
        activeViewModule = SettingsView;
        break;

      // Faculty Routes
      case 'faculty/dashboard':
        viewHtml = FacultyDashboard.render(this.currentUser);
        activeViewModule = FacultyDashboard;
        break;
      case 'faculty/aids':
        viewHtml = MyAcademicAids.render(this.currentUser);
        activeViewModule = MyAcademicAids;
        break;
      case 'faculty/daily-work':
        viewHtml = FacultyDailyWork.render(this.currentUser);
        activeViewModule = FacultyDailyWork;
        break;
      case 'faculty/history':
        viewHtml = FacultyHistory.render(this.currentUser);
        activeViewModule = FacultyHistory;
        break;

      // Academic Aid Routes
      case 'aid/dashboard':
        viewHtml = AidDashboard.render(this.currentUser);
        activeViewModule = AidDashboard;
        break;
      case 'aid/today-work':
        viewHtml = TodaysWork.render(this.currentUser);
        activeViewModule = TodaysWork;
        break;
      case 'aid/temp-work':
        viewHtml = TemporaryWork.render(this.currentUser);
        activeViewModule = TemporaryWork;
        break;
      case 'aid/my-allocation':
        viewHtml = MyAllocation.render(this.currentUser);
        activeViewModule = MyAllocation;
        break;
      case 'aid/work-history':
        viewHtml = AidWorkHistory.render(this.currentUser);
        activeViewModule = AidWorkHistory;
        break;
      case 'aid/allocation-history':
        viewHtml = AllocationHistory.render(this.currentUser);
        activeViewModule = AllocationHistory;
        break;
      case 'aid/profile':
        viewHtml = AidProfile.render(this.currentUser);
        activeViewModule = AidProfile;
        break;

      default:
        viewHtml = `<div class="p-8 text-center text-slate-500">Page not found.</div>`;
    }

    root.innerHTML = `
      <div class="min-h-screen bg-slate-100 flex flex-col font-sans antialiased text-slate-900">
        ${navbarHtml}
        <div class="flex-1 flex overflow-hidden">
          ${sidebarHtml}
          <main class="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
            <div class="max-w-7xl mx-auto space-y-6">
              ${viewHtml}
            </div>
          </main>
        </div>
      </div>
    `;

    // Attach Event Listeners
    Navbar.attachEvents(
      (uid) => this.switchPersona(uid),
      () => this.handleResetData(),
      () => this.handleExportData(),
      (json) => this.handleImportData(json)
    );

    Sidebar.attachEvents();

    if (activeViewModule && typeof activeViewModule.attachEvents === 'function') {
      activeViewModule.attachEvents(this.currentUser, () => this.render());
    }
  }

  handleResetData() {
    Modal.confirm({
      title: 'Reset Database to Defaults',
      message: 'Are you sure you want to reset the database? All custom modifications will be overwritten with the initial college seed data.',
      confirmText: 'Reset Database',
      confirmClass: 'bg-rose-600 hover:bg-rose-700 text-white',
      onConfirm: () => {
        Storage.resetToDefaults();
        Toast.success('Database reset to default institutional seed data.');
        this.render();
      }
    });
  }

  handleExportData() {
    const jsonStr = Storage.exportDataAsJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Academic_Aid_ERP_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    Toast.success('Database JSON backup downloaded.');
  }

  handleImportData(jsonString) {
    const res = Storage.importDataFromJSON(jsonString);
    if (res.success) {
      Toast.success('Database restored successfully from backup JSON!');
      this.render();
    } else {
      Toast.error(`Failed to import: ${res.error}`);
    }
  }
}

// Bootstrap on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.App = new App();
});
