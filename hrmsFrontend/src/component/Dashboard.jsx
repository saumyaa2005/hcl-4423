import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  markAttendance,
  punchOutAttendance,
  getEmployeeAttendanceHistory,
  getTodayAttendance,
  getMonthlyAttendanceSummary,
  getPayrollHistory,
  getEmployeeDetails,
  updateEmployeeDesignation,
  deleteEmployeeById,
  getAttendanceById
} from '../utils/api';
import confetti from 'canvas-confetti';
import {
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  User,
  Briefcase,
  Layers,
  Mail,
  IdCard,
  Search,
  Download,
  RefreshCw,
  ShieldCheck,
  Play,
  Square,
  ArrowRight,
  Wallet,
  TrendingUp,
  Trash2,
  Award,
  X
} from 'lucide-react';

function getTodayLocalStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatINR(value) {
  if (value === null || value === undefined || isNaN(Number(value))) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(value));
}

export default function Dashboard() {
  const { user, loginUser, logoutUser } = useAuth();
  const navigate = useNavigate();

  const [currentTime, setCurrentTime] = useState(new Date());
  const [history, setHistory] = useState([]);
  const [todayRecord, setTodayRecord] = useState(null);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [payrollHistory, setPayrollHistory] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [workMode, setWorkMode] = useState('Work From Office');
  const [customComment, setCustomComment] = useState('');
  const [alert, setAlert] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    if (!user || !user.emp_id) return;
    setLoading(true);
    try {
      const [records, monthlyRes, payrolls, freshProfile] = await Promise.all([
        getEmployeeAttendanceHistory(user.emp_id),
        getMonthlyAttendanceSummary(user.emp_id, selectedMonth, selectedYear),
        getPayrollHistory(user.emp_id),
        getEmployeeDetails(user.emp_id)
      ]);

      const safeRecords = Array.isArray(records) ? records : [];
      setHistory(safeRecords);
      setMonthlySummary(monthlyRes.success ? monthlyRes.data : null);
      setPayrollHistory(Array.isArray(payrolls) ? payrolls : []);
      if (freshProfile && freshProfile.emp_id) {
        loginUser(freshProfile);
      }

      const todayStr = getTodayLocalStr();
      const foundToday = safeRecords.find((r) => r.attendancedate === todayStr);
      if (foundToday) {
        setTodayRecord(foundToday);
      } else {
        const directToday = await getTodayAttendance(user.emp_id);
        setTodayRecord(directToday);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.emp_id) return;
    let active = true;
    (async () => {
      try {
        const [records, monthlyRes, payrolls, freshProfile] = await Promise.all([
          getEmployeeAttendanceHistory(user.emp_id),
          getMonthlyAttendanceSummary(user.emp_id, selectedMonth, selectedYear),
          getPayrollHistory(user.emp_id),
          getEmployeeDetails(user.emp_id)
        ]);
        if (!active) return;

        const safeRecords = Array.isArray(records) ? records : [];
        setHistory(safeRecords);
        setMonthlySummary(monthlyRes.success ? monthlyRes.data : null);
        setPayrollHistory(Array.isArray(payrolls) ? payrolls : []);
        if (freshProfile && freshProfile.emp_id) {
          loginUser(freshProfile);
        }

        const todayStr = getTodayLocalStr();
        const foundToday = safeRecords.find((r) => r.attendancedate === todayStr);
        if (foundToday) {
          setTodayRecord(foundToday);
        } else {
          const directToday = await getTodayAttendance(user.emp_id);
          if (active) setTodayRecord(directToday);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.emp_id, selectedMonth, selectedYear]);

  const formatTime = (timeStr) => {
    if (!timeStr) return '--:--';
    try {
      const date = new Date(timeStr);
      if (isNaN(date.getTime())) return timeStr;
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    } catch {
      return timeStr;
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '--';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const calculateHours = (inTimeStr, outTimeStr) => {
    if (!inTimeStr) return '--';
    const inDate = new Date(inTimeStr);
    const outDate = outTimeStr ? new Date(outTimeStr) : new Date();
    if (isNaN(inDate.getTime()) || isNaN(outDate.getTime())) return '--';

    const diffMs = outDate - inDate;
    if (diffMs < 0) return '0h 0m';
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m`;
  };

  const activeSessionDuration = useMemo(() => {
    if (!todayRecord || !todayRecord.inTime || todayRecord.outTime) return null;
    return calculateHours(todayRecord.inTime, currentTime.toISOString());
  }, [todayRecord, currentTime]);

  const latestPayroll = useMemo(() => {
    if (!payrollHistory.length) return null;
    return [...payrollHistory].sort((a, b) => (b.year * 100 + b.month) - (a.year * 100 + a.month))[0];
  }, [payrollHistory]);

  const handlePunchIn = async () => {
    if (!user || !user.emp_id) return;
    setActionLoading(true);
    setAlert(null);

    const comment = customComment.trim() ? `${workMode} - ${customComment.trim()}` : workMode;

    try {
      const result = await markAttendance(user.emp_id, comment);
      if (result.success) {
        setAlert({ type: 'success', text: 'Attendance marked successfully via API Gateway!' });
        setCustomComment('');
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.65 } });
        await fetchData();
      } else {
        setAlert({ type: 'error', text: result.message || 'Could not mark attendance.' });
      }
    } catch {
      setAlert({ type: 'error', text: 'Connection error while marking attendance.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handlePunchOut = async () => {
    if (!user || !user.emp_id) return;
    setActionLoading(true);
    setAlert(null);

    const comment = customComment.trim() ? customComment.trim() : 'Logged out';

    try {
      const result = await punchOutAttendance(user.emp_id, comment);
      if (result.success) {
        setAlert({ type: 'success', text: 'Punch out recorded successfully!' });
        setCustomComment('');
        await fetchData();
      } else {
        setAlert({ type: 'error', text: result.message || 'Could not record punch out.' });
      }
    } catch {
      setAlert({ type: 'error', text: 'Connection error while recording punch out.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handlePromote = async () => {
    if (!user?.emp_id) return;
    setActionLoading(true);
    setAlert(null);
    const res = await updateEmployeeDesignation(user.emp_id);
    if (res.success) {
      setAlert({ type: 'success', text: res.message || 'Employee designation updated to Senior Manager!' });
      await fetchData();
    } else {
      setAlert({ type: 'error', text: res.message || 'Failed to update designation.' });
    }
    setActionLoading(false);
  };

  const handleDeleteAccount = async () => {
    if (!user?.emp_id) return;
    setActionLoading(true);
    const res = await deleteEmployeeById(user.emp_id);
    if (res.success) {
      logoutUser();
      navigate('/Registration');
    } else {
      setAlert({
        type: 'error',
        text: res.message || 'Could not delete employee (check if attendance records exist).'
      });
      setConfirmDelete(false);
    }
    setActionLoading(false);
  };

  const handleInspectRecord = async (attendanceId) => {
    if (!attendanceId) return;
    const record = await getAttendanceById(attendanceId);
    if (record) setSelectedRecord(record);
  };

  const exportToCSV = () => {
    if (!history.length) return;
    const headers = ['Attendance ID', 'Date', 'In Time', 'Out Time', 'Duration', 'Comment'];
    const rows = history.map((item) => [
      item.attendanceId || '',
      item.attendancedate,
      formatTime(item.inTime),
      item.outTime ? formatTime(item.outTime) : 'In Progress',
      calculateHours(item.inTime, item.outTime),
      `"${item.comment || 'Present'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Attendance_Report_Emp_${user.emp_id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredHistory = useMemo(() => {
    return [...history]
      .sort((a, b) => (b.attendancedate || '').localeCompare(a.attendancedate || ''))
      .filter((item) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          (item.attendancedate && item.attendancedate.toLowerCase().includes(q)) ||
          (item.comment && item.comment.toLowerCase().includes(q)) ||
          String(item.attendanceId || '').includes(q)
        );
      });
  }, [history, searchQuery]);

  if (!user) {
    return (
      <div className="container py-5 d-flex align-items-center justify-content-center" style={{ minHeight: 'calc(100vh - 110px)' }}>
        <div className="clean-card text-center p-5" style={{ maxWidth: '450px' }}>
          <div className="d-inline-flex p-3 rounded-circle mb-3" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
            <ShieldCheck size={36} />
          </div>
          <h4 className="fw-bold text-dark mb-2">Employee Login Required</h4>
          <p className="text-secondary mb-4 small">
            Please sign in with your employee ID or email to mark attendance, check monthly counts, and manage your profile.
          </p>
          <div className="d-flex flex-column gap-2">
            <Link to="/Login" className="btn-hrms-primary w-100">
              <span>Sign In to Your Account</span>
              <ArrowRight size={16} />
            </Link>
            <Link to="/Registration" className="btn-hrms-outline w-100">
              Register New Employee
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid px-3 px-md-5 py-4" style={{ maxWidth: '1380px' }}>
      {alert && (
        <div
          className="alert d-flex align-items-center justify-content-between py-2 px-3 rounded-2 mb-3 shadow-sm"
          style={{
            backgroundColor: alert.type === 'success' ? '#ecfdf5' : '#fff1f2',
            border: `1px solid ${alert.type === 'success' ? '#a7f3d0' : '#fecdd3'}`,
            color: alert.type === 'success' ? '#047857' : '#e11d48',
            fontSize: '0.875rem'
          }}
        >
          <div className="d-flex align-items-center gap-2">
            {alert.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span className="fw-medium">{alert.text}</span>
          </div>
          <button type="button" className="btn-close btn-sm" onClick={() => setAlert(null)}></button>
        </div>
      )}

      {/* Employee Banner */}
      <div className="clean-card p-3 p-md-4 mb-4">
        <div className="row align-items-center g-3">
          <div className="col-12 col-lg-7 d-flex align-items-center gap-3">
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.3rem',
                fontWeight: 700,
                color: '#ffffff',
                flexShrink: 0
              }}
            >
              {user.emp_name ? user.emp_name.charAt(0).toUpperCase() : 'E'}
            </div>
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h4 className="fw-bold text-dark mb-0" style={{ fontSize: '1.35rem' }}>
                  {user.emp_name || `Employee #${user.emp_id}`}
                </h4>
                <span className="badge-glass badge-primary tabular-nums">ID #{user.emp_id}</span>
                {user.designation && (
                  <span className="badge-glass badge-neutral">
                    <Briefcase size={12} /> {user.designation}
                  </span>
                )}
                {user.stack && (
                  <span className="badge-glass badge-present">
                    <Layers size={12} /> {user.stack}
                  </span>
                )}
              </div>
              <p className="text-secondary small mb-0 mt-1">
                {user.email || 'Employee Profile'} • Connected via Gateway :8080
              </p>
            </div>
          </div>

          <div className="col-12 col-lg-5 d-flex flex-wrap justify-content-lg-end align-items-center gap-2">
            <button onClick={fetchData} className="btn-hrms-outline py-1 px-3" disabled={loading}>
              <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
              <span>Refresh</span>
            </button>
            <button onClick={exportToCSV} className="btn-hrms-outline py-1 px-3" disabled={!history.length}>
              <Download size={14} />
              <span>Export CSV</span>
            </button>
            <Link to="/Payroll" className="btn-hrms-primary py-1 px-3">
              <Wallet size={14} />
              <span>Open Payroll</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="kpi-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-semibold">Monthly Present</span>
              <Calendar size={16} color="#2563eb" />
            </div>
            <div className="fw-bold text-dark tabular-nums" style={{ fontSize: '1.75rem' }}>
              {monthlySummary ? monthlySummary.presentDays : 0}
              <span className="text-secondary fw-normal fs-6 ms-1">days</span>
            </div>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              {new Date(selectedYear, selectedMonth - 1).toLocaleString('en-US', { month: 'short' })} {selectedYear} (via /monthly)
            </span>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="kpi-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-semibold">Total Logs</span>
              <Clock size={16} color="#059669" />
            </div>
            <div className="fw-bold text-dark tabular-nums" style={{ fontSize: '1.75rem' }}>
              {history.length}
            </div>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              Total attendance entries
            </span>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="kpi-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-semibold">Completed Shifts</span>
              <CheckCircle2 size={16} color="#0f766e" />
            </div>
            <div className="fw-bold text-dark tabular-nums" style={{ fontSize: '1.75rem' }}>
              {history.filter((h) => h.outTime).length}
            </div>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              Both punch-in & punch-out
            </span>
          </div>
        </div>

        <div className="col-6 col-lg-3">
          <div className="kpi-card h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-secondary small fw-semibold">Latest Net Salary</span>
              <TrendingUp size={16} color="#4f46e5" />
            </div>
            <div className="fw-bold text-dark tabular-nums" style={{ fontSize: '1.55rem' }}>
              {latestPayroll ? formatINR(latestPayroll.netSalary) : 'Not Run'}
            </div>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              {latestPayroll ? `Period ${latestPayroll.month}/${latestPayroll.year}` : 'Run in Payroll Studio'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="row g-4 mb-4">
        {/* Daily Punch In / Out */}
        <div className="col-12 col-lg-7 col-xl-8">
          <div className="clean-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <div
                  className="pulse-dot"
                  style={{ backgroundColor: todayRecord?.outTime ? '#0891b2' : todayRecord ? '#d97706' : '#059669' }}
                ></div>
                <span className="text-secondary fw-bold small text-uppercase" style={{ letterSpacing: '0.5px' }}>
                  Today's Attendance Tracker
                </span>
              </div>

              {todayRecord?.outTime ? (
                <span className="badge-glass badge-completed">
                  <CheckCircle2 size={13} /> Shift Completed
                </span>
              ) : todayRecord ? (
                <span className="badge-glass badge-active">
                  <Clock size={13} /> Checked In • Active
                </span>
              ) : (
                <span className="badge-glass badge-present">Ready to Clock In</span>
              )}
            </div>

            <div className="row align-items-center g-3 my-2">
              <div className="col-12 col-md-6">
                <div className="digital-clock">
                  {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                </div>
                <div className="d-flex align-items-center gap-2 text-secondary mt-2 small">
                  <Calendar size={15} />
                  <span>
                    {currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>

                {activeSessionDuration && (
                  <div
                    className="mt-2 py-1 px-3 rounded-2 d-inline-flex align-items-center gap-2"
                    style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a' }}
                  >
                    <Clock size={14} color="#b45309" />
                    <span className="tabular-nums" style={{ color: '#b45309', fontSize: '0.82rem', fontWeight: 600 }}>
                      Active Session: {activeSessionDuration}
                    </span>
                  </div>
                )}
              </div>

              <div className="col-12 col-md-6">
                <div className="p-3 rounded-3" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div className="row g-2 text-center">
                    <div className="col-6 border-end">
                      <span className="text-secondary d-block" style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700 }}>
                        In Time
                      </span>
                      <span className="fw-bold text-dark fs-6 tabular-nums">
                        {todayRecord?.inTime ? formatTime(todayRecord.inTime) : '--:--'}
                      </span>
                    </div>
                    <div className="col-6">
                      <span className="text-secondary d-block" style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700 }}>
                        Out Time
                      </span>
                      <span className="fw-bold text-dark fs-6 tabular-nums">
                        {todayRecord?.outTime ? formatTime(todayRecord.outTime) : todayRecord ? 'Working' : '--:--'}
                      </span>
                    </div>
                  </div>
                  {todayRecord?.comment && (
                    <div className="mt-2 pt-2 border-top text-center">
                      <span className="text-secondary small" style={{ fontSize: '0.78rem' }}>
                        Note: <span className="text-dark fw-semibold">{todayRecord.comment}</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-top">
              {!todayRecord ? (
                <div>
                  <div className="row g-2 mb-3">
                    <div className="col-12 col-md-5">
                      <label className="hrms-label">Work Location</label>
                      <select
                        className="hrms-input-no-icon"
                        value={workMode}
                        onChange={(e) => setWorkMode(e.target.value)}
                      >
                        <option value="Work From Office">Work From Office</option>
                        <option value="Work From Home">Work From Home (Remote)</option>
                        <option value="Client Site / Field">Client Site / On Duty</option>
                      </select>
                    </div>
                    <div className="col-12 col-md-7">
                      <label className="hrms-label">Daily Task / Note (Optional)</label>
                      <input
                        type="text"
                        className="hrms-input-no-icon"
                        placeholder="e.g. Sprint feature delivery & API testing"
                        value={customComment}
                        onChange={(e) => setCustomComment(e.target.value)}
                      />
                    </div>
                  </div>

                  <button onClick={handlePunchIn} className="btn-hrms-emerald w-100" disabled={actionLoading}>
                    {actionLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Recording Attendance...
                      </>
                    ) : (
                      <>
                        <Play size={16} fill="#ffffff" />
                        <span>Punch In / Mark Attendance</span>
                      </>
                    )}
                  </button>
                </div>
              ) : !todayRecord.outTime ? (
                <div>
                  <div className="mb-3">
                    <label className="hrms-label">Checkout Note (Optional)</label>
                    <input
                      type="text"
                      className="hrms-input-no-icon"
                      placeholder="e.g. Completed assigned tasks"
                      value={customComment}
                      onChange={(e) => setCustomComment(e.target.value)}
                    />
                  </div>
                  <button onClick={handlePunchOut} className="btn-hrms-amber w-100" disabled={actionLoading}>
                    {actionLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Recording Punch Out...
                      </>
                    ) : (
                      <>
                        <Square size={16} fill="#ffffff" />
                        <span>Punch Out / Check Out</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-3 text-center" style={{ backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0' }}>
                  <p className="text-success fw-bold mb-1" style={{ fontSize: '0.95rem' }}>
                    ✓ Today's Attendance is Complete
                  </p>
                  <span className="text-secondary small">
                    Total Time Worked: <strong className="text-dark tabular-nums">{calculateHours(todayRecord.inTime, todayRecord.outTime)}</strong>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Monthly Attendance Query & Profile Actions */}
        <div className="col-12 col-lg-5 col-xl-4">
          <div className="d-flex flex-column gap-3 h-100">
            {/* Monthly Summary Widget */}
            <div className="clean-card p-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h6 className="text-secondary fw-bold text-uppercase mb-0" style={{ fontSize: '0.73rem', letterSpacing: '0.5px' }}>
                  Monthly Summary API
                </h6>
                <span className="badge-glass badge-primary">Live Count</span>
              </div>
              <div className="row g-2 mb-2">
                <div className="col-7">
                  <select
                    className="hrms-input-no-icon py-1"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  >
                    {Array.from({ length: 12 }, (_, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        {new Date(2026, idx).toLocaleString('en-US', { month: 'long' })}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-5">
                  <input
                    type="number"
                    className="hrms-input-no-icon py-1 tabular-nums"
                    value={selectedYear}
                    min={2020}
                    max={2035}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="p-2 px-3 rounded-2 d-flex align-items-center justify-content-between" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <span className="text-secondary small">Present Days</span>
                <span className="fw-bold text-primary fs-5 tabular-nums">
                  {monthlySummary ? monthlySummary.presentDays : 0}
                </span>
              </div>
            </div>

            {/* Profile Card + Update/Delete Actions */}
            <div className="clean-card p-3 flex-grow-1">
              <h6 className="text-secondary fw-bold text-uppercase mb-3" style={{ letterSpacing: '0.5px', fontSize: '0.73rem' }}>
                Employee Profile & Actions
              </h6>

              <div className="d-flex flex-column gap-2 mb-3">
                <div className="d-flex align-items-center justify-content-between py-1 border-bottom border-light">
                  <span className="text-secondary small d-flex align-items-center gap-1">
                    <IdCard size={14} /> ID
                  </span>
                  <span className="text-dark fw-semibold small tabular-nums">#{user.emp_id}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-1 border-bottom border-light">
                  <span className="text-secondary small d-flex align-items-center gap-1">
                    <User size={14} /> Name
                  </span>
                  <span className="text-dark fw-semibold small">{user.emp_name || '--'}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-1 border-bottom border-light">
                  <span className="text-secondary small d-flex align-items-center gap-1">
                    <Mail size={14} /> Email
                  </span>
                  <span className="text-dark fw-semibold small text-truncate" style={{ maxWidth: '170px' }}>
                    {user.email || '--'}
                  </span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-1 border-bottom border-light">
                  <span className="text-secondary small d-flex align-items-center gap-1">
                    <Briefcase size={14} /> Designation
                  </span>
                  <span className="text-dark fw-semibold small">{user.designation || 'Staff'}</span>
                </div>
                <div className="d-flex align-items-center justify-content-between py-1">
                  <span className="text-secondary small d-flex align-items-center gap-1">
                    <Layers size={14} /> Stack
                  </span>
                  <span className="text-dark fw-semibold small">{user.stack || 'General'}</span>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 pt-2 border-top">
                <button
                  type="button"
                  onClick={handlePromote}
                  className="btn-hrms-outline py-1 px-2 flex-grow-1"
                  style={{ fontSize: '0.78rem' }}
                  disabled={actionLoading}
                  title="Calls PUT /v1/user/updateById/{emp_id}"
                >
                  <Award size={14} color="#2563eb" />
                  <span>Promote (Senior Mgr)</span>
                </button>
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 py-1 px-2"
                    style={{ fontSize: '0.78rem' }}
                    disabled={actionLoading}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                ) : (
                  <div className="d-flex gap-1 w-100 mt-1">
                    <button
                      type="button"
                      onClick={handleDeleteAccount}
                      className="btn btn-danger btn-sm flex-grow-1"
                      style={{ fontSize: '0.76rem' }}
                      disabled={actionLoading}
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="btn btn-outline-secondary btn-sm"
                      style={{ fontSize: '0.76rem' }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance History Table */}
      <div className="clean-card p-4">
        <div className="row align-items-center g-3 mb-3">
          <div className="col-12 col-md-6">
            <h5 className="fw-bold text-dark mb-0" style={{ fontSize: '1.12rem' }}>
              Personal Attendance Log
            </h5>
            <span className="text-secondary small">
              Click any Record ID to fetch details via <code>/findById/&#123;attendanceId&#125;</code>
            </span>
          </div>

          <div className="col-12 col-md-6 d-flex align-items-center justify-content-md-end gap-2">
            <div className="position-relative" style={{ minWidth: '230px' }}>
              <Search size={15} className="hrms-input-icon" style={{ top: '11px', left: '11px' }} />
              <input
                type="text"
                className="hrms-input py-1 ps-4"
                placeholder="Search date, ID, or note..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ fontSize: '0.85rem' }}
              />
            </div>
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="btn btn-sm btn-outline-secondary">
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
            <p className="text-secondary mt-2 small">Loading attendance records...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="text-center py-5 border rounded-3" style={{ borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
            <Calendar size={36} className="text-secondary opacity-50 mb-2" />
            <h6 className="text-dark fw-bold mb-1">No Attendance Records Found</h6>
            <p className="text-secondary small mb-3">
              {searchQuery ? 'No records match your search filter.' : 'You have not marked attendance yet.'}
            </p>
            {!todayRecord && (
              <button onClick={handlePunchIn} className="btn-hrms-emerald btn-sm">
                Punch In Now
              </button>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="hrms-table">
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>In Time</th>
                  <th>Out Time</th>
                  <th>Duration</th>
                  <th>Work Note</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((item, index) => {
                  const isCompleted = !!item.outTime;
                  const duration = calculateHours(item.inTime, item.outTime);

                  return (
                    <tr key={item.attendanceId || index}>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleInspectRecord(item.attendanceId)}
                          className="btn btn-sm btn-light border text-primary fw-semibold tabular-nums py-0 px-2"
                          style={{ fontSize: '0.78rem' }}
                        >
                          #{item.attendanceId}
                        </button>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <Calendar size={14} color="#2563eb" />
                          <span className="fw-medium text-dark tabular-nums">{formatDate(item.attendancedate)}</span>
                        </div>
                      </td>
                      <td>
                        {isCompleted ? (
                          <span className="badge-glass badge-present">
                            <CheckCircle2 size={12} /> Present
                          </span>
                        ) : (
                          <span className="badge-glass badge-active">
                            <Clock size={12} /> In Progress
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums fw-medium text-dark">{formatTime(item.inTime)}</td>
                      <td className={`tabular-nums ${isCompleted ? 'fw-medium text-dark' : 'text-secondary'}`}>
                        {isCompleted ? formatTime(item.outTime) : 'Active'}
                      </td>
                      <td>
                        <span className="badge-glass badge-neutral tabular-nums">{duration}</span>
                      </td>
                      <td>
                        <span className="text-secondary small">{item.comment || 'Present'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attendance Record Detail Modal */}
      {selectedRecord && (
        <div className="hrms-modal-backdrop" onClick={() => setSelectedRecord(null)}>
          <div className="hrms-modal-dialog p-4" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '460px' }}>
            <div className="d-flex align-items-center justify-content-between pb-3 border-bottom mb-3">
              <div>
                <h6 className="fw-bold text-dark mb-0">Attendance Entry #{selectedRecord.attendanceId}</h6>
                <span className="text-secondary" style={{ fontSize: '0.76rem' }}>
                  Fetched from GET /v1/user/api/attendance/findById/{selectedRecord.attendanceId}
                </span>
              </div>
              <button type="button" className="btn btn-sm btn-light" onClick={() => setSelectedRecord(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="d-flex flex-column gap-2 small">
              <div className="d-flex justify-content-between py-1 border-bottom">
                <span className="text-secondary">Employee</span>
                <span className="fw-semibold text-dark">
                  {selectedRecord.employee?.emp_name || `ID #${selectedRecord.employee?.emp_id}`}
                </span>
              </div>
              <div className="d-flex justify-content-between py-1 border-bottom">
                <span className="text-secondary">Date</span>
                <span className="fw-semibold text-dark tabular-nums">{selectedRecord.attendancedate}</span>
              </div>
              <div className="d-flex justify-content-between py-1 border-bottom">
                <span className="text-secondary">In Time</span>
                <span className="fw-semibold text-dark tabular-nums">{formatTime(selectedRecord.inTime)}</span>
              </div>
              <div className="d-flex justify-content-between py-1 border-bottom">
                <span className="text-secondary">Out Time</span>
                <span className="fw-semibold text-dark tabular-nums">
                  {selectedRecord.outTime ? formatTime(selectedRecord.outTime) : 'Pending'}
                </span>
              </div>
              <div className="d-flex justify-content-between py-1">
                <span className="text-secondary">Work Note</span>
                <span className="fw-semibold text-dark">{selectedRecord.comment || 'Present'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
