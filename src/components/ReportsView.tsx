import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { Download } from 'lucide-react';
import { PageHeader, btnSecondary, inputClass } from './ui';
import { daysUntil, exportCsvFile, formatINR, todayISO } from '../lib/firebase';
import { logAudit } from '../lib/pharmacyDb';
import type { Medicine, MedicineBatch, Purchase, Sale, StoreSettings, UserProfile } from '../types';

const PIE_COLORS = ['#5425a8', '#8b68cc', '#c4c6d0', '#361573'];

export function ReportsView({
  user,
  settings,
  medicines,
  batches,
  sales,
  purchases,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  sales: Sale[];
  purchases: Purchase[];
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState(todayISO());

  const stats = useMemo(() => {
    const scopedSales = sales.filter(
      (s) => s.saleDate >= fromDate && s.saleDate <= toDate
    );
    const completedSales = scopedSales.filter((s) => s.status === 'completed');
    const returnedSales = scopedSales.filter((s) => s.status === 'returned');
    const scopedPurchases = purchases.filter(
      (p) => p.invoiceDate >= fromDate && p.invoiceDate <= toDate && p.status !== 'cancelled'
    );

    const salesTotal = completedSales.reduce((acc, s) => acc + s.grandTotal, 0);
    const returnsTotal = returnedSales.reduce((acc, s) => acc + s.grandTotal, 0);
    const taxTotal = completedSales.reduce((acc, s) => acc + s.taxTotal, 0);
    const discountTotal = completedSales.reduce((acc, s) => acc + (s.discountTotal || 0), 0);
    const purchaseTotal = scopedPurchases.reduce((acc, p) => acc + p.grandTotal, 0);

    let estimatedCost = 0;
    const itemSales = new Map<string, { name: string; qty: number; revenue: number }>();
    completedSales.forEach((s) => {
      (s.items || []).forEach((item) => {
        estimatedCost += (item.purchaseRate || 0) * item.quantity;
        const curr = itemSales.get(item.medicineId) || {
          name: item.medicineName,
          qty: 0,
          revenue: 0,
        };
        curr.qty += item.quantity;
        curr.revenue += item.lineTotal;
        itemSales.set(item.medicineId, curr);
      });
    });
    const grossMargin = salesTotal - taxTotal - estimatedCost;

    const paymentMap = new Map<string, number>();
    completedSales.forEach((s) => {
      const k = s.paymentMethod.toUpperCase();
      paymentMap.set(k, (paymentMap.get(k) || 0) + s.grandTotal);
    });
    const paymentBreakdown = Array.from(paymentMap.entries()).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }));

    const topItems = Array.from(itemSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    const stockCostValue = batches
      .filter((b) => b.quantity > 0)
      .reduce((acc, b) => acc + b.quantity * b.purchaseRate, 0);
    const stockMrpValue = batches
      .filter((b) => b.quantity > 0)
      .reduce((acc, b) => acc + b.quantity * b.mrp, 0);
    const expiringCount = batches.filter(
      (b) => b.quantity > 0 && daysUntil(b.expiryDate) <= settings.expiryAlertDays
    ).length;

    return {
      completedSales,
      salesTotal,
      returnsTotal,
      taxTotal,
      discountTotal,
      purchaseTotal,
      grossMargin,
      paymentBreakdown,
      topItems,
      stockCostValue,
      stockMrpValue,
      expiringCount,
    };
  }, [sales, purchases, batches, fromDate, toDate, settings.expiryAlertDays]);

  const handleExportSales = async () => {
    exportCsvFile(
      `shiv-pharmacy-sales-${fromDate}-to-${toDate}.csv`,
      ['Invoice No', 'Date', 'Customer', 'Payment Mode', 'Status', 'Subtotal', 'Discount', 'GST Tax', 'Grand Total'],
      stats.completedSales.map((s) => [
        s.invoiceNo,
        s.saleDate,
        s.customerName,
        s.paymentMethod,
        s.status,
        s.subtotal,
        s.discountTotal || 0,
        s.taxTotal,
        s.grandTotal,
      ])
    );
    await logAudit(user, 'Exported Sales Report', 'report', `Exported CSV (${fromDate} to ${toDate})`);
    onNotify('success', 'Sales CSV downloaded.');
  };

  const handleExportStock = async () => {
    exportCsvFile(
      `shiv-pharmacy-stock-expiry-${todayISO()}.csv`,
      ['Medicine', 'Batch', 'Expiry', 'Days Left', 'Qty', 'Purchase Rate', 'MRP', 'Status'],
      batches.map((b) => [
        b.medicineName || b.medicineId,
        b.batchNo,
        b.expiryDate,
        daysUntil(b.expiryDate),
        b.quantity,
        b.purchaseRate,
        b.mrp,
        b.status,
      ])
    );
    await logAudit(user, 'Exported Stock & Expiry Report', 'report', 'Exported batch valuation CSV');
    onNotify('success', 'Stock & expiry CSV downloaded.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Operational sales, purchase, tax, and gross-margin summaries (gross margin excludes rent, salaries, and overhead)"
        actions={
          <>
            <button type="button" onClick={handleExportStock} className={btnSecondary}>
              <Download className="w-4 h-4" /> Export Stock CSV
            </button>
            <button type="button" onClick={handleExportSales} className={btnSecondary}>
              <Download className="w-4 h-4" /> Export Sales CSV
            </button>
          </>
        }
      />

      <div className="flex flex-wrap items-end gap-3 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-4">
        <div>
          <label className="block text-xs text-[#565269] dark:text-[#b7b3c9] mb-1">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs text-[#565269] dark:text-[#b7b3c9] mb-1">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9]">Sales Total</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums">
            {formatINR(stats.salesTotal, currency)}
          </div>
          <div className="text-xs text-[#76728a] mt-1">
            Returns: {formatINR(stats.returnsTotal, currency)}
          </div>
        </div>
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9]">Purchases Total</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums">
            {formatINR(stats.purchaseTotal, currency)}
          </div>
          <div className="text-xs text-[#76728a] mt-1">
            GST Collected: {formatINR(stats.taxTotal, currency)}
          </div>
        </div>
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9]">Estimated Gross Margin</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#5425a8] dark:text-[#b799ec]">
            {formatINR(stats.grossMargin, currency)}
          </div>
          <div className="text-xs text-[#76728a] mt-1">
            Excludes operating expenses (not net profit)
          </div>
        </div>
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <div className="text-xs text-[#565269] dark:text-[#b7b3c9]">Stock Valuation (Cost)</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums">
            {formatINR(stats.stockCostValue, currency)}
          </div>
          <div className="text-xs text-[#76728a] mt-1">
            MRP Value: {formatINR(stats.stockMrpValue, currency)} · {stats.expiringCount} expiring
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <h2 className="text-base font-semibold mb-4">Payment Method Breakdown</h2>
          {stats.paymentBreakdown.length === 0 ? (
            <p className="text-sm text-[#76728a] py-12 text-center">
              No completed sales in the selected date range.
            </p>
          ) : (
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.paymentBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {stats.paymentBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: unknown) => formatINR(Number(val), currency)} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="xl:col-span-7 bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5">
          <h2 className="text-base font-semibold mb-4">Top-Selling Medicines</h2>
          {stats.topItems.length === 0 ? (
            <p className="text-sm text-[#76728a] py-12 text-center">
              Complete sales invoices to view top-selling rankings.
            </p>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-2 pr-4 font-medium">Medicine</th>
                  <th className="py-2 pr-4 font-medium text-right">Units Sold</th>
                  <th className="py-2 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {stats.topItems.map((item) => (
                  <tr key={item.name}>
                    <td className="py-2.5 pr-4 font-medium">{item.name}</td>
                    <td className="py-2.5 pr-4 font-mono text-right tabular-nums">{item.qty}</td>
                    <td className="py-2.5 font-mono text-right font-semibold tabular-nums">
                      {formatINR(item.revenue, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="mt-4 pt-3 border-t border-[#efecf6] dark:border-[#2d2942] text-xs text-[#76728a]">
            Active catalog items: {medicines.length} · Discounts applied in range:{' '}
            {formatINR(stats.discountTotal, currency)}
          </div>
        </div>
      </div>
    </div>
  );
}
