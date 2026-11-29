import fs from 'fs';
import path from 'path';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  password: string;
  createdAt: string;
  updatedAt?: string;
}

interface IssueReport {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  status: 'pending' | 'in-progress' | 'resolved';
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface Database {
  users: User[];
  reports: IssueReport[];
}

const DB_FILE = path.join(process.cwd(), 'data.json');

// Initialize database file if it doesn't exist
function initializeDB(): void {
  if (!fs.existsSync(DB_FILE)) {
    const initialData: Database = { users: [], reports: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
  }
}

// Read database
function readDB(): Database {
  initializeDB();
  const data = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data);
}

// Write database
function writeDB(data: Database): void {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// User operations
export function getUsers(): User[] {
  return readDB().users;
}

export function getUserById(id: string): User | undefined {
  return readDB().users.find(user => user.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  return readDB().users.find(user => user.email === email);
}

export function addUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const db = readDB();
  const newUser: User = {
    ...user,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeDB(db);
  return newUser;
}

export function updateUser(id: string, updates: Partial<User>): User | null {
  const db = readDB();
  const userIndex = db.users.findIndex(user => user.id === id);
  if (userIndex === -1) return null;

  db.users[userIndex] = { ...db.users[userIndex], ...updates, updatedAt: new Date().toISOString() };
  writeDB(db);
  return db.users[userIndex];
}

export function deleteUser(id: string): boolean {
  const db = readDB();
  const initialLength = db.users.length;
  db.users = db.users.filter(user => user.id !== id);
  if (db.users.length < initialLength) {
    writeDB(db);
    return true;
  }
  return false;
}

// Report operations
export function getReports(): IssueReport[] {
  return readDB().reports;
}

export function getReportById(id: string): IssueReport | undefined {
  return readDB().reports.find(report => report.id === id);
}

export function getReportsByUserId(userId: string): IssueReport[] {
  return readDB().reports.filter(report => report.userId === userId);
}

export function addReport(report: Omit<IssueReport, 'id' | 'createdAt' | 'updatedAt'>): IssueReport {
  const db = readDB();
  const newReport: IssueReport = {
    ...report,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.reports.push(newReport);
  writeDB(db);
  return newReport;
}

export function updateReport(id: string, updates: Partial<IssueReport>): IssueReport | null {
  const db = readDB();
  const reportIndex = db.reports.findIndex(report => report.id === id);
  if (reportIndex === -1) return null;

  db.reports[reportIndex] = { ...db.reports[reportIndex], ...updates, updatedAt: new Date().toISOString() };
  writeDB(db);
  return db.reports[reportIndex];
}

export function deleteReport(id: string): boolean {
  const db = readDB();
  const initialLength = db.reports.length;
  db.reports = db.reports.filter(report => report.id !== id);
  if (db.reports.length < initialLength) {
    writeDB(db);
    return true;
  }
  return false;
}

// Display data functions
export function showUsers(): void {
  const users = getUsers();
  console.log('Users:', users);
}

export function showReports(): void {
  const reports = getReports();
  console.log('Reports:', reports);
}

export function showAllData(): void {
  const db = readDB();
  console.log('All Database Data:', db);
}

// Real-time enhanced functions
import { emitRealtimeUpdate } from './realtime';

export function addUserRealtime(user: Omit<User, 'id' | 'createdAt'>): User {
  const newUser = addUser(user);
  emitRealtimeUpdate('userAdded', newUser);
  emitRealtimeUpdate('analyticsUpdate', { userCount: getUsers().length });
  return newUser;
}

export function addReportRealtime(report: Omit<IssueReport, 'id' | 'createdAt' | 'updatedAt'>): IssueReport {
  const newReport = addReport(report);
  emitRealtimeUpdate('reportAdded', newReport);
  emitRealtimeUpdate('analyticsUpdate', {
    reportCount: getReports().length,
    pendingReports: getReports().filter(r => r.status === 'pending').length
  });
  return newReport;
}

export function updateReportRealtime(id: string, updates: Partial<IssueReport>): IssueReport | null {
  const updatedReport = updateReport(id, updates);
  if (updatedReport) {
    emitRealtimeUpdate('reportUpdated', updatedReport);
    emitRealtimeUpdate('analyticsUpdate', {
      reportCount: getReports().length,
      pendingReports: getReports().filter(r => r.status === 'pending').length,
      inProgressReports: getReports().filter(r => r.status === 'in-progress').length,
      resolvedReports: getReports().filter(r => r.status === 'resolved').length
    });
  }
  return updatedReport;
}

// Analytics functions
export function getAnalyticsData() {
  const reports = getReports();
  const users = getUsers();

  return {
    totalUsers: users.length,
    totalReports: reports.length,
    pendingReports: reports.filter(r => r.status === 'pending').length,
    inProgressReports: reports.filter(r => r.status === 'in-progress').length,
    resolvedReports: reports.filter(r => r.status === 'resolved').length,
    reportsByCategory: reports.reduce((acc, report) => {
      acc[report.category] = (acc[report.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    recentReports: reports.slice(-10).reverse(),
    activeUsers: users.filter(u => u.role === 'user').length,
    adminUsers: users.filter(u => u.role === 'admin').length
  };
}
