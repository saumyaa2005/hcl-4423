import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkBackendHealth } from '../utils/api';
import {
  Building2,
  LayoutDashboard,
  Wallet,
  Users,
  UserPlus,
  LogIn,
  LogOut,
  Home
} from 'lucide-react';

export default function Navbar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [gatewayOnline, setGatewayOnline] = useState(null);

  useEffect(() => {
    let mounted = true;
    const verify = async () => {
      const status = await checkBackendHealth();
      if (mounted) setGatewayOnline(status.online);
    };
    verify();
    const timer = setInterval(verify, 30000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const isActive = (path) => location.pathname.toLowerCase() === path.toLowerCase();

  return (
    <nav
      className="navbar navbar-expand-lg sticky-top no-print"
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '10px 0',
        zIndex: 1000,
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)'
      }}
    >
      <div className="container-fluid px-3 px-lg-5">
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2 text-decoration-none">
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)'
            }}
          >
            <Building2 size={20} />
          </div>
          <div className="d-flex flex-column">
            <span
              style={{
                fontWeight: 800,
                fontSize: '1.1rem',
                color: '#0f172a',
                letterSpacing: '-0.3px',
                lineHeight: 1.1
              }}
            >
              HRMS<span style={{ color: '#2563eb' }}> Suite</span>
            </span>
            <span
              style={{
                fontSize: '0.66rem',
                color: '#64748b',
                letterSpacing: '0.45px',
                textTransform: 'uppercase',
                fontWeight: 700
              }}
            >
              Attendance & Payroll Hub
            </span>
          </div>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#hrmsNavbar"
          aria-controls="hrmsNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="hrmsNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-1">
            <li className="nav-item">
              <Link
                to="/"
                className="nav-link px-3 py-2 rounded-2 d-flex align-items-center gap-2"
                style={{
                  backgroundColor: isActive('/') ? '#eff6ff' : 'transparent',
                  color: isActive('/') ? '#1d4ed8' : '#475569',
                  fontWeight: isActive('/') ? 700 : 500,
                  fontSize: '0.88rem'
                }}
              >
                <Home size={16} />
                <span>Home</span>
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/Dashboard"
                className="nav-link px-3 py-2 rounded-2 d-flex align-items-center gap-2"
                style={{
                  backgroundColor: isActive('/dashboard') ? '#eff6ff' : 'transparent',
                  color: isActive('/dashboard') ? '#1d4ed8' : '#475569',
                  fontWeight: isActive('/dashboard') ? 700 : 500,
                  fontSize: '0.88rem'
                }}
              >
                <LayoutDashboard size={16} />
                <span>Attendance</span>
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/Payroll"
                className="nav-link px-3 py-2 rounded-2 d-flex align-items-center gap-2"
                style={{
                  backgroundColor: isActive('/payroll') ? '#eff6ff' : 'transparent',
                  color: isActive('/payroll') ? '#1d4ed8' : '#475569',
                  fontWeight: isActive('/payroll') ? 700 : 500,
                  fontSize: '0.88rem'
                }}
              >
                <Wallet size={16} />
                <span>Payroll</span>
              </Link>
            </li>

            <li className="nav-item">
              <Link
                to="/Directory"
                className="nav-link px-3 py-2 rounded-2 d-flex align-items-center gap-2"
                style={{
                  backgroundColor: isActive('/directory') ? '#eff6ff' : 'transparent',
                  color: isActive('/directory') ? '#1d4ed8' : '#475569',
                  fontWeight: isActive('/directory') ? 700 : 500,
                  fontSize: '0.88rem'
                }}
              >
                <Users size={16} />
                <span>Records & Lookup</span>
              </Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span
              className={`badge-glass ${gatewayOnline === true ? 'badge-present' : gatewayOnline === false ? 'badge-danger' : 'badge-neutral'}`}
              title="Connected via Spring Cloud API Gateway (localhost:8080)"
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: gatewayOnline === true ? '#059669' : gatewayOnline === false ? '#e11d48' : '#64748b'
                }}
              ></span>
              <span>
                {gatewayOnline === true
                  ? 'Gateway :8080 Online'
                  : gatewayOnline === false
                    ? 'Gateway Offline'
                    : 'Checking Gateway...'}
              </span>
            </span>

            {user ? (
              <div className="d-flex align-items-center gap-2">
                <div
                  className="d-flex align-items-center gap-2 px-3 py-1 rounded-pill"
                  style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0'
                  }}
                >
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: '#2563eb',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      color: '#ffffff',
                      fontSize: '0.8rem'
                    }}
                  >
                    {user.emp_name ? user.emp_name.charAt(0).toUpperCase() : 'E'}
                  </div>
                  <div className="d-flex flex-column text-start">
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.15 }}>
                      {user.emp_name || `Employee #${user.emp_id}`}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                      ID #{user.emp_id} {user.designation ? `• ${user.designation}` : ''}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 px-3 py-1 rounded-2"
                  style={{ fontSize: '0.8rem', fontWeight: 600 }}
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/Login" className="btn-hrms-outline py-1 px-3">
                  <LogIn size={15} />
                  <span>Sign In</span>
                </Link>
                <Link to="/Registration" className="btn-hrms-primary py-1 px-3">
                  <UserPlus size={15} />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
