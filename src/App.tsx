import React, { useState, useEffect } from 'react';
import { useDatabase } from './context/DatabaseContext';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { LoginModal } from './components/auth/LoginModal';
import { AccessDeniedModal } from './components/auth/AccessDeniedModal';
import { canAccessTab } from './utils/permissions';

// Views
import { HomeView } from './views/HomeView';
import { DashboardView } from './views/DashboardView';
import { ProductsView } from './views/ProductsView';
import { StockView } from './views/StockView';
import { PurchaseView } from './views/PurchaseView';
import { SalesView } from './views/SalesView';
import { CustomersView } from './views/CustomersView';
import { ExpensesView } from './views/ExpensesView';
import { WastageView } from './views/WastageView';
import { ReportsView } from './views/ReportsView';
import { InternsView } from './views/InternsView';
import { SettingsView } from './views/SettingsView';

const VALID_TABS: NavTab[] = [
  'home',
  'dashboard',
  'products',
  'stock',
  'purchase',
  'sales',
  'customers',
  'expenses',
  'wastage',
  'reports',
  'interns',
  'settings'
];

const getInitialTab = (): NavTab => {
  const rawHash = window.location.hash.replace('#', '').trim().toLowerCase();
  if (VALID_TABS.includes(rawHash as NavTab)) {
    return rawHash as NavTab;
  }
  return 'home';
};

export const App: React.FC = () => {
  const { isAuthenticated, isAccessDenied, currentIntern } = useDatabase();
  const [currentTab, setCurrentTabState] = useState<NavTab>(getInitialTab);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const userRole = currentIntern?.role;

  // Helper to change tab & sync with URL hash so direct navigation/refresh works
  const setCurrentTab = (tab: NavTab) => {
    const safeTab: NavTab = canAccessTab(userRole, tab) ? tab : 'home';
    setCurrentTabState(safeTab);
    if (window.location.hash !== `#${safeTab}`) {
      window.location.hash = safeTab;
    }
  };

  useEffect(() => {
    const handleHashChange = () => {
      const rawHash = window.location.hash.replace('#', '').trim().toLowerCase();
      if (VALID_TABS.includes(rawHash as NavTab)) {
        const targetTab = rawHash as NavTab;
        if (canAccessTab(userRole, targetTab)) {
          setCurrentTabState(targetTab);
        } else {
          setCurrentTabState('home');
          window.location.hash = 'home';
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    // Sync initial hash or redirect away from restricted tabs for interns
    const rawHash = window.location.hash.replace('#', '').trim().toLowerCase();
    if (!VALID_TABS.includes(rawHash as NavTab) || !canAccessTab(userRole, rawHash as NavTab)) {
      const fallbackTab = canAccessTab(userRole, currentTab) ? currentTab : 'home';
      if (currentTab !== fallbackTab) {
        setCurrentTabState(fallbackTab);
      }
      if (window.location.hash !== `#${fallbackTab}`) {
        window.location.hash = fallbackTab;
      }
    }

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [userRole]);

  // Quick action from header to jump straight to POS terminal
  const handleNewSaleClick = () => {
    setCurrentTab('sales');
  };

  // Prevent background page scrolling when any modal overlay is open
  useEffect(() => {
    const checkModal = () => {
      const hasModal = document.querySelector('.modal-overlay') !== null;
      document.body.classList.toggle('modal-open', hasModal);
    };

    checkModal();

    const observer = new MutationObserver(checkModal);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      document.body.classList.remove('modal-open');
    };
  }, []);

  return (
    <div className="app-container">
      {/* Authentication checks */}
      {!isAuthenticated && <LoginModal />}
      {isAccessDenied && <AccessDeniedModal />}

      {/* Main Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => setCurrentTab(tab)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main App Content */}
      <div className="main-content">
        <Header
          currentTab={currentTab}
          onOpenMobileMenu={() => setIsMobileOpen(true)}
          onNewSaleClick={handleNewSaleClick}
        />

        <main style={{ flex: 1 }}>
          {currentTab === 'home' && (
            <HomeView
              onNavigateTab={(tab) => setCurrentTab(tab)}
              onNewSaleClick={handleNewSaleClick}
            />
          )}
          {currentTab === 'dashboard' && canAccessTab(userRole, 'dashboard') && (
            <DashboardView
              onNavigateTab={(tab) => setCurrentTab(tab)}
              onNewSaleClick={handleNewSaleClick}
            />
          )}
          {currentTab === 'products' && canAccessTab(userRole, 'products') && <ProductsView />}
          {currentTab === 'stock' && canAccessTab(userRole, 'stock') && <StockView />}
          {currentTab === 'purchase' && canAccessTab(userRole, 'purchase') && <PurchaseView />}
          {currentTab === 'sales' && canAccessTab(userRole, 'sales') && <SalesView />}
          {currentTab === 'customers' && canAccessTab(userRole, 'customers') && <CustomersView />}
          {currentTab === 'expenses' && canAccessTab(userRole, 'expenses') && <ExpensesView />}
          {currentTab === 'wastage' && canAccessTab(userRole, 'wastage') && <WastageView />}
          {currentTab === 'reports' && canAccessTab(userRole, 'reports') && <ReportsView />}
          {currentTab === 'interns' && canAccessTab(userRole, 'interns') && <InternsView />}
          {currentTab === 'settings' && canAccessTab(userRole, 'settings') && <SettingsView />}
        </main>

        {/* Fixed Mobile Bottom Navigation Bar */}
        <BottomNav
          currentTab={currentTab}
          onSelectTab={(tab) => setCurrentTab(tab)}
        />
      </div>
    </div>
  );
};

export default App;
