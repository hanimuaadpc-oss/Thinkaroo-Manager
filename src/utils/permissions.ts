import type { NavTab } from '../components/layout/Sidebar';
import type { Intern } from '../types';

export const INTERN_ALLOWED_TABS: readonly NavTab[] = [
  'home',
  'stock',
  'sales',
  'customers',
  'expenses',
  'wastage',
  'settings',
];

export function isInternRole(role?: Intern['role']): boolean {
  return role === 'INTERN';
}

export function canAccessTab(role: Intern['role'] | undefined, tab: NavTab): boolean {
  if (isInternRole(role)) {
    return INTERN_ALLOWED_TABS.includes(tab);
  }
  return true;
}
