import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { checkBackendHealth } from '../utils/api';
import {
  Clock,
  Wallet,
  Users,
  CheckCircle2,
  ArrowRight,
  Server,
  ShieldCheck,
  Database,
  Network
} from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const [gatewayStatus, setGatewayStatus] = useState({ online: null, message: 'Checking API Gateway...' });

  useEffect(() => {
    let mounted = true;
    checkBackendHealth().then((status) => {
      if (mounted) setGatewayStatus(status);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const services = [
    {
      name: 'API Gateway',
      port: ':8080',
      desc: 'Single entry router for Attendance & Payroll APIs',
      icon: Network,
      accent: '#2563eb',
      bg: '#eff6ff'
    },
    {
      name: 'Attendance & Employee',
      port: ':8081',
      desc: 'Employee profiles, daily punch in/out & monthly logs',
      icon: Clock,
      accent: '#059669',
      bg: '#ecfdf5'
    },
    {
      name: 'Payroll Service',
      port: ':8082',
      desc: 'Salary structure, Feign sync & net payslip calculation',
      icon: Wallet,
      accent: '#4f46e5',
      bg: '#eef2ff'
    },
    {
      name: 'MySQL + Eureka',
      port: ':8761',
      desc: 'Service discovery registry & dual schemas (abeshrms, hrms_payroll)',
      icon: Database,
      accent: '#d97706',
      bg: '#fffbeb'
    }
  ];

  return (
    <div className="container-fluid px-3 px-md-5 py-4" style={{ maxWidth: '1380px' }}>
      {/* Hero Banner */}
      <div className="clean-card p-4 p-md-5 my-2">
        <div className="row align-items-center g-4">
          <div className="col-12 col-lg-8">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="badge-glass badge-primary">
                <Server size={13} />
                <span>HRMS Microservices Platform</span>
              </span>
              <span className={`badge-glass ${gatewayStatus.online ? 'badge-present' : 'badge-neutral'}`}>
                <CheckCircle2 size={13} />
                <span>{gatewayStatus.online ? 'Gateway :8080 Connected' : gatewayStatus.message}</span>
              </span>
            </div>

            <h1 className="fw-bold text-dark mb-3" style={{ fontSize: '2.35rem', lineHeight: 1.18, letterSpacing: '-0.6px' }}>
              Unified Employee, <span style={{ color: '#2563eb' }}>Attendance & Payroll</span> Workspace
            </h1>

            <p className="text-secondary fs-6 mb-4" style={{ maxWidth: '610px', lineHeight: 1.65 }}>
              Day-mode enterprise portal powered by Spring Cloud API Gateway. Manage employee onboarding, track daily check-ins, inspect monthly summaries, and generate attendance-synced payslips in one place.
            </p>

            <div className="d-flex flex-wrap align-items-center gap-3">
              {user ? (
                <>
                  <Link to="/Dashboard" className="btn-hrms-primary">
                    <span>Open Attendance Dashboard</span>
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="/Payroll" className="btn-hrms-outline">
                    <Wallet size={16} />
                    <span>Open Payroll Studio</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/Login" className="btn-hrms-primary">
                    <span>Employee Sign In</span>
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="/Registration" className="btn-hrms-outline">
                    <span>Register Employee</span>
                  </Link>
                  <Link to="/Payroll" className="btn-hrms-outline">
                    <Wallet size={16} />
                    <span>Payroll Studio</span>
                  </Link>
                </>
              )}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-4 mt-4 pt-3 border-top">
              <div className="d-flex align-items-center gap-2">
                <CheckCircle2 size={16} color="#059669" />
                <span className="text-secondary small fw-medium">Gateway Routed (:8080)</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <CheckCircle2 size={16} color="#059669" />
                <span className="text-secondary small fw-medium">Auto Attendance → Payroll Sync</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <CheckCircle2 size={16} color="#059669" />
                <span className="text-secondary small fw-medium">Printable Payslips & CSV Export</span>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="p-4 rounded-3 border" style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0' }}>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="fw-bold text-dark small text-uppercase" style={{ letterSpacing: '0.5px' }}>
                  Quick Actions
                </span>
                <ShieldCheck size={18} color="#2563eb" />
              </div>

              <div className="d-flex flex-column gap-2">
                <Link to="/Dashboard" className="btn-hrms-outline justify-content-between w-100">
                  <span className="d-flex align-items-center gap-2">
                    <Clock size={16} color="#059669" /> Punch In / Attendance
                  </span>
                  <ArrowRight size={14} />
                </Link>
                <Link to="/Payroll" className="btn-hrms-outline justify-content-between w-100">
                  <span className="d-flex align-items-center gap-2">
                    <Wallet size={16} color="#4f46e5" /> Calculate Salary & Payslip
                  </span>
                  <ArrowRight size={14} />
                </Link>
                <Link to="/Directory" className="btn-hrms-outline justify-content-between w-100">
                  <span className="d-flex align-items-center gap-2">
                    <Users size={16} color="#2563eb" /> Org Logs & Employee Lookup
                  </span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Microservices Grid */}
      <div className="row g-3 mt-2">
        {services.map((svc) => {
          const Icon = svc.icon;
          return (
            <div className="col-12 col-sm-6 col-xl-3" key={svc.name}>
              <div className="clean-card p-4 h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div
                    className="d-inline-flex p-2 rounded-3"
                    style={{ backgroundColor: svc.bg, color: svc.accent }}
                  >
                    <Icon size={20} />
                  </div>
                  <span className="badge-glass badge-neutral tabular-nums">{svc.port}</span>
                </div>
                <h6 className="fw-bold text-dark mb-1">{svc.name}</h6>
                <p className="text-secondary small mb-0">{svc.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <footer className="text-center py-4 mt-4 border-top">
        <p className="text-secondary small mb-0">
          © 2026 HRMS Suite • Microservices Day-Mode Portal (Gateway :8080)
        </p>
      </footer>
    </div>
  );
}
