import { Link, useLocation } from 'react-router';
import {
  LayoutDashboard,
  Receipt,
  Users,
  UserCog,
  Building,
  Settings,
  PlusCircle,
} from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { name: 'Invoices', icon: Receipt, href: '/invoice' },
  { name: 'Clients', icon: Users, href: '/client' },
  { name: 'PIC Management', icon: UserCog, href: '/pic' },
  { name: 'Companies', icon: Building, href: '/settings/companies' },
];

const linkClass = (active: boolean) =>
  `flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
    active ? 'bg-stone-200 text-stone-900' : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
  }`;

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="w-64 border-r border-stone-200 bg-[#FAFAF9] flex flex-col hidden md:flex">
      <div className="p-6">
        <Link
          to="/invoice/create"
          className="flex items-center justify-center gap-2 bg-stone-900 text-white py-3 px-4 text-sm font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          New Invoice
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link key={item.href} to={item.href} className={linkClass(isActive)}>
              <item.icon className="w-5 h-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-stone-200">
        <Link to="/settings" className={linkClass(pathname === '/settings')}>
          <Settings className="w-5 h-5" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
