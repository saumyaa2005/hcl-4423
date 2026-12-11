import { useEffect, useMemo, useState } from 'react';
import {
  getAllAttendanceRecords,
  getEmployeeDetails,
  getAttendanceById
} from '../utils/api';
import {
  Users,
  Search,
  RefreshCw,
  Calendar,
  Clock,
  CheckCircle2,
  User,
  Briefcase,
  Layers,
  Mail,
  FileSearch
} from 'lucide-react';

export default function Directory() {
  const [allRecords, setAllRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [empLookupId, setEmpLookupId] = useState('101');
  const [lookedUpEmp, setLookedUpEmp] = useState(null);
  const [empNotFound, setEmpNotFound] = useState(false);

  const [attLookupId, setAttLookupId] = useState('');
  const [lookedUpAtt, setLookedUpAtt] = useState(null);
  const [attNotFound, setAttNotFound] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    const data = await getAllAttendanceRecords();
    setAllRecords(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const handleEmpLookup = async (e, overrideId) => {
    if (e) e.preventDefault();
    const id = overrideId || empLookupId;
    if (!id) return;
    setEmpNotFound(false);
    const emp = await getEmployeeDetails(id);
    if (emp && emp.emp_id) {
      setLookedUpEmp(emp);
    } else {
      setLookedUpEmp(null);
      setEmpNotFound(true);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      const [data, emp] = await Promise.all([
        getAllAttendanceRecords(),
        getEmployeeDetails('101')
      ]);
      if (!active) return;
      setAllRecords(Array.isArray(data) ? data : []);
      if (emp && emp.emp_id) {
        setLookedUpEmp(emp);
      } else {
        setEmpNotFound(true);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleAttLookup = async (e) => {
    e.preventDefault();
    if (!attLookupId) return;
    setAttNotFound(false);
    const att = await getAttendanceById(attLookupId);
    if (att && att.attendanceId) {
      setLookedUpAtt(att);
    } else {
      setLookedUpAtt(null);
      setAttNotFound(true);
    }
  };

  const filteredRecords = useMemo(() => {
    return [...allRecords]
      .sort((a, b) => (b.attendanceId || 0) - (a.attendanceId || 0))
      .filter((item) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          String(item.attendanceId || '').includes(q) ||
          String(item.employee?.emp_id || '').includes(q) ||
          (item.employee?.emp_name || '').toLowerCase().includes(q) ||
          (item.attendancedate || '').toLowerCase().includes(q) ||
          (item.comment || '').toLowerCase().includes(q)
        );
      });
  }, [allRecords, search]);

  const formatTime = (val) => {
    if (!val) return '--:--';
    const d = new Date(val);
    return isNaN(d.getTime())
      ? val
      : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <div className="container-fluid px-3 px-md-5 py-4" style={{ maxWidth: '1380px' }}>
      {/* Lookup Cards Row */}
      <div className="row g-4 mb-4">
        {/* Employee Lookup */}
        <div className="col-12 col-lg-6">
          <div className="clean-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0" style={{ fontSize: '1.05rem' }}>
                  Employee Lookup
                </h5>
                <span className="text-secondary" style={{ fontSize: '0.76rem' }}>
                  <code>GET /v1/user/findById/&#123;emp_id&#125;</code>
                </span>
              </div>
              <User size={20} color="#2563eb" />
            </div>

            <form onSubmit={handleEmpLookup} className="d-flex gap-2 mb-3">
              <input
                type="number"
                className="hrms-input-no-icon tabular-nums"
                placeholder="Enter Employee ID (e.g. 101)"
                value={empLookupId}
                onChange={(e) => setEmpLookupId(e.target.value)}
              />
              <button type="submit" className="btn-hrms-primary text-nowrap">
                Find Employee
              </button>
            </form>

            {lookedUpEmp ? (
              <div className="p-3 rounded-3 border" style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <strong className="text-dark">{lookedUpEmp.emp_name}</strong>
                  <span className="badge-glass badge-primary tabular-nums">ID #{lookedUpEmp.emp_id}</span>
                </div>
                <div className="d-flex flex-wrap gap-3 text-secondary small">
                  <span className="d-flex align-items-center gap-1">
                    <Briefcase size={13} /> {lookedUpEmp.designation}
                  </span>
                  <span className="d-flex align-items-center gap-1">
                    <Layers size={13} /> {lookedUpEmp.stack}
                  </span>
                  <span className="d-flex align-items-center gap-1">
                    <Mail size={13} /> {lookedUpEmp.email}
                  </span>
                </div>
              </div>
            ) : empNotFound ? (
              <div className="p-3 rounded-3 border text-danger small" style={{ backgroundColor: '#fff1f2', borderColor: '#fecdd3' }}>
                No employee found with ID #{empLookupId}.
              </div>
            ) : null}
          </div>
        </div>

        {/* Attendance Record Lookup */}
        <div className="col-12 col-lg-6">
          <div className="clean-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0" style={{ fontSize: '1.05rem' }}>
                  Attendance Record Lookup
                </h5>
                <span className="text-secondary" style={{ fontSize: '0.76rem' }}>
                  <code>GET /v1/user/api/attendance/findById/&#123;attendanceId&#125;</code>
                </span>
              </div>
              <FileSearch size={20} color="#059669" />
            </div>

            <form onSubmit={handleAttLookup} className="d-flex gap-2 mb-3">
              <input
                type="number"
                className="hrms-input-no-icon tabular-nums"
                placeholder="Enter Attendance Record ID (e.g. 1)"
                value={attLookupId}
                onChange={(e) => setAttLookupId(e.target.value)}
              />
              <button type="submit" className="btn-hrms-primary text-nowrap">
                Find Record
              </button>
            </form>

            {lookedUpAtt ? (
              <div className="p-3 rounded-3 border" style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <strong className="text-dark">
                    {lookedUpAtt.employee?.emp_name || `Employee #${lookedUpAtt.employee?.emp_id}`}
                  </strong>
                  <span className="badge-glass badge-present tabular-nums">Record #{lookedUpAtt.attendanceId}</span>
                </div>
                <div className="d-flex flex-wrap gap-3 text-secondary small tabular-nums">
                  <span>Date: {lookedUpAtt.attendancedate}</span>
                  <span>In: {formatTime(lookedUpAtt.inTime)}</span>
                  <span>Out: {lookedUpAtt.outTime ? formatTime(lookedUpAtt.outTime) : 'Active'}</span>
                  <span>Note: {lookedUpAtt.comment || 'Present'}</span>
                </div>
              </div>
            ) : attNotFound ? (
              <div className="p-3 rounded-3 border text-danger small" style={{ backgroundColor: '#fff1f2', borderColor: '#fecdd3' }}>
                No attendance entry found with ID #{attLookupId}.
              </div>
            ) : (
              <div className="p-3 rounded-3 border text-secondary small" style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
                Enter any Attendance ID from the organization log below to inspect details.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Organization-Wide Attendance Log */}
      <div className="clean-card p-4">
        <div className="row align-items-center g-3 mb-3">
          <div className="col-12 col-md-6">
            <div className="d-flex align-items-center gap-2">
              <Users size={20} color="#2563eb" />
              <h5 className="fw-bold text-dark mb-0" style={{ fontSize: '1.12rem' }}>
                Organization Attendance Log
              </h5>
              <span className="badge-glass badge-neutral tabular-nums">{filteredRecords.length}</span>
            </div>
            <span className="text-secondary small">
              Live feed from <code>GET /v1/user/api/attendance/all</code> via Gateway <code>:8080</code>
            </span>
          </div>

          <div className="col-12 col-md-6 d-flex align-items-center justify-content-md-end gap-2">
            <div className="position-relative" style={{ minWidth: '240px' }}>
              <Search size={15} className="hrms-input-icon" style={{ top: '11px', left: '11px' }} />
              <input
                type="text"
                className="hrms-input py-1 ps-4"
                placeholder="Filter by employee, ID, or date..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button onClick={loadAll} className="btn-hrms-outline py-1 px-3" disabled={loading}>
              <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
            <p className="text-secondary mt-2 small">Fetching organization attendance records...</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center py-5 border rounded-3 bg-light">
            <Calendar size={34} className="text-secondary opacity-50 mb-2" />
            <h6 className="fw-bold text-dark mb-1">No Matching Records</h6>
            <p className="text-secondary small mb-0">Try clearing the filter or mark attendance first.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="hrms-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>In Time</th>
                  <th>Out Time</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((item) => {
                  const completed = !!item.outTime;
                  return (
                    <tr key={item.attendanceId}>
                      <td className="tabular-nums fw-semibold text-primary">#{item.attendanceId}</td>
                      <td>
                        <div className="fw-semibold text-dark">
                          {item.employee?.emp_name || 'Employee'}
                        </div>
                        <span className="text-secondary tabular-nums" style={{ fontSize: '0.75rem' }}>
                          ID #{item.employee?.emp_id} • {item.employee?.designation || 'Staff'}
                        </span>
                      </td>
                      <td className="tabular-nums">{item.attendancedate}</td>
                      <td>
                        {completed ? (
                          <span className="badge-glass badge-present">
                            <CheckCircle2 size={12} /> Complete
                          </span>
                        ) : (
                          <span className="badge-glass badge-active">
                            <Clock size={12} /> Active
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums">{formatTime(item.inTime)}</td>
                      <td className="tabular-nums">{completed ? formatTime(item.outTime) : 'Active'}</td>
                      <td className="text-secondary small">{item.comment || 'Present'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
