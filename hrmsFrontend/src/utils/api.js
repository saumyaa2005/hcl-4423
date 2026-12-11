const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080';

function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatLocalDateTime(date = new Date()) {
  const datePart = formatLocalDate(date);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${datePart}T${hours}:${minutes}:${seconds}`;
}

async function parseErrorMessage(res, fallbackMessage) {
  try {
    const text = await res.text();
    if (!text) return fallbackMessage;
    if (text.trim().startsWith('{')) {
      const parsed = JSON.parse(text);
      if (parsed.message) return parsed.message;
      if (parsed.error) return parsed.error;
    }
    return text;
  } catch {
    return fallbackMessage;
  }
}

export function getApiBaseUrl() {
  return API_BASE;
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/v1/user/`);
    if (res.ok) {
      const text = await res.text();
      return { online: true, message: text || 'Connected via API Gateway' };
    }
    return { online: false, message: `Gateway responded with ${res.status}` };
  } catch {
    return { online: false, message: 'API Gateway (port 8080) unreachable' };
  }
}

export async function loginEmployee(identifier, password) {
  try {
    const res = await fetch(`${API_BASE}/v1/user/login-auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });
    if (res.ok) {
      const data = await res.json();
      return { success: true, employee: data.employee, message: data.message };
    }
    if (res.status === 401 || res.status === 400) {
      const errData = await res.json().catch(() => null);
      return {
        success: false,
        message: errData?.message || 'Invalid Employee ID/Email or password!'
      };
    }
  } catch (err) {
    console.warn('login-auth failed, attempting fallback endpoint...', err);
  }

  try {
    const empId = identifier;
    if (!/^\d+$/.test(identifier)) {
      return { success: false, message: 'Please enter a valid numeric Employee ID or Email.' };
    }

    const res = await fetch(
      `${API_BASE}/v1/user/login?emp_id=${encodeURIComponent(empId)}&password=${encodeURIComponent(password)}`,
      { method: 'POST' }
    );
    const text = await res.text();

    if (text.toLowerCase().includes('successful')) {
      const empData = await getEmployeeDetails(empId);
      if (empData) {
        return { success: true, employee: empData, message: text };
      }
      return {
        success: true,
        employee: { emp_id: Number(empId), emp_name: `Employee #${empId}` },
        message: text
      };
    }
    return { success: false, message: text || 'Invalid credentials!' };
  } catch (err) {
    console.error('Login error:', err);
    return {
      success: false,
      message: 'Failed to connect to API Gateway on port 8080. Ensure all microservices are running.'
    };
  }
}

export async function registerEmployee(employeeData) {
  try {
    const res = await fetch(`${API_BASE}/v1/user/addemp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emp_id: Number(employeeData.emp_id),
        emp_name: employeeData.emp_name,
        email: employeeData.email,
        designation: employeeData.designation,
        stack: employeeData.stack,
        password: employeeData.password
      })
    });
    const raw = await res.text();
    let message = raw;

    if (raw.startsWith('{') && raw.includes('"error"')) {
      try {
        const parsed = JSON.parse(raw);
        if (raw.includes('Duplicate entry') || raw.includes('DataIntegrityViolationException')) {
          message = 'This Email or Employee ID is already registered! Please sign in or use a different one.';
        } else if (parsed.message) {
          message = parsed.message;
        } else {
          message = 'Registration failed. Please verify employee details.';
        }
      } catch {
        message = 'Registration failed. Please verify employee details.';
      }
    } else if (raw.includes('Duplicate entry')) {
      message = 'This Email or Employee ID is already registered! Please sign in or use a different one.';
    }

    const isSuccess = res.ok && raw.toLowerCase().includes('success');
    return { success: isSuccess, message: message || 'Registration completed.' };
  } catch (err) {
    console.error('Registration error:', err);
    return { success: false, message: 'Failed to connect to API Gateway on port 8080.' };
  }
}

export async function getEmployeeDetails(empId) {
  try {
    const res = await fetch(`${API_BASE}/v1/user/findById/${empId}`);
    if (res.ok) {
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    }
    return null;
  } catch (err) {
    console.error('Get employee details error:', err);
    return null;
  }
}

export async function updateEmployeeDesignation(empId) {
  try {
    const res = await fetch(`${API_BASE}/v1/user/updateById/${empId}`, {
      method: 'PUT'
    });
    const message = await res.text();
    const isSuccess = res.ok && message.toLowerCase().includes('success');
    return { success: isSuccess, message };
  } catch (err) {
    console.error('Update employee error:', err);
    return { success: false, message: 'Could not update employee via API Gateway.' };
  }
}

export async function deleteEmployeeById(empId) {
  try {
    const res = await fetch(`${API_BASE}/v1/user/deleteById/${empId}`, {
      method: 'DELETE'
    });
    const message = await res.text();
    const isSuccess = res.ok && message.toLowerCase().includes('success');
    return { success: isSuccess, message };
  } catch (err) {
    console.error('Delete employee error:', err);
    return { success: false, message: 'Could not delete employee via API Gateway.' };
  }
}

export async function markAttendance(empId, comment = 'Present') {
  try {
    const now = new Date();
    const res = await fetch(`${API_BASE}/v1/user/api/attendance/markattendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employee: {
          emp_id: Number(empId)
        },
        attendancedate: formatLocalDate(now),
        inTime: formatLocalDateTime(now),
        comment: comment || 'Present'
      })
    });
    const message = await res.text();
    const isSuccess = res.ok && message.toLowerCase().includes('success');
    return { success: isSuccess, message };
  } catch (err) {
    console.error('Mark attendance error:', err);
    return { success: false, message: 'Could not mark attendance. Gateway or server error.' };
  }
}

export async function punchOutAttendance(empId, comment = '') {
  try {
    const res = await fetch(`${API_BASE}/v1/user/api/attendance/punchout/${empId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment })
    });
    const message = await res.text();
    const isSuccess = res.ok && message.toLowerCase().includes('success');
    return { success: isSuccess, message };
  } catch (err) {
    console.error('Punch out error:', err);
    return { success: false, message: 'Could not punch out. Server error.' };
  }
}

export async function getTodayAttendance(empId) {
  try {
    const res = await fetch(`${API_BASE}/v1/user/api/attendance/today/${empId}`);
    if (res.ok) {
      const text = await res.text();
      if (!text) return null;
      return JSON.parse(text);
    }
    return null;
  } catch (err) {
    console.error('Get today attendance error:', err);
    return null;
  }
}

export async function getEmployeeAttendanceHistory(empId) {
  try {
    const res = await fetch(`${API_BASE}/v1/user/api/attendance/findByEmpId/${empId}`);
    if (res.ok) {
      return await res.json();
    }
    return [];
  } catch (err) {
    console.error('Get attendance history error:', err);
    return [];
  }
}

export async function getAllAttendanceRecords() {
  try {
    const res = await fetch(`${API_BASE}/v1/user/api/attendance/all`);
    if (res.ok) {
      return await res.json();
    }
    return [];
  } catch (err) {
    console.error('Get all attendance error:', err);
    return [];
  }
}

export async function getAttendanceById(attendanceId) {
  try {
    const res = await fetch(`${API_BASE}/v1/user/api/attendance/findById/${attendanceId}`);
    if (res.ok) {
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    }
    return null;
  } catch (err) {
    console.error('Get attendance by ID error:', err);
    return null;
  }
}

export async function getMonthlyAttendanceSummary(empId, month, year) {
  try {
    const res = await fetch(
      `${API_BASE}/v1/user/api/attendance/employee/${empId}/monthly?month=${encodeURIComponent(month)}&year=${encodeURIComponent(year)}`
    );
    if (res.ok) {
      return { success: true, data: await res.json() };
    }
    const msg = await parseErrorMessage(res, 'Could not fetch monthly attendance summary.');
    return { success: false, message: msg, data: null };
  } catch (err) {
    console.error('Get monthly attendance error:', err);
    return { success: false, message: 'Failed to reach Attendance service via Gateway.', data: null };
  }
}

export async function addSalaryStructure(structure) {
  try {
    const res = await fetch(`${API_BASE}/api/payroll/structure`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employeeId: Number(structure.employeeId),
        basicSalary: Number(structure.basicSalary),
        hra: Number(structure.hra || 0),
        otherAllowance: Number(structure.otherAllowance || 0),
        pf: Number(structure.pf || 0),
        esi: Number(structure.esi || 0)
      })
    });
    if (res.ok) {
      return { success: true, data: await res.json() };
    }
    const msg = await parseErrorMessage(res, 'Could not save salary structure.');
    return { success: false, message: msg };
  } catch (err) {
    console.error('Add salary structure error:', err);
    return { success: false, message: 'Failed to reach Payroll service via Gateway.' };
  }
}

export async function getSalaryStructure(employeeId) {
  try {
    const res = await fetch(`${API_BASE}/api/payroll/structure/${employeeId}`);
    if (res.ok) {
      return { success: true, data: await res.json() };
    }
    const msg = await parseErrorMessage(res, 'Salary structure not found.');
    return { success: false, message: msg, data: null };
  } catch (err) {
    console.error('Get salary structure error:', err);
    return { success: false, message: 'Failed to reach Payroll service via Gateway.', data: null };
  }
}

export async function calculatePayrollFromAttendance(empId, month, year, totalWorkingDays) {
  try {
    const params = new URLSearchParams({
      empId: String(empId),
      month: String(month),
      year: String(year),
      totalWorkingDays: String(totalWorkingDays)
    });
    const res = await fetch(`${API_BASE}/api/payroll/calculate-from-attendance?${params.toString()}`, {
      method: 'POST'
    });
    if (res.ok) {
      return { success: true, data: await res.json() };
    }
    const msg = await parseErrorMessage(res, 'Failed to calculate payroll from attendance.');
    return { success: false, message: msg };
  } catch (err) {
    console.error('Calculate from attendance error:', err);
    return { success: false, message: 'Failed to connect to Payroll service via Gateway.' };
  }
}

export async function calculatePayrollManual(employeeId, month, year, totalWorkingDays, presentDays) {
  try {
    const params = new URLSearchParams({
      employeeId: String(employeeId),
      month: String(month),
      year: String(year),
      totalWorkingDays: String(totalWorkingDays),
      presentDays: String(presentDays)
    });
    const res = await fetch(`${API_BASE}/api/payroll/calculate?${params.toString()}`, {
      method: 'POST'
    });
    if (res.ok) {
      return { success: true, data: await res.json() };
    }
    const msg = await parseErrorMessage(res, 'Failed to calculate payroll.');
    return { success: false, message: msg };
  } catch (err) {
    console.error('Manual calculate payroll error:', err);
    return { success: false, message: 'Failed to connect to Payroll service via Gateway.' };
  }
}

export async function getPayrollHistory(employeeId) {
  try {
    const res = await fetch(`${API_BASE}/api/payroll/history/${employeeId}`);
    if (res.ok) {
      return await res.json();
    }
    return [];
  } catch (err) {
    console.error('Get payroll history error:', err);
    return [];
  }
}
