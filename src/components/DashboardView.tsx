import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ShoppingCart,
  PackagePlus,
  AlertTriangle,
  Truck,
  Database,
  ArrowRight,
  FileText,
  HeartPulse,
} from 'lucide-react';
import { PageHeader, StatusText, btnPrimary, btnSecondary } from './ui';
import { daysUntil, formatINR, todayISO } from '../lib/firebase';
import {
  ROLE_ALLOWED_PAGES,
  type DeliveryOrder,
  type Medicine,
  type MedicineBatch,
  type PageRoute,
  type Prescription,
  type Purchase,
  type Sale,
  type StoreSettings,
  type UserProfile,
} from '../types';

export function DashboardView({
  user,
  settings,
  medicines,
  batches,
  sales,
  purchases,
  deliveries,
  prescriptions,
  onNavigate,
  onSeedDemo,
  seeding,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  sales: Sale[];
  purchases: Purchase[];
  deliveries: DeliveryOrder[];
  prescriptions: Prescription[];
  onNavigate: (page: PageRoute) => void;
  onSeedDemo: () => void;
  seeding: boolean;
}) {
  const allowed = ROLE_ALLOWED_PAGES[user.role];
  const today = todayISO();
  const currency = settings.currency || '₹';

  const metrics = useMemo(() => {
    const todaySales = sales
      .filter((s) => s.saleDate === today && s.status === 'completed')
      .reduce((acc, s) => acc + s.grandTotal, 0);
    const todayPurchases = purchases
      .filter((p) => p.invoiceDate === today && p.status !== 'cancelled')
      .reduce((acc, p) => acc + p.grandTotal, 0);
    const expiredBatches = batches.filter(
      (b) => b.quantity > 0 && (b.status === 'expired' || daysUntil(b.expiryDate) <= 0)
    );
    const nearExpiryBatches = batches.filter((b) => {
      const d = daysUntil(b.expiryDate);
      return b.quantity > 0 && b.status !== 'blocked' && d > 0 && d <= settings.expiryAlertDays;
    });
    const lowStockMeds = medicines.filter((m) => m.totalStock <= m.reorderLevel);
    const activeDeliveries = deliveries.filter(
      (d) => !['delivered', 'cancelled', 'failed'].includes(d.status)
    );
    const pendingRx = prescriptions.filter((r) => r.status === 'pending');

    return {
      todaySales,
      todayPurchases,
      expiredCount: expiredBatches.length,
      nearExpiryCount: nearExpiryBatches.length,
      lowStockCount: lowStockMeds.length,
      activeDeliveryCount: activeDeliveries.length,
      pendingRxCount: pendingRx.length,
      urgentBatches: [...expiredBatches, ...nearExpiryBatches].slice(0, 5),
      lowStockMeds: lowStockMeds.slice(0, 5),
    };
  }, [sales, purchases, batches, medicines, deliveries, prescriptions, today, settings.expiryAlertDays]);

  const chartData = useMemo(() => {
    const days: { date: string; label: string; sales: number; purchases: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      const daySales = sales
        .filter((s) => s.saleDate === iso && s.status === 'completed')
        .reduce((acc, s) => acc + s.grandTotal, 0);
      const dayPurchases = purchases
        .filter((p) => p.invoiceDate === iso && p.status !== 'cancelled')
        .reduce((acc, p) => acc + p.grandTotal, 0);
      days.push({
        date: iso,
        label,
        sales: Number(daySales.toFixed(2)),
        purchases: Number(dayPurchases.toFixed(2)),
      });
    }
    return days;
  }, [sales, purchases]);

  const showEmptySeedPrompt =
    user.role === 'admin' && medicines.length === 0 && !settings.demoSeeded;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user.name.split(' ')[0]}`}
        subtitle={`${settings.pharmacyName} · ${new Date().toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}`}
        actions={
          <>
            {allowed.includes('pos') && (
              <button type="button" onClick={() => onNavigate('pos')} className={btnPrimary}>
                <ShoppingCart className="w-4 h-4" />
                Open POS Billing
              </button>
            )}
            {allowed.includes('purchases') && (
              <button
                type="button"
                onClick={() => onNavigate('purchases')}
                className={btnSecondary}
              >
                <PackagePlus className="w-4 h-4" />
                Receive Purchase
              </button>
            )}
          </>
        }
      />

      {showEmptySeedPrompt && (
        <div className="shiv-surface-3d border border-[#c4c6d0] dark:border-[#3e385c] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl shiv-brand-3d text-white flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">
                Initialize Shiv Pharmacy with sample records
              </h2>
              <p className="text-sm text-[#565269] dark:text-[#b7b3c9] mt-0.5 max-w-xl">
                Load authentic medicines, batches (including near-expiry and low-stock items),
                suppliers, customer profiles, a GST invoice, prescription, and delivery order
                into Firestore so you can test every workflow immediately.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSeedDemo}
            disabled={seeding}
            className={btnPrimary}
          >
            {seeding ? 'Loading sample data...' : 'Load Sample Data'}
          </button>
        </div>
      )}

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs font-medium text-[#565269] dark:text-[#b7b3c9]">
            Today's Sales
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#171422] dark:text-[#f2f0f8]">
            {formatINR(metrics.todaySales, currency)}
          </div>
          <div className="mt-1.5 text-xs text-[#76728a] dark:text-[#8b86a3]">
            {sales.filter((s) => s.saleDate === today && s.status === 'completed').length} completed bills
          </div>
        </div>

        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs font-medium text-[#565269] dark:text-[#b7b3c9]">
            Today's Purchases
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#171422] dark:text-[#f2f0f8]">
            {formatINR(metrics.todayPurchases, currency)}
          </div>
          <div className="mt-1.5 text-xs text-[#76728a] dark:text-[#8b86a3]">
            {purchases.filter((p) => p.invoiceDate === today).length} purchase orders
          </div>
        </div>

        <button
          type="button"
          onClick={() => allowed.includes('alerts') && onNavigate('alerts')}
          className="text-left bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] hover:border-[#5425a8]/50 rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="text-xs font-medium text-[#565269] dark:text-[#b7b3c9]">
            Expiry & Low Stock
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#171422] dark:text-[#f2f0f8]">
            {metrics.expiredCount + metrics.nearExpiryCount + metrics.lowStockCount}
          </div>
          <div className="mt-1.5 text-xs text-amber-700 dark:text-amber-400">
            {metrics.expiredCount} expired · {metrics.nearExpiryCount} expiring · {metrics.lowStockCount} low
          </div>
        </button>

        <button
          type="button"
          onClick={() => allowed.includes('delivery') && onNavigate('delivery')}
          className="text-left bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] hover:border-[#5425a8]/50 rounded-xl p-5 transition-colors cursor-pointer"
        >
          <div className="text-xs font-medium text-[#565269] dark:text-[#b7b3c9]">
            Active Deliveries & Rx
          </div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#171422] dark:text-[#f2f0f8]">
            {metrics.activeDeliveryCount}
          </div>
          <div className="mt-1.5 text-xs text-[#5425a8] dark:text-[#b799ec]">
            {metrics.pendingRxCount} prescriptions pending review
          </div>
        </button>
      </div>

      {/* Main Analytical Row */}
      {['admin', 'pharmacist', 'sales', 'inventory'].includes(user.role) && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          <div className="xl:col-span-7 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Sales & Purchases (Last 7 Days)
                </h2>
                <p className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-0.5">
                  Daily invoice totals recorded in Firestore
                </p>
              </div>
              {allowed.includes('reports') && (
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  Reports <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="flex-1 min-h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e2ee" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#76728a' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#76728a' }} axisLine={false} tickLine={false} width={52} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#191726',
                      border: '1px solid #2d2942',
                      borderRadius: '8px',
                      color: '#f2f0f8',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown) => formatINR(Number(value), currency)}
                  />
                  <Bar dataKey="sales" name="Sales" fill="#5425a8" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="purchases" name="Purchases" fill="#c4c6d0" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Attention Required
                </h2>
              </div>
              {allowed.includes('alerts') && (
                <button
                  type="button"
                  onClick={() => onNavigate('alerts')}
                  className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer whitespace-nowrap"
                >
                  View all
                </button>
              )}
            </div>

            {metrics.urgentBatches.length === 0 && metrics.lowStockMeds.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-sm text-[#76728a] dark:text-[#8b86a3] py-10">
                All active batches are healthy and above reorder thresholds.
              </div>
            ) : (
              <div className="divide-y divide-[#efecf6] dark:divide-[#2d2942] text-sm">
                {metrics.urgentBatches.map((b) => {
                  const d = daysUntil(b.expiryDate);
                  return (
                    <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-medium text-[#171422] dark:text-[#f2f0f8] truncate">
                          {b.medicineName || b.medicineId}
                        </div>
                        <div className="text-xs text-[#76728a] dark:text-[#8b86a3] font-mono tabular-nums mt-0.5">
                          Batch {b.batchNo} · Exp {b.expiryDate} · Qty {b.quantity}
                        </div>
                      </div>
                      <StatusText
                        label={d <= 0 ? 'Expired' : `${d}d left`}
                        tone={d <= 0 ? 'danger' : 'warning'}
                      />
                    </div>
                  );
                })}
                {metrics.lowStockMeds.map((m) => (
                  <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-[#171422] dark:text-[#f2f0f8] truncate">
                        {m.brandName} {m.strength}
                      </div>
                      <div className="text-xs text-[#76728a] dark:text-[#8b86a3] font-mono tabular-nums mt-0.5">
                        Stock {m.totalStock} / Reorder {m.reorderLevel}
                      </div>
                    </div>
                    <StatusText label={m.totalStock === 0 ? 'Out of stock' : 'Low stock'} tone={m.totalStock === 0 ? 'danger' : 'warning'} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Bills & Quick Workflow Shortcuts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8]">
              Recent Invoices
            </h2>
            {allowed.includes('pos') && (
              <button
                type="button"
                onClick={() => onNavigate('pos')}
                className="text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
              >
                Open billing
              </button>
            )}
          </div>

          {sales.length === 0 ? (
            <p className="text-sm text-[#76728a] dark:text-[#8b86a3] py-6">
              No sales recorded yet. Complete your first bill in POS & Billing.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-2.5 pr-4 font-medium">Invoice</th>
                    <th className="py-2.5 pr-4 font-medium">Customer</th>
                    <th className="py-2.5 pr-4 font-medium">Date</th>
                    <th className="py-2.5 pr-4 font-medium">Payment</th>
                    <th className="py-2.5 font-medium text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                  {sales.slice(0, 6).map((s) => (
                    <tr key={s.id} className="hover:bg-[#f5f3fa]/70 dark:hover:bg-[#221f33]/50">
                      <td className="py-2.5 pr-4 font-mono text-xs tabular-nums">{s.invoiceNo}</td>
                      <td className="py-2.5 pr-4">{s.customerName}</td>
                      <td className="py-2.5 pr-4 font-mono text-xs text-[#565269] dark:text-[#b7b3c9] tabular-nums">
                        {s.saleDate}
                      </td>
                      <td className="py-2.5 pr-4">
                        <StatusText
                          label={`${s.paymentMethod.toUpperCase()} · ${s.status}`}
                          tone={s.status === 'returned' ? 'danger' : 'success'}
                        />
                      </td>
                      <td className="py-2.5 font-mono text-right font-semibold tabular-nums">
                        {formatINR(s.grandTotal, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col gap-2.5">
          <h2 className="text-base font-semibold text-[#171422] dark:text-[#f2f0f8] mb-1">
            Quick Workflows
          </h2>
          {allowed.includes('prescriptions') && (
            <button
              type="button"
              onClick={() => onNavigate('prescriptions')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] hover:bg-[#ede6fb] dark:hover:bg-[#2b2640] text-sm font-medium transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="w-4 h-4 text-[#5425a8] dark:text-[#b799ec]" />
                Prescription Review
              </span>
              <span className="font-mono text-xs text-[#565269] dark:text-[#b7b3c9] tabular-nums">
                {metrics.pendingRxCount}
              </span>
            </button>
          )}
          {allowed.includes('delivery') && (
            <button
              type="button"
              onClick={() => onNavigate('delivery')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] hover:bg-[#ede6fb] dark:hover:bg-[#2b2640] text-sm font-medium transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#5425a8] dark:text-[#b799ec]" />
                Home Delivery Queue
              </span>
              <span className="font-mono text-xs text-[#565269] dark:text-[#b7b3c9] tabular-nums">
                {metrics.activeDeliveryCount}
              </span>
            </button>
          )}
          {allowed.includes('assistant') && (
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] hover:bg-[#ede6fb] dark:hover:bg-[#2b2640] text-sm font-medium transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <HeartPulse className="w-4 h-4 text-[#5425a8] dark:text-[#b799ec]" />
                AI Health Assistant
              </span>
              <ArrowRight className="w-4 h-4 text-[#76728a]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
