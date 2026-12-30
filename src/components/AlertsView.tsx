import { useMemo, useState } from 'react';
import { AlertTriangle, Ban, CheckCircle2, PackagePlus } from 'lucide-react';
import { EmptyState, PageHeader, StatusText, btnSecondary } from './ui';
import { daysUntil, friendlyErrorMessage } from '../lib/firebase';
import { addOrAdjustBatch } from '../lib/pharmacyDb';
import type { Medicine, MedicineBatch, PageRoute, StoreSettings, UserProfile } from '../types';

type AlertFilter = 'all' | 'expired' | 'near_expiry' | 'low_stock' | 'out_of_stock' | 'blocked';

export function AlertsView({
  user,
  settings,
  medicines,
  batches,
  onReload,
  onNavigate,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  onReload: () => Promise<void>;
  onNavigate: (page: PageRoute) => void;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [filter, setFilter] = useState<AlertFilter>('all');
  const canEdit = ['admin', 'pharmacist', 'inventory'].includes(user.role);

  const data = useMemo(() => {
    const expired = batches.filter(
      (b) => b.quantity > 0 && b.status !== 'blocked' && (b.status === 'expired' || daysUntil(b.expiryDate) <= 0)
    );
    const nearExpiry = batches.filter((b) => {
      const d = daysUntil(b.expiryDate);
      return b.quantity > 0 && b.status !== 'blocked' && d > 0 && d <= settings.expiryAlertDays;
    });
    const blocked = batches.filter((b) => b.status === 'blocked');
    const lowStock = medicines.filter((m) => m.totalStock > 0 && m.totalStock <= m.reorderLevel);
    const outOfStock = medicines.filter((m) => m.totalStock === 0);

    return { expired, nearExpiry, blocked, lowStock, outOfStock };
  }, [batches, medicines, settings.expiryAlertDays]);

  const handleToggleBlock = async (b: MedicineBatch) => {
    const med = medicines.find((m) => m.id === b.medicineId);
    if (!med) return;
    const unblock = b.status === 'blocked';
    try {
      await addOrAdjustBatch(user, med, {
        batchId: b.id,
        batchNo: b.batchNo,
        expiryDate: b.expiryDate,
        purchaseRate: b.purchaseRate,
        mrp: b.mrp,
        saleRate: b.saleRate,
        quantityDelta: 0,
        movementType: unblock ? 'unblock' : 'block',
        reason: unblock ? 'Released from quarantine' : 'Quarantined from Alerts view',
        blockAction: unblock ? 'unblock' : 'block',
      });
      await onReload();
      onNotify('success', unblock ? `Batch ${b.batchNo} unblocked.` : `Batch ${b.batchNo} blocked from dispensing.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  const tabs: { id: AlertFilter; label: string; count: number }[] = [
    {
      id: 'all',
      label: 'All Alerts',
      count:
        data.expired.length +
        data.nearExpiry.length +
        data.lowStock.length +
        data.outOfStock.length +
        data.blocked.length,
    },
    { id: 'expired', label: 'Expired', count: data.expired.length },
    { id: 'near_expiry', label: `≤${settings.expiryAlertDays}d Expiry`, count: data.nearExpiry.length },
    { id: 'low_stock', label: 'Low Stock', count: data.lowStock.length },
    { id: 'out_of_stock', label: 'Out of Stock', count: data.outOfStock.length },
    { id: 'blocked', label: 'Blocked', count: data.blocked.length },
  ];

  const showBatches =
    filter === 'all' || filter === 'expired' || filter === 'near_expiry' || filter === 'blocked';
  const showStock =
    filter === 'all' || filter === 'low_stock' || filter === 'out_of_stock';

  const visibleBatches =
    filter === 'expired'
      ? data.expired
      : filter === 'near_expiry'
        ? data.nearExpiry
        : filter === 'blocked'
          ? data.blocked
          : [...data.expired, ...data.nearExpiry, ...data.blocked];

  const visibleMeds =
    filter === 'low_stock'
      ? data.lowStock
      : filter === 'out_of_stock'
        ? data.outOfStock
        : [...data.outOfStock, ...data.lowStock];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expiry & Low-Stock Alerts"
        subtitle={`Threshold window: ${settings.expiryAlertDays} days before expiry · Configurable in Settings`}
        actions={
          ['admin', 'inventory'].includes(user.role) && (
            <button type="button" onClick={() => onNavigate('purchases')} className={btnSecondary}>
              <PackagePlus className="w-4 h-4" />
              Create Restock PO
            </button>
          )
        }
      />

      {/* Segmented Filter Control */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filter === t.id
                ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
                : 'text-[#565269] dark:text-[#b7b3c9]'
            }`}
          >
            {t.label} <span className="font-mono tabular-nums opacity-75">({t.count})</span>
          </button>
        ))}
      </div>

      {visibleBatches.length === 0 && visibleMeds.length === 0 ? (
        <EmptyState
          icon={<AlertTriangle className="w-5 h-5" />}
          title="No alerts in this view"
          description="All matching medicines and batches are within healthy expiry and stock limits."
        />
      ) : (
        <div className="space-y-6">
          {showBatches && visibleBatches.length > 0 && (
            <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#dcdbe6] dark:border-[#2d2942]">
                <h2 className="text-sm font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Batch Expiry & Quarantine Alerts
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] text-xs text-[#565269] dark:text-[#b7b3c9]">
                      <th className="py-2.5 px-4 font-medium">Medicine</th>
                      <th className="py-2.5 px-4 font-medium">Batch</th>
                      <th className="py-2.5 px-4 font-medium">Expiry Date</th>
                      <th className="py-2.5 px-4 font-medium text-right">Qty</th>
                      <th className="py-2.5 px-4 font-medium">Alert State</th>
                      {canEdit && <th className="py-2.5 px-4 font-medium text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                    {visibleBatches.map((b) => {
                      const d = daysUntil(b.expiryDate);
                      const isBlocked = b.status === 'blocked';
                      const isExp = d <= 0;
                      return (
                        <tr key={b.id}>
                          <td className="py-3 px-4 font-medium">{b.medicineName || b.medicineId}</td>
                          <td className="py-3 px-4 font-mono text-xs">{b.batchNo}</td>
                          <td className="py-3 px-4 font-mono text-xs tabular-nums">
                            {b.expiryDate}
                          </td>
                          <td className="py-3 px-4 font-mono text-right tabular-nums">{b.quantity}</td>
                          <td className="py-3 px-4">
                            <StatusText
                              label={
                                isBlocked
                                  ? 'Blocked / Quarantined'
                                  : isExp
                                    ? 'Expired — Do Not Dispense'
                                    : `Expiring in ${d} days`
                              }
                              tone={isBlocked || isExp ? 'danger' : 'warning'}
                            />
                          </td>
                          {canEdit && (
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggleBlock(b)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                              >
                                {isBlocked ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Unblock
                                  </>
                                ) : (
                                  <>
                                    <Ban className="w-3.5 h-3.5 text-red-600" /> Block Batch
                                  </>
                                )}
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {showStock && visibleMeds.length > 0 && (
            <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#dcdbe6] dark:border-[#2d2942]">
                <h2 className="text-sm font-semibold text-[#171422] dark:text-[#f2f0f8]">
                  Low & Out-of-Stock Medicines
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] text-xs text-[#565269] dark:text-[#b7b3c9]">
                      <th className="py-2.5 px-4 font-medium">Medicine</th>
                      <th className="py-2.5 px-4 font-medium">Category</th>
                      <th className="py-2.5 px-4 font-medium text-right">Current Stock</th>
                      <th className="py-2.5 px-4 font-medium text-right">Reorder Level</th>
                      <th className="py-2.5 px-4 font-medium text-right">Suggested Order</th>
                      <th className="py-2.5 px-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                    {visibleMeds.map((m) => (
                      <tr key={m.id}>
                        <td className="py-3 px-4 font-medium">
                          {m.brandName} <span className="font-normal text-[#565269] dark:text-[#b7b3c9]">{m.strength}</span>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#565269] dark:text-[#b7b3c9]">{m.category}</td>
                        <td className="py-3 px-4 font-mono text-right font-semibold tabular-nums">
                          {m.totalStock}
                        </td>
                        <td className="py-3 px-4 font-mono text-right tabular-nums text-[#76728a]">
                          {m.reorderLevel}
                        </td>
                        <td className="py-3 px-4 font-mono text-right tabular-nums text-[#5425a8] dark:text-[#b799ec] font-semibold">
                          +{Math.max(m.reorderLevel * 2 - m.totalStock, 10)}
                        </td>
                        <td className="py-3 px-4">
                          <StatusText
                            label={m.totalStock === 0 ? 'Out of Stock' : 'Low Stock'}
                            tone={m.totalStock === 0 ? 'danger' : 'warning'}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
