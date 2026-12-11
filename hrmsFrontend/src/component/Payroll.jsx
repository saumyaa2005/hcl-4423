import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getEmployeeDetails,
  getMonthlyAttendanceSummary,
  getSalaryStructure,
  addSalaryStructure,
  calculatePayrollFromAttendance,
  calculatePayrollManual,
  getPayrollHistory
} from '../utils/api';
import {
  Wallet,
  Calculator,
  FileText,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
  IndianRupee,
  Calendar,
  Sparkles,
  Printer,
  X,
  PlusCircle,
  UserCheck
} from 'lucide-react';

function formatINR(value) {
  if (value === null || value === undefined || isNaN(Number(value))) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(value));
}

function monthName(m) {
  return new Date(2026, m - 1).toLocaleString('en-US', { month: 'long' });
}

export default function Payroll() {
  const { user } = useAuth();

  const [empIdInput, setEmpIdInput] = useState(user?.emp_id ? String(user.emp_id) : '102');
  const [activeEmpId, setActiveEmpId] = useState(user?.emp_id ? Number(user.emp_id) : 102);

  const [employee, setEmployee] = useState(null);
  const [salaryStructure, setSalaryStructure] = useState(null);
  const [payrollHistory, setPayrollHistory] = useState([]);
  const [monthlyAttendance, setMonthlyAttendance] = useState(null);

  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [totalWorkingDays, setTotalWorkingDays] = useState(22);
  const [manualPresentDays, setManualPresentDays] = useState(20);
  const [calcMode, setCalcMode] = useState('auto'); // 'auto' | 'manual'

  const [structureForm, setStructureForm] = useState({
    basicSalary: '30000',
    hra: '10000',
    otherAllowance: '5000',
    pf: '1800',
    esi: '0'
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);
  const [selectedPayslip, setSelectedPayslip] = useState(null);

  const loadPayrollWorkspace = async (targetEmpId = activeEmpId, m = month, y = year) => {
    if (!targetEmpId) return;
    setLoading(true);
    try {
      const [empRes, structRes, historyRes, attRes] = await Promise.all([
        getEmployeeDetails(targetEmpId),
        getSalaryStructure(targetEmpId),
        getPayrollHistory(targetEmpId),
        getMonthlyAttendanceSummary(targetEmpId, m, y)
      ]);

      setEmployee(empRes);
      setSalaryStructure(structRes.success ? structRes.data : null);
      setPayrollHistory(Array.isArray(historyRes) ? historyRes : []);
      setMonthlyAttendance(attRes.success ? attRes.data : null);
    } catch (err) {
      console.error('Payroll load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!activeEmpId) return;
    let active = true;
    (async () => {
      try {
        const [empRes, structRes, historyRes, attRes] = await Promise.all([
          getEmployeeDetails(activeEmpId),
          getSalaryStructure(activeEmpId),
          getPayrollHistory(activeEmpId),
          getMonthlyAttendanceSummary(activeEmpId, month, year)
        ]);
        if (!active) return;

        setEmployee(empRes);
        setSalaryStructure(structRes.success ? structRes.data : null);
        setPayrollHistory(Array.isArray(historyRes) ? historyRes : []);
        setMonthlyAttendance(attRes.success ? attRes.data : null);
      } catch (err) {
        console.error('Payroll load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activeEmpId, month, year]);

  const handleLoadEmployee = (e) => {
    e.preventDefault();
    const parsed = Number(empIdInput);
    if (!parsed || parsed <= 0) {
      setAlert({ type: 'error', text: 'Please enter a valid numeric Employee ID.' });
      return;
    }
    setAlert(null);
    setActiveEmpId(parsed);
  };

  const handleCreateStructure = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);
    const res = await addSalaryStructure({
      employeeId: activeEmpId,
      ...structureForm
    });
    if (res.success) {
      setAlert({ type: 'success', text: `Salary structure saved for Employee #${activeEmpId}!` });
      await loadPayrollWorkspace(activeEmpId, month, year);
    } else {
      setAlert({ type: 'error', text: res.message || 'Could not save salary structure.' });
    }
    setSubmitting(false);
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);

    const res =
      calcMode === 'auto'
        ? await calculatePayrollFromAttendance(activeEmpId, month, year, totalWorkingDays)
        : await calculatePayrollManual(activeEmpId, month, year, totalWorkingDays, manualPresentDays);

    if (res.success && res.data) {
      setAlert({
        type: 'success',
        text: `Payroll calculated for ${monthName(month)} ${year}! Net Salary: ${formatINR(res.data.netSalary)}`
      });
      setSelectedPayslip(res.data);
      await loadPayrollWorkspace(activeEmpId, month, year);
    } else {
      setAlert({ type: 'error', text: res.message || 'Could not calculate payroll.' });
    }
    setSubmitting(false);
  };

  const grossFromStructure = useMemo(() => {
    if (!salaryStructure) return 0;
    return (
      Number(salaryStructure.basicSalary || 0) +
      Number(salaryStructure.hra || 0) +
      Number(salaryStructure.otherAllowance || 0)
    );
  }, [salaryStructure]);

  return (
    <div className="container-fluid px-3 px-md-5 py-4" style={{ maxWidth: '1380px' }}>
      {/* Header & Employee Switcher */}
      <div className="clean-card p-3 p-md-4 mb-4 no-print">
        <div className="row align-items-center g-3">
          <div className="col-12 col-lg-6">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: '#eef2ff',
                  color: '#4f46e5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Wallet size={22} />
              </div>
              <div>
                <h4 className="fw-bold text-dark mb-0" style={{ fontSize: '1.35rem' }}>
                  Payroll & Payslip Studio
                </h4>
                <p className="text-secondary small mb-0">
                  Integrated with <code>hrmspayroll (:8082)</code> & Feign Attendance Sync via Gateway <code>:8080</code>
                </p>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <form onSubmit={handleLoadEmployee} className="d-flex flex-wrap justify-content-lg-end align-items-center gap-2">
              <div className="position-relative" style={{ width: '210px' }}>
                <Search size={15} className="hrms-input-icon" style={{ top: '11px', left: '11px' }} />
                <input
                  type="number"
                  className="hrms-input py-1 ps-4 tabular-nums"
                  placeholder="Employee ID (e.g. 102)"
                  value={empIdInput}
                  onChange={(e) => setEmpIdInput(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-hrms-primary py-1 px-3">
                Load Employee
              </button>
              <button
                type="button"
                onClick={() => loadPayrollWorkspace(activeEmpId, month, year)}
                className="btn-hrms-outline py-1 px-3"
                disabled={loading}
              >
                <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
                <span>Refresh</span>
              </button>
            </form>
          </div>
        </div>

        {/* Loaded Employee Strip */}
        <div className="mt-3 pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="badge-glass badge-primary tabular-nums">
              <UserCheck size={13} /> Active Employee ID: #{activeEmpId}
            </span>
            {employee ? (
              <>
                <span className="fw-bold text-dark small">{employee.emp_name}</span>
                <span className="badge-glass badge-neutral">{employee.designation}</span>
                <span className="badge-glass badge-present">{employee.stack}</span>
              </>
            ) : (
              <span className="badge-glass badge-danger">Not found in hrmsDatabase (register employee first for auto-sync)</span>
            )}
          </div>

          <div className="d-flex align-items-center gap-2">
            {[101, 102, 105].map((quickId) => (
              <button
                key={quickId}
                type="button"
                onClick={() => {
                  setEmpIdInput(String(quickId));
                  setActiveEmpId(quickId);
                }}
                className={`btn btn-sm py-0 px-2 rounded-2 tabular-nums ${
                  activeEmpId === quickId ? 'btn-primary' : 'btn-outline-secondary'
                }`}
                style={{ fontSize: '0.75rem' }}
              >
                ID #{quickId}
              </button>
            ))}
          </div>
        </div>
      </div>

      {alert && (
        <div
          className="alert d-flex align-items-center justify-content-between py-2 px-3 rounded-2 mb-4 shadow-sm no-print"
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

      {/* Workspace Grid: Salary Structure + Calculator */}
      <div className="row g-4 mb-4 no-print">
        {/* Salary Structure Card */}
        <div className="col-12 col-lg-5">
          <div className="clean-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0" style={{ fontSize: '1.08rem' }}>
                  Salary Structure
                </h5>
                <span className="text-secondary" style={{ fontSize: '0.78rem' }}>
                  <code>/api/payroll/structure</code>
                </span>
              </div>
              {salaryStructure ? (
                <span className="badge-glass badge-present">Configured</span>
              ) : (
                <span className="badge-glass badge-active">Not Set</span>
              )}
            </div>

            {salaryStructure ? (
              <div>
                <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe' }}>
                  <span className="text-primary small fw-semibold d-block">Monthly Gross Package</span>
                  <div className="fw-bold text-dark tabular-nums" style={{ fontSize: '1.85rem' }}>
                    {formatINR(grossFromStructure)}
                  </div>
                </div>

                <div className="d-flex flex-column gap-2 small">
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-secondary">Basic Salary</span>
                    <span className="fw-semibold text-dark tabular-nums">{formatINR(salaryStructure.basicSalary)}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-secondary">HRA (House Rent Allowance)</span>
                    <span className="fw-semibold text-dark tabular-nums">{formatINR(salaryStructure.hra)}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-secondary">Other Allowances</span>
                    <span className="fw-semibold text-dark tabular-nums">{formatINR(salaryStructure.otherAllowance)}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-secondary">PF Deduction</span>
                    <span className="fw-semibold text-danger tabular-nums">- {formatINR(salaryStructure.pf)}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2">
                    <span className="text-secondary">ESI Deduction</span>
                    <span className="fw-semibold text-danger tabular-nums">- {formatINR(salaryStructure.esi)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateStructure}>
                <p className="text-secondary small mb-3">
                  No salary structure exists yet for Employee <strong>#{activeEmpId}</strong>. Configure it below to enable payroll calculation.
                </p>
                <div className="row g-2">
                  <div className="col-6">
                    <label className="hrms-label">Basic Salary (₹) *</label>
                    <input
                      type="number"
                      className="hrms-input-no-icon tabular-nums"
                      value={structureForm.basicSalary}
                      onChange={(e) => setStructureForm({ ...structureForm, basicSalary: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="hrms-label">HRA (₹)</label>
                    <input
                      type="number"
                      className="hrms-input-no-icon tabular-nums"
                      value={structureForm.hra}
                      onChange={(e) => setStructureForm({ ...structureForm, hra: e.target.value })}
                    />
                  </div>
                  <div className="col-4">
                    <label className="hrms-label">Allowance</label>
                    <input
                      type="number"
                      className="hrms-input-no-icon tabular-nums"
                      value={structureForm.otherAllowance}
                      onChange={(e) => setStructureForm({ ...structureForm, otherAllowance: e.target.value })}
                    />
                  </div>
                  <div className="col-4">
                    <label className="hrms-label">PF (₹)</label>
                    <input
                      type="number"
                      className="hrms-input-no-icon tabular-nums"
                      value={structureForm.pf}
                      onChange={(e) => setStructureForm({ ...structureForm, pf: e.target.value })}
                    />
                  </div>
                  <div className="col-4">
                    <label className="hrms-label">ESI (₹)</label>
                    <input
                      type="number"
                      className="hrms-input-no-icon tabular-nums"
                      value={structureForm.esi}
                      onChange={(e) => setStructureForm({ ...structureForm, esi: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-hrms-primary w-100 mt-3" disabled={submitting}>
                  <PlusCircle size={16} />
                  <span>{submitting ? 'Saving...' : 'Save Salary Structure'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Payroll Calculator Card */}
        <div className="col-12 col-lg-7">
          <div className="clean-card p-4 h-100">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0" style={{ fontSize: '1.08rem' }}>
                  Monthly Salary Calculator
                </h5>
                <span className="text-secondary" style={{ fontSize: '0.78rem' }}>
                  Auto-fetch attendance via FeignClient or enter present days manually
                </span>
              </div>

              <div className="segment-tabs">
                <button
                  type="button"
                  className={`segment-tab ${calcMode === 'auto' ? 'active' : ''}`}
                  onClick={() => setCalcMode('auto')}
                >
                  <Sparkles size={14} />
                  <span>Auto (Attendance)</span>
                </button>
                <button
                  type="button"
                  className={`segment-tab ${calcMode === 'manual' ? 'active' : ''}`}
                  onClick={() => setCalcMode('manual')}
                >
                  <Calculator size={14} />
                  <span>Manual Entry</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleCalculate}>
              <div className="row g-3 mb-3">
                <div className="col-12 col-sm-4">
                  <label className="hrms-label">Month</label>
                  <select
                    className="hrms-input-no-icon"
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                  >
                    {Array.from({ length: 12 }, (_, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        {monthName(idx + 1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-6 col-sm-4">
                  <label className="hrms-label">Year</label>
                  <input
                    type="number"
                    className="hrms-input-no-icon tabular-nums"
                    value={year}
                    min={2020}
                    max={2035}
                    onChange={(e) => setYear(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="col-6 col-sm-4">
                  <label className="hrms-label">Total Working Days</label>
                  <input
                    type="number"
                    className="hrms-input-no-icon tabular-nums"
                    value={totalWorkingDays}
                    min={1}
                    max={31}
                    onChange={(e) => setTotalWorkingDays(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              {calcMode === 'auto' ? (
                <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                    <div>
                      <span className="text-secondary small fw-semibold d-block">
                        Live Attendance Sync (<code>hrmsDatabase</code> → <code>hrmspayroll</code>)
                      </span>
                      <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {monthlyAttendance
                          ? `${monthlyAttendance.empName} (${monthlyAttendance.designation}) — ${monthName(month)} ${year}`
                          : 'Employee attendance not found for selected period'}
                      </span>
                    </div>
                    <div className="text-end">
                      <span className="text-secondary d-block" style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>
                        Present Days
                      </span>
                      <span className="fw-bold text-primary fs-4 tabular-nums">
                        {monthlyAttendance ? monthlyAttendance.presentDays : 0}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-3">
                  <label className="hrms-label">Present Days (Manual)</label>
                  <input
                    type="number"
                    className="hrms-input-no-icon tabular-nums"
                    value={manualPresentDays}
                    min={0}
                    max={totalWorkingDays}
                    onChange={(e) => setManualPresentDays(Number(e.target.value))}
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn-hrms-primary w-100 py-2"
                disabled={submitting || !salaryStructure}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Calculating Payroll...
                  </>
                ) : (
                  <>
                    <IndianRupee size={16} />
                    <span>
                      {calcMode === 'auto'
                        ? 'Calculate & Save Payroll from Attendance'
                        : 'Calculate & Save Manual Payroll'}
                    </span>
                  </>
                )}
              </button>
              {!salaryStructure && (
                <p className="text-danger small mt-2 mb-0 text-center">
                  Save a Salary Structure first before running payroll calculation.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Payroll History Table */}
      <div className="clean-card p-4 no-print">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold text-dark mb-0" style={{ fontSize: '1.12rem' }}>
              Payroll & Payslip History — Employee #{activeEmpId}
            </h5>
            <span className="text-secondary small">
              Records persisted in MySQL schema <code>hrms_payroll</code>
            </span>
          </div>
          <span className="badge-glass badge-neutral tabular-nums">{payrollHistory.length} Payslips</span>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
            <p className="text-secondary mt-2 small">Loading payroll history...</p>
          </div>
        ) : payrollHistory.length === 0 ? (
          <div className="text-center py-5 border rounded-3" style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
            <FileText size={36} className="text-secondary opacity-50 mb-2" />
            <h6 className="fw-bold text-dark mb-1">No Payroll Records Yet</h6>
            <p className="text-secondary small mb-0">
              Run the monthly calculator above to generate your first payslip.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="hrms-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Working / Present</th>
                  <th>Gross Salary</th>
                  <th>Absent Deduction</th>
                  <th>PF + ESI</th>
                  <th>Net Salary</th>
                  <th>Payslip</th>
                </tr>
              </thead>
              <tbody>
                {[...payrollHistory]
                  .sort((a, b) => (b.year * 100 + b.month) - (a.year * 100 + a.month))
                  .map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <Calendar size={14} color="#2563eb" />
                          <span className="fw-semibold text-dark">
                            {monthName(p.month)} {p.year}
                          </span>
                        </div>
                      </td>
                      <td className="tabular-nums">
                        <span className="badge-glass badge-present me-1">{p.presentDays} Present</span>
                        <span className="text-secondary small">/ {p.totalWorkingDays} days</span>
                      </td>
                      <td className="tabular-nums fw-medium">{formatINR(p.grossSalary)}</td>
                      <td className="tabular-nums text-danger">- {formatINR(p.absentDeduction)}</td>
                      <td className="tabular-nums text-secondary">
                        {formatINR(Number(p.pf || 0) + Number(p.esi || 0))}
                      </td>
                      <td className="tabular-nums fw-bold text-success fs-6">{formatINR(p.netSalary)}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedPayslip(p)}
                          className="btn-hrms-outline py-1 px-2"
                          style={{ fontSize: '0.78rem' }}
                        >
                          <FileText size={13} />
                          <span>View Slip</span>
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Printable Payslip Modal */}
      {selectedPayslip && (
        <div className="hrms-modal-backdrop" onClick={() => setSelectedPayslip(null)}>
          <div className="hrms-modal-dialog p-4" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex align-items-center justify-content-between pb-3 border-bottom mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0">
                  Payslip — {monthName(selectedPayslip.month)} {selectedPayslip.year}
                </h5>
                <span className="text-secondary small">
                  Employee #{selectedPayslip.employeeId} {employee ? `• ${employee.emp_name} (${employee.designation})` : ''}
                </span>
              </div>
              <div className="d-flex align-items-center gap-2 no-print">
                <button type="button" onClick={() => window.print()} className="btn-hrms-primary py-1 px-3">
                  <Printer size={14} />
                  <span>Print</span>
                </button>
                <button type="button" onClick={() => setSelectedPayslip(null)} className="btn btn-sm btn-light">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="row g-2 mb-3 text-center">
              <div className="col-4">
                <div className="p-2 rounded-2 border bg-light">
                  <span className="text-secondary d-block" style={{ fontSize: '0.72rem' }}>Working Days</span>
                  <strong className="tabular-nums">{selectedPayslip.totalWorkingDays}</strong>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 rounded-2 border" style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' }}>
                  <span className="text-success d-block" style={{ fontSize: '0.72rem' }}>Present Days</span>
                  <strong className="text-success tabular-nums">{selectedPayslip.presentDays}</strong>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 rounded-2 border" style={{ backgroundColor: '#fff1f2', borderColor: '#fecdd3' }}>
                  <span className="text-danger d-block" style={{ fontSize: '0.72rem' }}>Absent Days</span>
                  <strong className="text-danger tabular-nums">{selectedPayslip.absentDays}</strong>
                </div>
              </div>
            </div>

            <div className="d-flex flex-column gap-2 small mb-3">
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-secondary">Gross Salary</span>
                <span className="fw-bold text-dark tabular-nums">{formatINR(selectedPayslip.grossSalary)}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-secondary">Absence Deduction</span>
                <span className="fw-semibold text-danger tabular-nums">- {formatINR(selectedPayslip.absentDeduction)}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-secondary">Provident Fund (PF)</span>
                <span className="fw-semibold text-danger tabular-nums">- {formatINR(selectedPayslip.pf)}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-secondary">ESI Contribution</span>
                <span className="fw-semibold text-danger tabular-nums">- {formatINR(selectedPayslip.esi)}</span>
              </div>
            </div>

            <div className="p-3 rounded-3 d-flex align-items-center justify-content-between" style={{ backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0' }}>
              <span className="fw-bold text-dark">Net Payable Salary</span>
              <span className="fw-bold text-success fs-4 tabular-nums">{formatINR(selectedPayslip.netSalary)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
