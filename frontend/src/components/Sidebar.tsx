'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, History, Download, Settings, LogOut, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const links = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Analysis History', href: '/dashboard/history', icon: History },
    { name: 'Exports', href: '/dashboard/exports', icon: Download },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 h-screen flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Search className="text-blue-500" />
          ReviewScope <span className="text-blue-500">AI</span>
        </h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-1.5 mt-6">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = link.href === '/dashboard' 
            ? pathname === '/dashboard' 
            : pathname.startsWith(link.href);
            
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative overflow-hidden ${
                isActive 
                  ? 'bg-blue-500/10 text-blue-400 font-semibold shadow-inner' 
                  : 'hover:bg-slate-800/50 hover:text-slate-100 text-slate-400'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-blue-500 rounded-r-full" />
              )}
              <Icon size={20} className={`transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-400 hover:bg-slate-800 hover:text-red-300 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
