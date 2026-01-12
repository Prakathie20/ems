import React, { useState, useEffect } from 'react';
import { 
  Users, Calendar, Clock, LogOut, CheckCircle, XCircle, 
  BarChart3, UserPlus, FileText, AlertCircle, Menu, X,
  ChevronRight, Building
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

// --- MOCK DATA & TYPES ---

type Role = 'ADMIN' | 'EMPLOYEE';

interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  department?: string;
  status: 'Active' | 'Inactive';
}

interface Attendance {
  id: number;
  employeeId: number;
  date: string;
  punchIn: string | null;
  punchOut: string | null;
  status: 'Present' | 'Absent' | 'Half Day';
  hours: number;
}

interface Leave {
  id: number;
  employeeId: number;
  employeeName: string;
  type: 'Full Day' | 'Half Day' | 'Permission';
  reason: string;
  startDate: string;
  endDate: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  remarks?: string;
}

const INITIAL_USERS: User[] = [
  { id: 1, name: 'Admin User', email: 'admin@company.com', role: 'ADMIN', status: 'Active' },
  { id: 2, name: 'John Doe', email: 'john@company.com', role: 'EMPLOYEE', department: 'Engineering', status: 'Active' },
  { id: 3, name: 'Jane Smith', email: 'jane@company.com', role: 'EMPLOYEE', department: 'HR', status: 'Active' },
  { id: 4, name: 'Mike Johnson', email: 'mike@company.com', role: 'EMPLOYEE', department: 'Marketing', status: 'Inactive' },
];

const INITIAL_ATTENDANCE: Attendance[] = [
  { id: 101, employeeId: 2, date: '2023-10-24', punchIn: '09:00', punchOut: '17:00', status: 'Present', hours: 8 },
  { id: 102, employeeId: 2, date: '2023-10-25', punchIn: '09:15', punchOut: '17:15', status: 'Present', hours: 8 },
  { id: 103, employeeId: 2, date: '2023-10-26', punchIn: '09:00', punchOut: null, status: 'Present', hours: 0 },
  { id: 201, employeeId: 3, date: '2023-10-24', punchIn: '09:30', punchOut: '18:30', status: 'Present', hours: 9 },
];

const INITIAL_LEAVES: Leave[] = [
  { id: 1, employeeId: 2, employeeName: 'John Doe', type: 'Full Day', reason: 'Sick Leave', startDate: '2023-10-28', endDate: '2023-10-28', status: 'Pending' },
  { id: 2, employeeId: 3, employeeName: 'Jane Smith', type: 'Permission', reason: 'Bank work', startDate: '2023-10-29', endDate: '2023-10-29', status: 'Approved', remarks: 'Granted' },
];

// --- COMPONENTS ---

// 1. Login Component
const Login = ({ onLogin }: { onLogin: (role: Role, email: string) => void }) => {
  const [email, setEmail] = useState('admin@company.com');
  const [password, setPassword] = useState('password');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulation logic
    if (email.includes('admin')) onLogin('ADMIN', email);
    else onLogin('EMPLOYEE', email);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
        <div className="flex justify-center mb-6">
          <div className="bg-blue-600 p-3 rounded-full">
            <Building className="text-white w-8 h-8" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">EMS Portal</h2>
        <p className="text-center text-gray-500 mb-8">Employee Management System</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
            Sign In
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
          <p className="font-semibold mb-2">Demo Credentials:</p>
          <div className="flex justify-between items-center mb-1">
            <span>Admin:</span>
            <code className="bg-gray-200 px-2 py-0.5 rounded cursor-pointer" onClick={() => setEmail('admin@company.com')}>admin@company.com</code>
          </div>
          <div className="flex justify-between items-center">
            <span>Employee:</span>
            <code className="bg-gray-200 px-2 py-0.5 rounded cursor-pointer" onClick={() => setEmail('john@company.com')}>john@company.com</code>
          </div>
          <p className="text-xs text-center mt-2 text-gray-400">Password: any</p>
        </div>
      </div>
    </div>
  );
};

// 2. Admin Dashboard
const AdminDashboard = ({ 
  users, setUsers, leaves, setLeaves, attendance 
}: { 
  users: User[], setUsers: any, leaves: Leave[], setLeaves: any, attendance: Attendance[] 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'employees' | 'leaves'>('overview');
  
  // Stats
  const totalEmployees = users.filter(u => u.role === 'EMPLOYEE').length;
  const presentToday = 3; // Mocked for visuals
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').length;

  // Chart Data
  const attendanceData = [
    { name: 'Mon', present: 12, absent: 2 },
    { name: 'Tue', present: 14, absent: 0 },
    { name: 'Wed', present: 13, absent: 1 },
    { name: 'Thu', present: 14, absent: 0 },
    { name: 'Fri', present: 11, absent: 3 },
  ];

  const handleLeaveAction = (id: number, status: 'Approved' | 'Rejected') => {
    setLeaves(leaves.map((l) => l.id === id ? { ...l, status } : l));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>
      
      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b">
        {['overview', 'employees', 'leaves'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`pb-2 px-1 capitalize ${activeTab === tab ? 'border-b-2 border-blue-600 text-blue-600 font-medium' : 'text-gray-500'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Employees</p>
                  <h3 className="text-3xl font-bold">{totalEmployees}</h3>
                </div>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Users size={20} />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Present Today</p>
                  <h3 className="text-3xl font-bold text-green-600">{presentToday}</h3>
                </div>
                <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                  <CheckCircle size={20} />
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Pending Requests</p>
                  <h3 className="text-3xl font-bold text-amber-500">{pendingLeaves}</h3>
                </div>
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                  <FileText size={20} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-4">Weekly Attendance Trends</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="present" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="absent" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'employees' && (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="flex justify-between p-4 border-b bg-gray-50 items-center">
            <h3 className="font-semibold">Employee List</h3>
            <button className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-blue-700">
              <UserPlus size={16} /> Add New
            </button>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Department</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.filter(u => u.role === 'EMPLOYEE').map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium">{user.name} <br/><span className="text-xs text-gray-400 font-normal">{user.email}</span></td>
                  <td className="p-4">{user.department}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <button className="text-blue-600 hover:underline">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'leaves' && (
        <div className="space-y-4">
          {leaves.length === 0 ? <p className="text-gray-500">No requests found.</p> : leaves.map(leave => (
            <div key={leave.id} className="bg-white p-4 rounded-xl shadow-sm border flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold">{leave.employeeName}</span>
                  <span className="text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-600">{leave.type}</span>
                </div>
                <p className="text-sm text-gray-600 mb-1">{leave.reason}</p>
                <p className="text-xs text-gray-400">{leave.startDate} to {leave.endDate}</p>
              </div>
              <div className="flex items-center gap-3">
                {leave.status === 'Pending' ? (
                  <>
                    <button onClick={() => handleLeaveAction(leave.id, 'Approved')} className="p-2 rounded-full bg-green-50 text-green-600 hover:bg-green-100"><CheckCircle size={20}/></button>
                    <button onClick={() => handleLeaveAction(leave.id, 'Rejected')} className="p-2 rounded-full bg-red-50 text-red-600 hover:bg-red-100"><XCircle size={20}/></button>
                  </>
                ) : (
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${leave.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {leave.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 3. Employee Dashboard
const EmployeeDashboard = ({ 
  user, attendance, setAttendance, leaves, setLeaves 
}: { 
  user: User, attendance: Attendance[], setAttendance: any, leaves: Leave[], setLeaves: any 
}) => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'leaves'>('attendance');
  
  // Logic for Punch In/Out
  const today = new Date().toISOString().split('T')[0];
  const todaysRecord = attendance.find(a => a.employeeId === user.id && a.date === today);
  const isPunchedIn = todaysRecord && todaysRecord.punchIn && !todaysRecord.punchOut;

  const handlePunch = () => {
    if (isPunchedIn) {
      // Punch Out logic
      const updated = attendance.map(a => {
        if (a.id === todaysRecord?.id) {
          return { ...a, punchOut: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), hours: 9 }; // Mock calc
        }
        return a;
      });
      setAttendance(updated);
    } else {
      // Punch In logic
      if (todaysRecord?.punchOut) {
        alert("You have already completed your day!");
        return;
      }
      const newRecord: Attendance = {
        id: Date.now(),
        employeeId: user.id,
        date: today,
        punchIn: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
        punchOut: null,
        status: 'Present',
        hours: 0
      };
      setAttendance([...attendance, newRecord]);
    }
  };

  // Logic for Leave Request
  const [leaveForm, setLeaveForm] = useState({ type: 'Full Day', reason: '', start: '', end: '' });
  const submitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    const newLeave: Leave = {
      id: Date.now(),
      employeeId: user.id,
      employeeName: user.name,
      type: leaveForm.type as any,
      reason: leaveForm.reason,
      startDate: leaveForm.start,
      endDate: leaveForm.end,
      status: 'Pending'
    };
    setLeaves([...leaves, newLeave]);
    setLeaveForm({ type: 'Full Day', reason: '', start: '', end: '' });
    alert("Leave request submitted!");
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Hello, {user.name}</h1>
          <p className="text-gray-500">{user.department} Dept</p>
        </div>
        <button 
          onClick={handlePunch}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold shadow-lg transition transform active:scale-95 ${
            isPunchedIn 
              ? 'bg-red-500 hover:bg-red-600 text-white' 
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          <Clock size={20} />
          {isPunchedIn ? 'Punch Out' : 'Punch In'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-gray-500 text-sm mb-1">Today's Status</h3>
            <div className="flex justify-between items-center mt-2">
              <div>
                <p className="text-sm text-gray-400">Punch In</p>
                <p className="text-xl font-semibold">{todaysRecord?.punchIn || '--:--'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400 text-right">Punch Out</p>
                <p className="text-xl font-semibold text-right">{todaysRecord?.punchOut || '--:--'}</p>
              </div>
            </div>
         </div>
         <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-gray-500 text-sm mb-1">Total Hours (This Month)</h3>
            <p className="text-3xl font-bold text-blue-600">142.5 <span className="text-sm text-gray-400 font-normal">hrs</span></p>
         </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="flex border-b">
          <button 
            onClick={() => setActiveTab('attendance')}
            className={`flex-1 py-4 text-center font-medium ${activeTab === 'attendance' ? 'bg-gray-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
          >
            History
          </button>
          <button 
             onClick={() => setActiveTab('leaves')}
             className={`flex-1 py-4 text-center font-medium ${activeTab === 'leaves' ? 'bg-gray-50 text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
          >
            Request Leave
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'attendance' ? (
             <div className="space-y-4">
               {attendance.filter(a => a.employeeId === user.id).map(record => (
                 <div key={record.id} className="flex justify-between items-center py-3 border-b last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                        <Calendar size={18} />
                      </div>
                      <span className="font-medium">{record.date}</span>
                    </div>
                    <div className="flex gap-8 text-sm">
                      <span className="text-green-600 font-medium">{record.punchIn}</span>
                      <span className="text-red-500 font-medium">{record.punchOut || 'Active'}</span>
                      <span className="text-gray-600 w-12 text-right">{record.hours}h</span>
                    </div>
                 </div>
               ))}
             </div>
          ) : (
            <div>
              <form onSubmit={submitLeave} className="space-y-4 max-w-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Start Date</label>
                    <input required type="date" className="w-full border p-2 rounded" onChange={e => setLeaveForm({...leaveForm, start: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">End Date</label>
                    <input required type="date" className="w-full border p-2 rounded" onChange={e => setLeaveForm({...leaveForm, end: e.target.value})} />
                  </div>
                </div>
                <div>
                   <label className="block text-sm font-medium mb-1">Type</label>
                   <select className="w-full border p-2 rounded" onChange={e => setLeaveForm({...leaveForm, type: e.target.value})}>
                     <option>Full Day</option>
                     <option>Half Day</option>
                     <option>Permission</option>
                   </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Reason</label>
                  <textarea required className="w-full border p-2 rounded" rows={3} onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})}></textarea>
                </div>
                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">Submit Request</button>
              </form>

              <div className="mt-8">
                <h4 className="font-semibold mb-4">My Requests</h4>
                {leaves.filter(l => l.employeeId === user.id).map(leave => (
                  <div key={leave.id} className="border p-3 rounded-lg mb-2 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-sm">{leave.type} - {leave.reason}</p>
                      <p className="text-xs text-gray-400">{leave.startDate}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${leave.status === 'Approved' ? 'bg-green-100 text-green-700' : leave.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {leave.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP SHELL ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // "Database" States
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [attendance, setAttendance] = useState<Attendance[]>(INITIAL_ATTENDANCE);
  const [leaves, setLeaves] = useState<Leave[]>(INITIAL_LEAVES);

  const handleLogin = (role: Role, email: string) => {
    // In a real app, verify password hash here
    const user = users.find(u => u.email === email);
    if (user) {
      setCurrentUser(user);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - Mobile Friendly Hidden on small */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white p-4">
        <div className="flex items-center gap-2 mb-10 px-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold">E</div>
          <span className="text-lg font-bold">EMS Corp</span>
        </div>
        
        <nav className="flex-1 space-y-2">
          <div className="px-4 py-2 bg-slate-800 rounded-lg text-sm font-medium flex items-center gap-3">
            <BarChart3 size={18} /> Dashboard
          </div>
          {/* Mock Links */}
          <div className="px-4 py-2 text-slate-400 text-sm font-medium flex items-center gap-3 hover:text-white cursor-pointer">
            <Users size={18} /> Directory
          </div>
          <div className="px-4 py-2 text-slate-400 text-sm font-medium flex items-center gap-3 hover:text-white cursor-pointer">
            <Calendar size={18} /> Calendar
          </div>
        </nav>

        <div className="mt-auto border-t border-slate-800 pt-4">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-xs">
              {currentUser.name.charAt(0)}
            </div>
            <div className="text-sm overflow-hidden">
              <p className="font-medium truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-400 truncate">{currentUser.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 text-sm text-red-400 hover:bg-slate-800 py-2 rounded-lg transition">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b p-4 md:hidden flex justify-between items-center sticky top-0 z-10">
           <span className="font-bold">EMS Corp</span>
           <button onClick={handleLogout}><LogOut size={20} className="text-gray-600" /></button>
        </header>
        
        {currentUser.role === 'ADMIN' ? (
          <AdminDashboard 
            users={users} setUsers={setUsers} 
            leaves={leaves} setLeaves={setLeaves}
            attendance={attendance}
          />
        ) : (
          <EmployeeDashboard 
            user={currentUser}
            attendance={attendance} setAttendance={setAttendance}
            leaves={leaves} setLeaves={setLeaves}
          />
        )}
      </main>
    </div>
  );
}
