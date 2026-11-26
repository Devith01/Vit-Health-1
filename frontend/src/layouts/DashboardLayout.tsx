import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_CONFIG } from '../config/roleConfig';
import { RoleName } from '../types/auth';
import {
  HeartPulse,
  LayoutDashboard,
  Stethoscope,
  Calendar,
  ShieldAlert,
  Truck,
  Pill,
  Brain,
  User,
  Layers,
  FileText,
  Clock,
  Award,
  MapPin,
  Activity,
  TrendingUp,
  Bell,
  AlertTriangle,
  MessageSquare,
  PackageCheck,
  Users,
  BarChart,
  Cpu,
  UserCheck,
  Sparkles,
  LogOut,
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const ICON_MAP: Record<string, any> = {
  LayoutDashboard,
  Stethoscope,
  Calendar,
  ShieldAlert,
  Truck,
  Pill,
  Brain,
  FileText,
  Clock,
  Award,
  MapPin,
  Activity,
  TrendingUp,
  Bell,
  AlertTriangle,
  MessageSquare,
  PackageCheck,
  Users,
  BarChart,
  Cpu,
  UserCheck,
  Layers,
};

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const rawRole = user?.role || user?.roleName || 'STUDENT';
  const normalizedRole = rawRole.trim().toUpperCase().replace(/\s+/g, '_') as RoleName;

  const roleConfig = ROLE_CONFIG[normalizedRole] || ROLE_CONFIG.STUDENT;
  const navigationItems = roleConfig ? roleConfig.navigation : ROLE_CONFIG.STUDENT.navigation;

  const homePath = '/student/dashboard';
  return (
    <div className="min-h-screen bg-[#dceeff] text-[#000000] flex flex-col relative font-sans">
      {/* Top Header - Slush Pill Nav & Sticker Aesthetics */}
      <header className="border-b border-[#000000] bg-[#dceeff] sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        {/* Brand Logo Badge */}
        <Link to={homePath} className="flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-[1600px] bg-[#ffffff] border border-[#000000] flex items-center justify-center text-[#4da2ff] shadow-none transform group-hover:rotate-6 transition-transform">
            <HeartPulse className="h-6 w-6 text-[#fb4903] stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#000000] flex items-center gap-1.5 font-['Space_Grotesk',sans-serif]">
              VIT-HEALTH
            </h1>
            <p className="text-[11px] text-[#000000] font-bold opacity-75">
              Campus Healthcare Portal &bull; VTOP Integrated
            </p>
          </div>
        </Link>

        {/* Slush Capsule Navigation Pill */}
        <nav className="hidden lg:flex items-center gap-2 bg-[#ffffff] px-3 py-1.5 rounded-[1600px] border border-[#000000]">
          {navigationItems.map((item) => {
            const IconComponent = ICON_MAP[item.iconName] || LayoutDashboard;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`px-3.5 py-1.5 rounded-[1600px] text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#000000] text-[#ffffff] border border-[#000000]'
                    : 'text-[#000000] hover:bg-[#e9e9e9] border border-transparent'
                }`}
              >
                <IconComponent className={`h-3.5 w-3.5 ${isActive ? 'text-[#ffd731]' : 'text-[#000000]'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 bg-[#ffffff] px-4 py-2 rounded-[1600px] border border-[#000000]">
          <User className="h-4 w-4 text-[#4da2ff]" />
          <span className="text-xs font-bold text-[#000000] uppercase">
            {(user?.fullName || user?.name || 'Student').toUpperCase()}
          </span>
          <span className="text-[10px] font-bold text-[#000000] bg-[#e9ccff] border border-[#000000] rounded-[1600px] px-2 py-0.5">
            {normalizedRole.replace(/_/g, ' ')}
          </span>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Log out"
            aria-label="Log out"
            className="h-9 w-9 shrink-0 rounded-full border border-[#000000] bg-[#ffffff] text-[#000000] flex items-center justify-center transition-colors hover:bg-[#fb4903] hover:text-[#ffffff]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Body Canvas */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-8 space-y-8 bg-[#dceeff]">{children}</main>

      {/* Footer */}
            <footer className="border-t border-[#000000] bg-[#ffffff] px-8 py-5 text-center text-xs font-bold text-[#000000] flex items-center justify-center max-w-[1440px] mx-auto w-full rounded-[20px] mb-6">
        <span>Made with love by VITB students for VITB students <span style={{ color: 'red' }}>❤️</span></span>
      </footer>
    </div>
  );
};
