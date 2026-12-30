import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { InventoryView } from './components/InventoryView';
import { AlertsView } from './components/AlertsView';
import { PurchasesView } from './components/PurchasesView';
import { PosView } from './components/PosView';
import { CustomersView } from './components/CustomersView';
import { PrescriptionsView } from './components/PrescriptionsView';
import { DeliveryView } from './components/DeliveryView';
import { AssistantView } from './components/AssistantView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { ToastNotice } from './components/ui';
import { daysUntil, friendlyErrorMessage } from './lib/firebase';
import {
  DEFAULT_STORE_SETTINGS,
  fetchAllBatches,
  fetchAllMedicines,
  fetchAuditLogs,
  fetchCustomers,
  fetchDeliveries,
  fetchPrescriptions,
  fetchPurchases,
  fetchSales,
  fetchStockMovements,
  fetchStoreSettings,
  fetchSuppliers,
  fetchUsers,
  seedDemoPharmacyData,
} from './lib/pharmacyDb';
import {
  ROLE_ALLOWED_PAGES,
  type AuditLog,
  type Customer,
  type DeliveryOrder,
  type Medicine,
  type MedicineBatch,
  type PageRoute,
  type Prescription,
  type Purchase,
  type Sale,
  type StockMovement,
  type StoreSettings,
  type Supplier,
  type UserProfile,
} from './types';

function PharmacyWorkspace() {
  const { profile, authReady, logout } = useAuth();
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('shiv-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [batches, setBatches] = useState<MedicineBatch[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryOrder[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('shiv-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  const loadWorkspaceData = useCallback(async () => {
    if (!profile) return;
    setLoadingData(true);
    try {
      const role = profile.role;
      const isStaff = ['admin', 'pharmacist', 'sales', 'inventory', 'delivery'].includes(role);
      const isInventory = ['admin', 'pharmacist', 'inventory'].includes(role);
      const isSales = ['admin', 'pharmacist', 'sales'].includes(role);
      const isAdmin = role === 'admin';
      const isPharmacist = ['admin', 'pharmacist'].includes(role);

      const results = await Promise.allSettled([
        fetchStoreSettings(),
        fetchAllMedicines(),
        isStaff ? fetchAllBatches() : Promise.resolve([]),
        isInventory ? fetchSuppliers() : Promise.resolve([]),
        isInventory ? fetchPurchases() : Promise.resolve([]),
        fetchCustomers(profile),
        isSales || role === 'customer' ? fetchSales(profile) : Promise.resolve([]),
        isStaff ? fetchStockMovements() : Promise.resolve([]),
        fetchPrescriptions(profile),
        fetchDeliveries(profile),
        isAdmin ? fetchUsers() : Promise.resolve([]),
        isPharmacist ? fetchAuditLogs() : Promise.resolve([]),
      ]);

      if (results[0].status === 'fulfilled') setSettings(results[0].value);
      if (results[1].status === 'fulfilled') setMedicines(results[1].value);
      if (results[2].status === 'fulfilled') setBatches(results[2].value);
      if (results[3].status === 'fulfilled') setSuppliers(results[3].value);
      if (results[4].status === 'fulfilled') setPurchases(results[4].value);
      if (results[5].status === 'fulfilled') setCustomers(results[5].value);
      if (results[6].status === 'fulfilled') setSales(results[6].value);
      if (results[7].status === 'fulfilled') setMovements(results[7].value);
      if (results[8].status === 'fulfilled') setPrescriptions(results[8].value);
      if (results[9].status === 'fulfilled') setDeliveries(results[9].value);
      if (results[10].status === 'fulfilled') setAllUsers(results[10].value);
      if (results[11].status === 'fulfilled') setAuditLogs(results[11].value);
    } catch (err) {
      notify('error', friendlyErrorMessage(err));
    } finally {
      setLoadingData(false);
    }
  }, [profile, notify]);

  useEffect(() => {
    if (profile) {
      loadWorkspaceData();
    }
  }, [profile, loadWorkspaceData]);

  // Keep user on a permitted page if role changes
  useEffect(() => {
    if (!profile) return;
    const allowed = ROLE_ALLOWED_PAGES[profile.role] || ['dashboard'];
    if (!allowed.includes(activePage)) {
      setActivePage('dashboard');
    }
  }, [profile, activePage]);

  const handleSeedDemo = async () => {
    if (!profile || profile.role !== 'admin') return;
    setSeeding(true);
    try {
      await seedDemoPharmacyData(profile);
      await loadWorkspaceData();
      notify('success', 'Sample Shiv Pharmacy data loaded into Firestore.');
    } catch (err) {
      notify('error', friendlyErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  const alertCount = useMemo(() => {
    const expCount = batches.filter(
      (b) => b.quantity > 0 && b.status !== 'blocked' && daysUntil(b.expiryDate) <= settings.expiryAlertDays
    ).length;
    const lowCount = medicines.filter((m) => m.totalStock <= m.reorderLevel).length;
    return expCount + lowCount;
  }, [batches, medicines, settings.expiryAlertDays]);

  const pendingRxCount = useMemo(
    () => prescriptions.filter((r) => r.status === 'pending').length,
    [prescriptions]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f3fa] dark:bg-[#11101a]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-xl shiv-brand-3d text-white flex items-center justify-center font-display font-bold mx-auto">
            SP
          </div>
          <p className="text-sm text-[#565269] dark:text-[#b7b3c9]">Loading Shiv Pharmacy...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <LoginView />;
  }

  if (!profile.active) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f3fa] dark:bg-[#11101a] p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-2xl p-8 text-center">
          <h1 className="text-xl font-bold text-[#171422] dark:text-[#f2f0f8]">
            Account Disabled
          </h1>
          <p className="text-sm text-[#565269] dark:text-[#b7b3c9] mt-2">
            Your Shiv Pharmacy account is currently inactive. Please contact the pharmacy owner.
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-6 px-5 py-2.5 rounded-lg bg-[#5425a8] text-white text-sm font-medium cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppShell
      user={profile}
      activePage={activePage}
      onNavigate={setActivePage}
      onLogout={logout}
      onRefresh={loadWorkspaceData}
      refreshing={loadingData}
      alertCount={alertCount}
      pendingRxCount={pendingRxCount}
      darkMode={darkMode}
      onToggleTheme={() => setDarkMode((d) => !d)}
      pharmacyName={settings.pharmacyName}
    >
      {activePage === 'dashboard' && (
        <DashboardView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          sales={sales}
          purchases={purchases}
          deliveries={deliveries}
          prescriptions={prescriptions}
          onNavigate={setActivePage}
          onSeedDemo={handleSeedDemo}
          seeding={seeding}
        />
      )}

      {activePage === 'inventory' && (
        <InventoryView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          suppliers={suppliers}
          movements={movements}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'alerts' && (
        <AlertsView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          onReload={loadWorkspaceData}
          onNavigate={setActivePage}
          onNotify={notify}
        />
      )}

      {activePage === 'purchases' && (
        <PurchasesView
          user={profile}
          settings={settings}
          medicines={medicines}
          suppliers={suppliers}
          purchases={purchases}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'pos' && (
        <PosView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          customers={customers}
          sales={sales}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'customers' && (
        <CustomersView
          user={profile}
          settings={settings}
          customers={customers}
          sales={sales}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'prescriptions' && (
        <PrescriptionsView
          user={profile}
          customers={customers}
          prescriptions={prescriptions}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'delivery' && (
        <DeliveryView
          user={profile}
          settings={settings}
          customers={customers}
          staffUsers={allUsers}
          deliveries={deliveries}
          onReload={loadWorkspaceData}
          onNotify={notify}
        />
      )}

      {activePage === 'assistant' && <AssistantView user={profile} onNotify={notify} />}

      {activePage === 'reports' && (
        <ReportsView
          user={profile}
          settings={settings}
          medicines={medicines}
          batches={batches}
          sales={sales}
          purchases={purchases}
          onNotify={notify}
        />
      )}

      {activePage === 'settings' && (
        <SettingsView
          user={profile}
          settings={settings}
          allUsers={allUsers}
          auditLogs={auditLogs}
          onReload={loadWorkspaceData}
          onSeedDemo={handleSeedDemo}
          seeding={seeding}
          onNotify={notify}
        />
      )}

      <ToastNotice notice={notice} onDismiss={() => setNotice(null)} />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PharmacyWorkspace />
      </AuthProvider>
    </ErrorBoundary>
  );
}
