import React from 'react';
import { Home, LayoutDashboard, ReceiptText, Package, BarChart3, Boxes, Users, Settings, LucideIcon } from 'lucide-react';
import { NavTab } from './Sidebar';
import { useDatabase } from '../../context/DatabaseContext';
import { isInternRole } from '../../utils/permissions';

interface BottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onSelectTab }) => {
  const { currentIntern } = useDatabase();

  const items: { id: NavTab; label: string; icon: LucideIcon }[] = isInternRole(currentIntern?.role)
    ? [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'stock', label: 'Stock', icon: Boxes },
        { id: 'sales', label: 'Sales', icon: ReceiptText },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'settings', label: 'Settings', icon: Settings },
      ]
    : [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'sales', label: 'Sales', icon: ReceiptText },
        { id: 'products', label: 'Products', icon: Package },
        { id: 'reports', label: 'Reports', icon: BarChart3 },
      ];

  return (
    <nav className="app-bottom-nav" aria-label="Mobile Bottom Navigation">
      {items.map(item => {
        const Icon = item.icon;
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            aria-label={item.label}
          >
            <div className="bottom-nav-icon-wrapper">
              <Icon size={20} color={isActive ? 'var(--primary-orange)' : '#64748B'} />
            </div>
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
