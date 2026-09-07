/**
 * storage.js - Relational Storage Layer & Business Query Engine for Academic Aid ERP
 */

import { InitialSeedData } from './schema.js';
import { Calculations } from '../utils/calculations.js';
import { AuditService } from './audit.js';

const STORAGE_KEY = 'ACADEMIC_AID_ERP_DATABASE_V1.0';

class StorageManager {
  constructor() {
    this.data = null;
    this.init();
  }

  init() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        this.data = JSON.parse(saved);
        // Ensure all required tables exist
        this._ensureSchema();
      } else {
        this.resetToDefaults();
      }
    } catch (e) {
      console.error('Failed to load database from localStorage. Resetting to initial seed data.', e);
      this.resetToDefaults();
    }

    // Auto-update allocation statuses based on current dates
    this.reconcileAllocationStatuses();
  }

  _ensureSchema() {
    const defaultTables = ['departments', 'faculty', 'academicAids', 'allocations', 'dailyWorkEntries', 'temporaryAssignments', 'holidays', 'users', 'auditLogs'];
    let modified = false;
    defaultTables.forEach(t => {
      if (!Array.isArray(this.data[t])) {
        this.data[t] = InitialSeedData[t] ? JSON.parse(JSON.stringify(InitialSeedData[t])) : [];
        modified = true;
      }
    });
    if (modified) this.save();
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('Storage save error:', e);
    }
  }

  resetToDefaults() {
    this.data = JSON.parse(JSON.stringify(InitialSeedData));
    this.save();
    return this.data;
  }

  exportDataAsJSON() {
    return JSON.stringify(this.data, null, 2);
  }

  importDataFromJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.academicAids || !parsed.allocations || !parsed.dailyWorkEntries) {
        throw new Error('Invalid ERP backup format: missing required core tables.');
      }
      this.data = parsed;
      this._ensureSchema();
      this.reconcileAllocationStatuses();
      this.save();
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  appendAuditLog(logEntry) {
    if (!this.data.auditLogs) this.data.auditLogs = [];
    this.data.auditLogs.unshift(logEntry);
    this.save();
  }

  // ==========================================
  // ALLOCATION STATUS RECONCILER
  // ==========================================
  reconcileAllocationStatuses() {
    const today = Calculations.getTodayDateString();
    let updated = false;

    this.data.allocations.forEach(alloc => {
      if (alloc.status === 'Cancelled') return;
      const expectedStatus = Calculations.determineAllocationStatus(alloc.startDate, alloc.endDate, alloc.status, today);
      if (alloc.status !== expectedStatus && alloc.status !== 'Cancelled') {
        alloc.status = expectedStatus;
        alloc.updatedAt = new Date().toISOString();
        updated = true;
      }
    });

    if (updated) {
      this.save();
    }
  }

  // ==========================================
  // DEPARTMENTS & USERS
  // ==========================================
  getDepartments() {
    return this.data.departments || [];
  }

  getDepartmentById(id) {
    return this.data.departments.find(d => d.id === id) || null;
  }

  getUsers() {
    return this.data.users || [];
  }

  getUserById(id) {
    return this.data.users.find(u => u.id === id) || null;
  }

  // ==========================================
  // FACULTY
  // ==========================================
  getFaculty(includeDetails = true) {
    const list = this.data.faculty || [];
    if (!includeDetails) return list;

    const today = Calculations.getTodayDateString();
    return list.map(f => {
      const dept = this.getDepartmentById(f.departmentId);
      // Count currently active assigned aids
      const activeAllocations = this.data.allocations.filter(
        a => a.facultyId === f.id && a.status === 'Active' && a.startDate <= today && a.endDate >= today
      );
      const assignedAidsCount = activeAllocations.length;
      return {
        ...f,
        departmentName: dept ? dept.name : 'Unassigned',
        departmentCode: dept ? dept.code : '',
        assignedAidsCount,
        activeAllocations
      };
    });
  }

  getFacultyById(id) {
    const f = this.data.faculty.find(item => item.id === id);
    if (!f) return null;
    const dept = this.getDepartmentById(f.departmentId);
    return {
      ...f,
      departmentName: dept ? dept.name : 'Unassigned',
      departmentCode: dept ? dept.code : ''
    };
  }

  createFaculty(facultyData, currentUser) {
    const newFaculty = {
      id: 'FAC-' + Date.now().toString(36).toUpperCase(),
      facultyCode: facultyData.facultyCode || `FAC-${(this.data.faculty.length + 1).toString().padStart(3, '0')}`,
      name: facultyData.name,
      departmentId: facultyData.departmentId,
      designation: facultyData.designation || 'Faculty Member',
      email: facultyData.email,
      phone: facultyData.phone || '',
      status: facultyData.status || 'Active'
    };

    this.data.faculty.push(newFaculty);

    // Also register a user persona for this faculty
    const newUser = {
      id: 'USR-' + newFaculty.id,
      username: 'fac_' + newFaculty.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10),
      role: 'faculty',
      name: newFaculty.name,
      title: `${newFaculty.designation}`,
      department: (this.getDepartmentById(newFaculty.departmentId) || {}).name || '',
      email: newFaculty.email,
      avatar: newFaculty.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
      linkedId: newFaculty.id
    };
    this.data.users.push(newUser);

    this.save();

    AuditService.createLog({
      action: 'Faculty Created',
      entityType: 'Faculty',
      entityId: newFaculty.id,
      previousValue: null,
      newValue: newFaculty,
      description: `Registered faculty member ${newFaculty.name} (${newFaculty.designation})`
    }, currentUser, this);

    return newFaculty;
  }

  updateFaculty(id, facultyData, currentUser) {
    const index = this.data.faculty.findIndex(f => f.id === id);
    if (index === -1) return null;

    const previous = { ...this.data.faculty[index] };
    this.data.faculty[index] = { ...previous, ...facultyData };
    this.save();

    AuditService.createLog({
      action: 'Faculty Updated',
      entityType: 'Faculty',
      entityId: id,
      previousValue: previous,
      newValue: this.data.faculty[index],
      description: `Updated master record for faculty ${this.data.faculty[index].name}`
    }, currentUser, this);

    return this.data.faculty[index];
  }

  // ==========================================
  // ACADEMIC AIDS
  // ==========================================
  getAcademicAids(includeDetails = true) {
    const aids = this.data.academicAids || [];
    if (!includeDetails) return aids;

    const today = Calculations.getTodayDateString();

    return aids.map(aid => {
      const dept = this.getDepartmentById(aid.departmentId);
      
      // Find current active allocation
      const currentAlloc = this.data.allocations.find(
        a => a.aidId === aid.id && a.status === 'Active' && a.startDate <= today && a.endDate >= today
      );

      let facultySupervisor = null;
      let allocationDetails = null;

      if (currentAlloc) {
        const fac = currentAlloc.facultyId ? this.getFacultyById(currentAlloc.facultyId) : null;
        const allocDept = currentAlloc.departmentId ? this.getDepartmentById(currentAlloc.departmentId) : dept;
        facultySupervisor = fac ? fac.name : (allocDept ? `${allocDept.name} (Direct)` : 'Department Office');
        
        allocationDetails = {
          ...currentAlloc,
          facultyName: fac ? fac.name : 'N/A',
          departmentName: allocDept ? allocDept.name : 'N/A',
          daysCompleted: Calculations.calculateDaysCompleted(currentAlloc.startDate, currentAlloc.endDate, today),
          daysRemaining: Calculations.calculateDaysRemaining(currentAlloc.startDate, currentAlloc.endDate, today),
          totalDays: Calculations.calculateAllocationDurationDays(currentAlloc.startDate, currentAlloc.endDate)
        };
      }

      // Calculate total work hours logged all time
      const totalMinutes = (this.data.dailyWorkEntries || [])
        .filter(e => e.aidId === aid.id)
        .reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

      return {
        ...aid,
        departmentName: dept ? dept.name : 'General',
        departmentCode: dept ? dept.code : '',
        currentAllocation: allocationDetails,
        currentSupervisor: facultySupervisor || 'Unassigned',
        totalHoursLogged: Math.round((totalMinutes / 60) * 10) / 10,
        totalMinutesLogged: totalMinutes
      };
    });
  }

  getAcademicAidById(id, includeDetails = true) {
    const aid = this.data.academicAids.find(a => a.id === id);
    if (!aid) return null;
    if (!includeDetails) return aid;
    
    const allDetailed = this.getAcademicAids(true);
    return allDetailed.find(a => a.id === id) || aid;
  }

  createAcademicAid(aidData, currentUser) {
    const newId = 'AID-' + (this.data.academicAids.length + 1).toString().padStart(3, '0');
    const newAid = {
      id: newId,
      aidCode: aidData.aidCode || `AID-2026-${(this.data.academicAids.length + 1).toString().padStart(3, '0')}`,
      empId: aidData.empId || `EMP-AID-${(100 + this.data.academicAids.length + 1)}`,
      name: aidData.name,
      email: aidData.email,
      phone: aidData.phone || '',
      departmentId: aidData.departmentId || 'DEP-001',
      status: aidData.status || 'Active',
      dateJoined: aidData.dateJoined || Calculations.getTodayDateString(),
      qualifications: aidData.qualifications || '',
      notes: aidData.notes || '',
      createdDate: new Date().toISOString(),
      lastUpdatedDate: new Date().toISOString()
    };

    this.data.academicAids.push(newAid);

    // Register user login persona
    const newUser = {
      id: 'USR-' + newAid.id,
      username: 'aid_' + newAid.name.toLowerCase().split(' ')[0],
      role: 'aid',
      name: newAid.name,
      title: `Academic Aid (${newAid.aidCode})`,
      department: (this.getDepartmentById(newAid.departmentId) || {}).name || '',
      email: newAid.email,
      avatar: newAid.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
      linkedId: newAid.id
    };
    this.data.users.push(newUser);

    this.save();

    AuditService.createLog({
      action: 'Academic Aid Created',
      entityType: 'AcademicAid',
      entityId: newAid.id,
      previousValue: null,
      newValue: newAid,
      description: `Registered new Academic Aid ${newAid.name} (${newAid.aidCode})`
    }, currentUser, this);

    return newAid;
  }

  updateAcademicAid(id, aidData, currentUser) {
    const index = this.data.academicAids.findIndex(a => a.id === id);
    if (index === -1) return null;

    const previous = { ...this.data.academicAids[index] };
    this.data.academicAids[index] = {
      ...previous,
      ...aidData,
      lastUpdatedDate: new Date().toISOString()
    };
    this.save();

    AuditService.createLog({
      action: 'Academic Aid Updated',
      entityType: 'AcademicAid',
      entityId: id,
      previousValue: previous,
      newValue: this.data.academicAids[index],
      description: `Updated master profile for Academic Aid ${this.data.academicAids[index].name}`
    }, currentUser, this);

    return this.data.academicAids[index];
  }

  toggleAidStatus(id, currentUser) {
    const aid = this.getAcademicAidById(id, false);
    if (!aid) return null;
    const newStatus = aid.status === 'Active' ? 'Inactive' : 'Active';
    return this.updateAcademicAid(id, { status: newStatus }, currentUser);
  }

  // ==========================================
  // ALLOCATION MANAGEMENT
  // ==========================================
  getAllocations(includeDetails = true) {
    this.reconcileAllocationStatuses();
    const list = this.data.allocations || [];
    if (!includeDetails) return list;

    const today = Calculations.getTodayDateString();

    return list.map(alloc => {
      const aid = this.getAcademicAidById(alloc.aidId, false);
      const faculty = alloc.facultyId ? this.getFacultyById(alloc.facultyId) : null;
      const dept = alloc.departmentId ? this.getDepartmentById(alloc.departmentId) : (faculty ? this.getDepartmentById(faculty.departmentId) : null);

      const totalDays = Calculations.calculateAllocationDurationDays(alloc.startDate, alloc.endDate);
      const daysCompleted = Calculations.calculateDaysCompleted(alloc.startDate, alloc.endDate, today);
      const daysRemaining = Calculations.calculateDaysRemaining(alloc.startDate, alloc.endDate, today);

      return {
        ...alloc,
        aidName: aid ? aid.name : 'Unknown Aid',
        aidCode: aid ? aid.aidCode : '',
        aidEmail: aid ? aid.email : '',
        facultyName: faculty ? faculty.name : 'N/A',
        facultyCode: faculty ? faculty.facultyCode : '',
        facultyDesignation: faculty ? faculty.designation : '',
        departmentName: dept ? dept.name : 'General',
        departmentCode: dept ? dept.code : '',
        totalDays,
        daysCompleted,
        daysRemaining,
        displayPeriod: `${Calculations.formatDate(alloc.startDate)} to ${Calculations.formatDate(alloc.endDate)}`,
        supervisorDisplay: faculty ? faculty.name : (dept ? `${dept.name} Office` : 'Direct Department')
      };
    }).sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
  }

  getAllocationById(id) {
    const all = this.getAllocations(true);
    return all.find(a => a.id === id) || null;
  }

  getActiveAllocationForAid(aidId, targetDate = null) {
    const checkDate = targetDate || Calculations.getTodayDateString();
    const all = this.getAllocations(true);
    return all.find(a => a.aidId === aidId && a.status === 'Active' && a.startDate <= checkDate && a.endDate >= checkDate) || null;
  }

  createAllocation(allocData, currentUser) {
    const today = Calculations.getTodayDateString();
    const newId = 'ALLOC-' + Date.now().toString(36).toUpperCase();
    const computedStatus = allocData.status || Calculations.determineAllocationStatus(allocData.startDate, allocData.endDate, null, today);

    const newAlloc = {
      id: newId,
      allocationCode: `ALC-${allocData.startDate.slice(0, 7)}-${(this.data.allocations.length + 1).toString().padStart(2, '0')}`,
      aidId: allocData.aidId,
      allocationType: allocData.allocationType || 'Faculty',
      facultyId: allocData.facultyId || null,
      departmentId: allocData.departmentId || null,
      workDescription: allocData.workDescription || '',
      startDate: allocData.startDate,
      endDate: allocData.endDate,
      expectedHoursPerDay: Number(allocData.expectedHoursPerDay) || 4,
      status: computedStatus,
      remarks: allocData.remarks || '',
      createdBy: currentUser ? currentUser.id : 'USR-ADMIN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.data.allocations.unshift(newAlloc);
    this.save();

    const aid = this.getAcademicAidById(newAlloc.aidId, false);
    const faculty = newAlloc.facultyId ? this.getFacultyById(newAlloc.facultyId) : null;

    AuditService.createLog({
      action: 'Allocation Created',
      entityType: 'Allocation',
      entityId: newAlloc.id,
      previousValue: null,
      newValue: newAlloc,
      description: `Created ${newAlloc.allocationType} allocation for ${aid ? aid.name : newAlloc.aidId} under ${faculty ? faculty.name : 'Department'} (${Calculations.formatDate(newAlloc.startDate)} - ${Calculations.formatDate(newAlloc.endDate)})`
    }, currentUser, this);

    return newAlloc;
  }

  modifyAllocation(id, updateData, currentUser) {
    const index = this.data.allocations.findIndex(a => a.id === id);
    if (index === -1) return null;

    const previous = { ...this.data.allocations[index] };
    const today = Calculations.getTodayDateString();

    const merged = {
      ...previous,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    if (updateData.startDate || updateData.endDate) {
      merged.status = Calculations.determineAllocationStatus(merged.startDate, merged.endDate, merged.status, today);
    }

    this.data.allocations[index] = merged;
    this.save();

    AuditService.createLog({
      action: updateData.endDate && updateData.endDate !== previous.endDate ? 'Allocation Extended/Modified' : 'Allocation Changed',
      entityType: 'Allocation',
      entityId: id,
      previousValue: previous,
      newValue: merged,
      description: `Modified allocation ${previous.allocationCode}: Period (${Calculations.formatDate(merged.startDate)} - ${Calculations.formatDate(merged.endDate)})`
    }, currentUser, this);

    return merged;
  }

  cancelAllocation(id, reason, currentUser) {
    const alloc = this.getAllocationById(id);
    if (!alloc) return null;

    const updated = this.modifyAllocation(id, {
      status: 'Cancelled',
      remarks: (alloc.remarks ? alloc.remarks + ' | ' : '') + `Cancelled: ${reason || 'Administrative action'}`
    }, currentUser);

    AuditService.createLog({
      action: 'Allocation Cancelled',
      entityType: 'Allocation',
      entityId: id,
      previousValue: { status: alloc.status },
      newValue: { status: 'Cancelled', cancellationReason: reason },
      description: `Cancelled allocation ${alloc.allocationCode} for ${alloc.aidName}`
    }, currentUser, this);

    return updated;
  }

  // ==========================================
  // DAILY WORK ENTRIES
  // ==========================================
  getDailyWorkEntries(includeDetails = true) {
    const entries = this.data.dailyWorkEntries || [];
    if (!includeDetails) return entries;

    return entries.map(entry => {
      const aid = this.getAcademicAidById(entry.aidId, false);
      const alloc = entry.allocationId ? this.data.allocations.find(a => a.id === entry.allocationId) : null;
      let faculty = null;
      let dept = null;

      if (alloc) {
        faculty = alloc.facultyId ? this.getFacultyById(alloc.facultyId) : null;
        dept = alloc.departmentId ? this.getDepartmentById(alloc.departmentId) : (faculty ? this.getDepartmentById(faculty.departmentId) : null);
      } else if (aid) {
        dept = this.getDepartmentById(aid.departmentId);
      }

      const tempAssoc = entry.temporaryAssignmentId 
        ? this.data.temporaryAssignments.find(t => t.id === entry.temporaryAssignmentId) 
        : null;

      return {
        ...entry,
        aidName: aid ? aid.name : 'Unknown Aid',
        aidCode: aid ? aid.aidCode : '',
        aidEmail: aid ? aid.email : '',
        facultyName: faculty ? faculty.name : 'Direct Dept / N/A',
        facultyId: faculty ? faculty.id : null,
        departmentName: dept ? dept.name : 'General',
        durationFormatted: Calculations.formatMinutes(entry.durationMinutes, true),
        durationShort: Calculations.formatMinutes(entry.durationMinutes, false),
        temporaryDetails: tempAssoc
      };
    }).sort((a, b) => new Date(b.date + 'T' + (b.startTime || '00:00')) - new Date(a.date + 'T' + (a.startTime || '00:00')));
  }

  getDailyWorkEntryById(id) {
    const all = this.getDailyWorkEntries(true);
    return all.find(e => e.id === id) || null;
  }

  createDailyWorkEntry(entryData, currentUser) {
    const duration = Calculations.calculateDurationMinutes(entryData.startTime, entryData.endTime);
    const newId = 'DWE-' + entryData.date.replace(/-/g, '') + '-' + Date.now().toString(36).slice(-4).toUpperCase();

    const newEntry = {
      id: newId,
      aidId: entryData.aidId,
      date: entryData.date,
      allocationId: entryData.allocationId || null,
      isTemporary: !!entryData.isTemporary,
      temporaryAssignmentId: entryData.temporaryAssignmentId || null,
      workType: entryData.workType || 'Regular Assigned Work',
      workDescription: entryData.workDescription,
      startTime: entryData.startTime,
      endTime: entryData.endTime,
      durationMinutes: duration,
      remarks: entryData.remarks || '',
      facultyRemarks: '',
      status: 'Submitted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.data.dailyWorkEntries.unshift(newEntry);
    this.save();

    const aid = this.getAcademicAidById(newEntry.aidId, false);

    AuditService.createLog({
      action: 'Daily Work Added',
      entityType: 'DailyWorkEntry',
      entityId: newEntry.id,
      previousValue: null,
      newValue: newEntry,
      description: `Logged ${Calculations.formatMinutes(duration)} work (${newEntry.workType}) on ${Calculations.formatDate(newEntry.date)} by ${aid ? aid.name : newEntry.aidId}`
    }, currentUser, this);

    return newEntry;
  }

  updateDailyWorkEntry(id, updateData, currentUser) {
    const index = this.data.dailyWorkEntries.findIndex(e => e.id === id);
    if (index === -1) return null;

    const previous = { ...this.data.dailyWorkEntries[index] };
    const merged = { ...previous, ...updateData, updatedAt: new Date().toISOString() };

    if (updateData.startTime && updateData.endTime) {
      merged.durationMinutes = Calculations.calculateDurationMinutes(updateData.startTime, updateData.endTime);
    }

    this.data.dailyWorkEntries[index] = merged;
    this.save();

    AuditService.createLog({
      action: updateData.facultyRemarks !== undefined ? 'Daily Work Reviewed' : 'Daily Work Edited',
      entityType: 'DailyWorkEntry',
      entityId: id,
      previousValue: previous,
      newValue: merged,
      description: updateData.facultyRemarks 
        ? `Faculty added supervisory remarks on daily work entry` 
        : `Updated daily work submission for date ${Calculations.formatDate(merged.date)}`
    }, currentUser, this);

    return merged;
  }

  deleteDailyWorkEntry(id, currentUser) {
    const index = this.data.dailyWorkEntries.findIndex(e => e.id === id);
    if (index === -1) return false;

    const previous = this.data.dailyWorkEntries[index];
    this.data.dailyWorkEntries.splice(index, 1);
    this.save();

    AuditService.createLog({
      action: 'Daily Work Deleted',
      entityType: 'DailyWorkEntry',
      entityId: id,
      previousValue: previous,
      newValue: null,
      description: `Deleted daily work record from date ${Calculations.formatDate(previous.date)}`
    }, currentUser, this);

    return true;
  }

  // ==========================================
  // TEMPORARY / ONE-DAY ASSIGNMENTS
  // ==========================================
  getTemporaryAssignments(includeDetails = true) {
    const list = this.data.temporaryAssignments || [];
    if (!includeDetails) return list;

    return list.map(item => {
      const aid = this.getAcademicAidById(item.aidId, false);
      const activeAlloc = this.getActiveAllocationForAid(item.aidId, item.date);

      return {
        ...item,
        aidName: aid ? aid.name : 'Unknown Aid',
        aidCode: aid ? aid.aidCode : '',
        regularSupervisor: activeAlloc ? (activeAlloc.facultyName || activeAlloc.departmentName) : 'Unassigned',
        durationFormatted: Calculations.formatMinutes(item.durationMinutes, true)
      };
    }).sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  createTemporaryAssignment(tempData, currentUser) {
    const duration = Calculations.calculateDurationMinutes(tempData.startTime, tempData.endTime);
    const newTempId = 'TEMP-' + Date.now().toString(36).toUpperCase();

    const newTemp = {
      id: newTempId,
      aidId: tempData.aidId,
      date: tempData.date,
      category: tempData.category || 'Temporary Assignment',
      assignedBy: tempData.assignedBy || 'Department Authority',
      departmentOrFaculty: tempData.departmentOrFaculty || 'Other Department',
      reason: tempData.reason || '',
      description: tempData.description || '',
      startTime: tempData.startTime,
      endTime: tempData.endTime,
      durationMinutes: duration,
      remarks: tempData.remarks || '',
      createdAt: new Date().toISOString()
    };

    this.data.temporaryAssignments.unshift(newTemp);

    // Also auto-create a corresponding DailyWorkEntry flagged as isTemporary = true
    // so it shows up in daily hours tracking, while preserving permanent allocation
    const currentAlloc = this.getActiveAllocationForAid(tempData.aidId, tempData.date);

    const workEntry = {
      id: 'DWE-TEMP-' + newTempId,
      aidId: tempData.aidId,
      date: tempData.date,
      allocationId: currentAlloc ? currentAlloc.id : null,
      isTemporary: true,
      temporaryAssignmentId: newTempId,
      workType: tempData.category || 'Temporary Work',
      workDescription: `[Temporary Assignment: ${tempData.departmentOrFaculty}] ${tempData.description} (Assigned by: ${tempData.assignedBy})`,
      startTime: tempData.startTime,
      endTime: tempData.endTime,
      durationMinutes: duration,
      remarks: `Reason: ${tempData.reason}. ${tempData.remarks || ''}`,
      facultyRemarks: '',
      status: 'Submitted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.data.dailyWorkEntries.unshift(workEntry);
    this.save();

    const aid = this.getAcademicAidById(tempData.aidId, false);

    AuditService.createLog({
      action: 'Temporary Assignment Added',
      entityType: 'TemporaryAssignment',
      entityId: newTempId,
      previousValue: null,
      newValue: newTemp,
      description: `Logged temporary one-day assignment for ${aid ? aid.name : tempData.aidId} to ${tempData.departmentOrFaculty} for ${Calculations.formatMinutes(duration)}. Permanent allocation remained unchanged.`
    }, currentUser, this);

    return newTemp;
  }

  // ==========================================
  // HOLIDAYS
  // ==========================================
  getHolidays() {
    return (this.data.holidays || []).sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  addHoliday(holidayData, currentUser) {
    const newHoliday = {
      id: 'HOL-' + Date.now().toString(36).toUpperCase(),
      date: holidayData.date,
      name: holidayData.name,
      type: holidayData.type || 'Institutional Holiday'
    };
    this.data.holidays.push(newHoliday);
    this.save();

    AuditService.createLog({
      action: 'Holiday Added',
      entityType: 'Holiday',
      entityId: newHoliday.id,
      previousValue: null,
      newValue: newHoliday,
      description: `Added institutional holiday: ${newHoliday.name} (${Calculations.formatDate(newHoliday.date)})`
    }, currentUser, this);

    return newHoliday;
  }

  deleteHoliday(id, currentUser) {
    const idx = this.data.holidays.findIndex(h => h.id === id);
    if (idx === -1) return false;
    const removed = this.data.holidays.splice(idx, 1)[0];
    this.save();

    AuditService.createLog({
      action: 'Holiday Removed',
      entityType: 'Holiday',
      entityId: id,
      previousValue: removed,
      newValue: null,
      description: `Removed holiday: ${removed.name} (${Calculations.formatDate(removed.date)})`
    }, currentUser, this);

    return true;
  }

  // ==========================================
  // AUDIT LOGS
  // ==========================================
  getAuditLogs() {
    return (this.data.auditLogs || []).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // ==========================================
  // DASHBOARD & ANALYTICS AGGREGATIONS
  // ==========================================
  getAdminDashboardStats(targetDate = null) {
    const date = targetDate || Calculations.getTodayDateString();
    const aids = this.getAcademicAids(true);
    const activeAids = aids.filter(a => a.status === 'Active');

    const currentlyAssigned = activeAids.filter(a => a.currentAllocation !== null);
    const unassignedAids = activeAids.filter(a => a.currentAllocation === null);

    const todayEntries = this.getDailyWorkEntries(true).filter(e => e.date === date);
    
    // Total hours logged today
    const totalMinutesToday = todayEntries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);
    const totalHoursToday = Math.round((totalMinutesToday / 60) * 10) / 10;

    // Unique aids who submitted work today
    const submittedAidIds = new Set(todayEntries.map(e => e.aidId));
    const submittedCount = activeAids.filter(a => submittedAidIds.has(a.id)).length;
    const pendingCount = Math.max(0, activeAids.length - submittedCount);

    // Temporary work entries today
    const tempEntriesToday = todayEntries.filter(e => e.isTemporary);

    // Table rows of all active aids with today's status
    const aidStatusRows = activeAids.map(aid => {
      const entriesForAid = todayEntries.filter(e => e.aidId === aid.id);
      const submitted = entriesForAid.length > 0;
      const aidTotalMinutes = entriesForAid.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);
      
      const alloc = aid.currentAllocation;
      return {
        aidId: aid.id,
        aidCode: aid.aidCode,
        aidName: aid.name,
        department: aid.departmentName,
        currentAllocation: alloc ? alloc.allocationType : 'Unassigned',
        faculty: alloc ? alloc.facultyName : 'N/A',
        allocationPeriod: alloc ? `${Calculations.formatDate(alloc.startDate)} - ${Calculations.formatDate(alloc.endDate)}` : 'N/A',
        daysRemaining: alloc ? alloc.daysRemaining : 0,
        todaySubmitted: submitted,
        todayHoursFormatted: Calculations.formatMinutes(aidTotalMinutes, false),
        todayMinutes: aidTotalMinutes,
        todayEntriesCount: entriesForAid.length,
        status: aid.status
      };
    });

    return {
      date,
      totalAids: aids.length,
      activeAidsCount: activeAids.length,
      assignedCount: currentlyAssigned.length,
      unassignedCount: unassignedAids.length,
      submittedCount,
      pendingCount,
      totalHoursToday,
      totalMinutesToday,
      tempAssignmentsTodayCount: tempEntriesToday.length,
      aidStatusRows
    };
  }

  getMissingSubmissionsForDate(targetDate = null) {
    const date = targetDate || Calculations.getTodayDateString();
    const isWeekend = Calculations.isWeekend(date);
    const holiday = Calculations.isHoliday(date, this.data.holidays);

    const activeAids = this.getAcademicAids(true).filter(a => a.status === 'Active');
    const dayEntries = (this.data.dailyWorkEntries || []).filter(e => e.date === date);
    const submittedAidIds = new Set(dayEntries.map(e => e.aidId));

    const missingAids = activeAids.filter(a => !submittedAidIds.has(a.id)).map(a => {
      return {
        aidId: a.id,
        aidCode: a.aidCode,
        aidName: a.name,
        email: a.email,
        phone: a.phone,
        department: a.departmentName,
        supervisor: a.currentSupervisor,
        currentAllocation: a.currentAllocation
      };
    });

    return {
      date,
      isWeekend,
      holiday,
      isNonWorkingDay: isWeekend || !!holiday,
      totalActiveAids: activeAids.length,
      submittedCount: activeAids.length - missingAids.length,
      missingCount: missingAids.length,
      missingAids
    };
  }

  getFacultyDashboardStats(facultyId, targetDate = null) {
    const date = targetDate || Calculations.getTodayDateString();
    const faculty = this.getFacultyById(facultyId);
    if (!faculty) return null;

    // Get all allocations assigned to this faculty
    const allAllocations = this.getAllocations(true).filter(a => a.facultyId === facultyId);
    const activeAllocations = allAllocations.filter(a => a.status === 'Active' && a.startDate <= date && a.endDate >= date);
    const assignedAidIds = new Set(activeAllocations.map(a => a.aidId));

    // Daily work entries submitted by these aids
    const allAssignedWorkEntries = this.getDailyWorkEntries(true).filter(
      e => assignedAidIds.has(e.aidId) || allAllocations.some(a => a.id === e.allocationId)
    );

    const todayEntries = allAssignedWorkEntries.filter(e => e.date === date);
    const pendingReviewCount = allAssignedWorkEntries.filter(e => e.status === 'Submitted').length;

    const totalMinutesLogged = allAssignedWorkEntries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

    return {
      faculty,
      activeAssignedAidsCount: activeAllocations.length,
      activeAllocations,
      allAllocations,
      todayEntries,
      pendingReviewCount,
      totalHoursSupervised: Math.round((totalMinutesLogged / 60) * 10) / 10,
      recentEntries: allAssignedWorkEntries.slice(0, 10)
    };
  }

  getAidDashboardStats(aidId, targetDate = null) {
    const date = targetDate || Calculations.getTodayDateString();
    const aid = this.getAcademicAidById(aidId, true);
    if (!aid) return null;

    const currentAlloc = this.getActiveAllocationForAid(aidId, date);
    const todayEntries = this.getDailyWorkEntries(true).filter(e => e.aidId === aidId && e.date === date);
    const todayMinutes = todayEntries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

    const allMyEntries = this.getDailyWorkEntries(true).filter(e => e.aidId === aidId);
    const totalMinutesAllTime = allMyEntries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

    const myAllocations = this.getAllocations(true).filter(a => a.aidId === aidId);
    const myTempAssignments = this.getTemporaryAssignments(true).filter(t => t.aidId === aidId);

    return {
      aid,
      currentAllocation: currentAlloc,
      hasSubmittedToday: todayEntries.length > 0,
      todayEntries,
      todayHoursFormatted: Calculations.formatMinutes(todayMinutes, true),
      todayMinutes,
      totalHoursAllTimeFormatted: Calculations.formatMinutes(totalMinutesAllTime, true),
      totalMinutesAllTime,
      allocationsCount: myAllocations.length,
      tempAssignmentsCount: myTempAssignments.length,
      recentEntries: allMyEntries.slice(0, 8)
    };
  }

  getAidProfileData(aidId) {
    const aid = this.getAcademicAidById(aidId, true);
    if (!aid) return null;

    const allocations = this.getAllocations(true).filter(a => a.aidId === aidId);
    const dailyEntries = this.getDailyWorkEntries(true).filter(e => e.aidId === aidId);
    const tempAssignments = this.getTemporaryAssignments(true).filter(t => t.aidId === aidId);

    // List of unique faculty members worked under
    const facultyMap = new Map();
    allocations.forEach(a => {
      if (a.facultyId && a.facultyName && a.facultyName !== 'N/A') {
        if (!facultyMap.has(a.facultyId)) {
          facultyMap.set(a.facultyId, {
            id: a.facultyId,
            name: a.facultyName,
            designation: a.facultyDesignation,
            department: a.departmentName,
            period: `${Calculations.formatDate(a.startDate)} - ${Calculations.formatDate(a.endDate)}`
          });
        }
      }
    });

    const totalMinutes = dailyEntries.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

    // Build timeline items (allocations + temporary assignments)
    const timelineItems = [
      ...allocations.map(a => ({
        type: 'allocation',
        id: a.id,
        date: a.startDate,
        endDate: a.endDate,
        title: `${a.allocationType}: ${a.facultyName !== 'N/A' ? a.facultyName : a.departmentName}`,
        subtitle: a.workDescription,
        status: a.status,
        durationDays: a.totalDays,
        badge: a.allocationType
      })),
      ...tempAssignments.map(t => ({
        type: 'temporary',
        id: t.id,
        date: t.date,
        endDate: t.date,
        title: `Temporary Assignment: ${t.departmentOrFaculty}`,
        subtitle: `${t.category} (${t.durationFormatted}) - ${t.description}`,
        status: 'Completed',
        durationDays: 1,
        badge: 'Temporary Work'
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    return {
      aid,
      allocations,
      dailyEntries,
      tempAssignments,
      facultyWorkedUnder: Array.from(facultyMap.values()),
      totalMinutes,
      totalHoursFormatted: Calculations.formatMinutes(totalMinutes, true),
      timelineItems
    };
  }
}

export const Storage = new StorageManager();
