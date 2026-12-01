import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Users, TrendingUp, X } from 'lucide-react';

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
  className?: string;
}

const NAV_ITEMS = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/orders', label: 'Orders', icon: ShoppingCart },
  { path: '/customers', label: 'Customers', icon: Users },
];

function Sidebar({ open, onClose, className }: SidebarProps) {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const nav = (
    <>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <TrendingUp size={18} color="#fff" strokeWidth={2.5} />
          </div>
          <span className="font-mono font-bold text-lg">AnalyzePro</span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="md:hidden p-2 -mr-2 rounded-md hover:bg-muted transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1" role="navigation" aria-label="Primary">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            onClick={() => onClose?.()}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-150 cursor-pointer ${
              isActive(path)
                ? 'bg-brand-soft text-brand'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
            aria-current={isActive(path) ? 'page' : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );

  return (
    <div
      className={className ?? 'flex flex-col h-full'}
      aria-hidden={className ? !open : undefined}
    >
      {nav}
    </div>
  );
}

export default Sidebar;