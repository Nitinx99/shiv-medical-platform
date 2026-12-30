import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pill,
  Layers,
  History,
  Edit3,
  Ban,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import {
  EmptyState,
  Modal,
  PageHeader,
  StatusText,
  btnPrimary,
  btnSecondary,
  inputClass,
  labelClass,
} from './ui';
import { daysUntil, formatINR, friendlyErrorMessage, todayISO } from '../lib/firebase';
import { addOrAdjustBatch, deleteMedicine, saveMedicine } from '../lib/pharmacyDb';
import type {
  Medicine,
  MedicineBatch,
  ScheduleType,
  StockMovement,
  StockMovementType,
  StoreSettings,
  Supplier,
  UserProfile,
} from '../types';

export function InventoryView({
  user,
  settings,
  medicines,
  batches,
  suppliers,
  movements,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  medicines: Medicine[];
  batches: MedicineBatch[];
  suppliers: Supplier[];
  movements: StockMovement[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const canEdit = ['admin', 'pharmacist', 'inventory'].includes(user.role);
  const canSeeBatches = user.role !== 'customer';
  const currency = settings.currency || '₹';

  const [tab, setTab] = useState<'catalog' | 'batches' | 'movements'>('catalog');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedMedId, setSelectedMedId] = useState<string | null>(null);

  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [saving, setSaving] = useState(false);

  const [medForm, setMedForm] = useState({
    genericName: '',
    brandName: '',
    strength: '',
    dosageForm: 'Tablet',
    packSize: '10 Tabs / Strip',
    category: 'General',
    barcode: '',
    sku: '',
    hsnCode: '30049099',
    gstPercent: 12,
    scheduleType: 'OTC' as ScheduleType,
    manufacturer: '',
    reorderLevel: 20,
    requiresPrescription: false,
    rackLocation: '',
    active: true,
  });

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchTargetMed, setBatchTargetMed] = useState<Medicine | null>(null);
  const [batchForm, setBatchForm] = useState({
    batchId: '',
    batchNo: '',
    expiryDate: todayISO(),
    supplierId: '',
    purchaseRate: 0,
    mrp: 0,
    saleRate: 0,
    quantityDelta: 10,
    movementType: 'stock_in' as StockMovementType,
    reason: 'New stock received',
  });

  const categories = useMemo(() => {
    const set = new Set(medicines.map((m) => m.category).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [medicines]);

  const filteredMeds = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.brandName.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.strength.toLowerCase().includes(q) ||
        (m.barcode || '').toLowerCase().includes(q) ||
        (m.sku || '').toLowerCase().includes(q)
      );
    });
  }, [medicines, search, categoryFilter]);

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((b) => {
      if (selectedMedId && b.medicineId !== selectedMedId) return false;
      if (!q) return true;
      return (
        b.batchNo.toLowerCase().includes(q) ||
        (b.medicineName || '').toLowerCase().includes(q) ||
        (b.supplierName || '').toLowerCase().includes(q)
      );
    });
  }, [batches, search, selectedMedId]);

  const openNewMed = () => {
    setEditingMed(null);
    setMedForm({
      genericName: '',
      brandName: '',
      strength: '',
      dosageForm: 'Tablet',
      packSize: '10 Tabs / Strip',
      category: 'Fever & Pain',
      barcode: '',
      sku: '',
      hsnCode: '30049099',
      gstPercent: settings.defaultGstPercent || 12,
      scheduleType: 'OTC',
      manufacturer: '',
      reorderLevel: settings.lowStockThreshold || 20,
      requiresPrescription: false,
      rackLocation: '',
      active: true,
    });
    setMedModalOpen(true);
  };

  const openEditMed = (m: Medicine) => {
    setEditingMed(m);
    setMedForm({
      genericName: m.genericName,
      brandName: m.brandName,
      strength: m.strength,
      dosageForm: m.dosageForm,
      packSize: m.packSize || '',
      category: m.category,
      barcode: m.barcode || '',
      sku: m.sku || '',
      hsnCode: m.hsnCode || '30049099',
      gstPercent: m.gstPercent,
      scheduleType: m.scheduleType,
      manufacturer: m.manufacturer || '',
      reorderLevel: m.reorderLevel,
      requiresPrescription: m.requiresPrescription,
      rackLocation: m.rackLocation || '',
      active: m.active,
    });
    setMedModalOpen(true);
  };

  const handleSaveMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medForm.brandName.trim() || !medForm.genericName.trim()) {
      onNotify('error', 'Brand name and generic name are required.');
      return;
    }
    setSaving(true);
    try {
      await saveMedicine(user, {
        ...(editingMed ? { id: editingMed.id } : {}),
        ...medForm,
      });
      await onReload();
      setMedModalOpen(false);
      onNotify('success', editingMed ? 'Medicine updated.' : 'Medicine added to catalog.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openNewBatch = (m: Medicine) => {
    setBatchTargetMed(m);
    setBatchForm({
      batchId: '',
      batchNo: '',
      expiryDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
      supplierId: suppliers[0]?.id || '',
      purchaseRate: 0,
      mrp: 0,
      saleRate: 0,
      quantityDelta: 25,
      movementType: 'stock_in',
      reason: 'Opening / manual stock in',
    });
    setBatchModalOpen(true);
  };

  const openAdjustBatch = (b: MedicineBatch) => {
    const med = medicines.find((m) => m.id === b.medicineId);
    if (!med) return;
    setBatchTargetMed(med);
    setBatchForm({
      batchId: b.id,
      batchNo: b.batchNo,
      expiryDate: b.expiryDate,
      supplierId: b.supplierId || '',
      purchaseRate: b.purchaseRate,
      mrp: b.mrp,
      saleRate: b.saleRate,
      quantityDelta: 0,
      movementType: 'adjustment',
      reason: 'Stock reconciliation',
    });
    setBatchModalOpen(true);
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchTargetMed) return;
    if (!batchForm.batchNo.trim()) {
      onNotify('error', 'Batch number is required.');
      return;
    }
    setSaving(true);
    try {
      const sup = suppliers.find((s) => s.id === batchForm.supplierId);
      const delta =
        batchForm.movementType === 'damage' || batchForm.movementType === 'stock_out'
          ? -Math.abs(Number(batchForm.quantityDelta))
          : Number(batchForm.quantityDelta);
      await addOrAdjustBatch(user, batchTargetMed, {
        batchId: batchForm.batchId || undefined,
        batchNo: batchForm.batchNo,
        expiryDate: batchForm.expiryDate,
        supplierId: sup?.id,
        supplierName: sup?.name,
        purchaseRate: Number(batchForm.purchaseRate),
        mrp: Number(batchForm.mrp),
        saleRate: Number(batchForm.saleRate) || Number(batchForm.mrp),
        quantityDelta: delta,
        movementType: batchForm.movementType,
        reason: batchForm.reason || 'Manual update',
      });
      await onReload();
      setBatchModalOpen(false);
      onNotify('success', 'Batch stock updated and logged in audit trail.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleBlock = async (b: MedicineBatch) => {
    const med = medicines.find((m) => m.id === b.medicineId);
    if (!med) return;
    const isBlocked = b.status === 'blocked';
    try {
      await addOrAdjustBatch(user, med, {
        batchId: b.id,
        batchNo: b.batchNo,
        expiryDate: b.expiryDate,
        purchaseRate: b.purchaseRate,
        mrp: b.mrp,
        saleRate: b.saleRate,
        quantityDelta: 0,
        movementType: isBlocked ? 'unblock' : 'block',
        reason: isBlocked ? 'Batch released after review' : 'Blocked from dispensing',
        blockAction: isBlocked ? 'unblock' : 'block',
      });
      await onReload();
      onNotify('success', isBlocked ? `Batch ${b.batchNo} unblocked.` : `Batch ${b.batchNo} blocked from sales.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  const handleDeleteMed = async (m: Medicine) => {
    if (user.role !== 'admin') return;
    try {
      await deleteMedicine(user, m.id, m.brandName);
      await onReload();
      onNotify('success', `${m.brandName} deleted.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Inventory"
        subtitle="Master catalog, batch-level FEFO expiry tracking, and complete stock movement history"
        actions={
          canEdit && (
            <button type="button" onClick={openNewMed} className={btnPrimary}>
              <Plus className="w-4 h-4" />
              Add Medicine
            </button>
          )
        }
      />

      {/* Segmented Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => {
              setTab('catalog');
              setSelectedMedId(null);
            }}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              tab === 'catalog'
                ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
                : 'text-[#565269] dark:text-[#b7b3c9]'
            }`}
          >
            <Pill className="w-3.5 h-3.5" /> Catalog ({medicines.length})
          </button>
          {canSeeBatches && (
            <>
              <button
                type="button"
                onClick={() => setTab('batches')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  tab === 'batches'
                    ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
                    : 'text-[#565269] dark:text-[#b7b3c9]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> Batches ({batches.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('movements')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  tab === 'movements'
                    ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
                    : 'text-[#565269] dark:text-[#b7b3c9]'
                }`}
              >
                <History className="w-3.5 h-3.5" /> Movements ({movements.length})
              </button>
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {tab === 'catalog' && (
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="px-3.5 py-2 text-sm rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
          <div className="relative">
            <Search className="w-4 h-4 text-[#76728a] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand, generic, SKU, batch..."
              className="pl-9 pr-4 py-2 text-sm w-full sm:w-72 rounded-lg border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] focus:outline-none focus:ring-2 focus:ring-[#5425a8]/35"
            />
          </div>
        </div>
      </div>

      {/* Catalog Table */}
      {tab === 'catalog' &&
        (filteredMeds.length === 0 ? (
          <EmptyState
            icon={<Pill className="w-5 h-5" />}
            title="No medicines found"
            description="Add your first medicine to the catalog or adjust your search filters."
            action={
              canEdit && (
                <button type="button" onClick={openNewMed} className={btnPrimary}>
                  <Plus className="w-4 h-4" /> Add Medicine
                </button>
              )
            }
          />
        ) : (
          <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-3 px-4 font-medium">Medicine</th>
                    <th className="py-3 px-4 font-medium">Category & Schedule</th>
                    <th className="py-3 px-4 font-medium">SKU / Rack</th>
                    <th className="py-3 px-4 font-medium text-right">GST</th>
                    <th className="py-3 px-4 font-medium text-right">Stock</th>
                    {canSeeBatches && <th className="py-3 px-4 font-medium text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                  {filteredMeds.map((m) => {
                    const isLow = m.totalStock <= m.reorderLevel;
                    return (
                      <tr key={m.id} className="hover:bg-[#f5f3fa]/60 dark:hover:bg-[#221f33]/40">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#171422] dark:text-[#f2f0f8]">
                            {m.brandName} <span className="font-normal text-[#565269] dark:text-[#b7b3c9]">{m.strength}</span>
                          </div>
                          <div className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-0.5">
                            {m.genericName} · {m.dosageForm}
                            {m.packSize ? ` · ${m.packSize}` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs text-[#171422] dark:text-[#f2f0f8]">{m.category}</div>
                          <div className="text-xs text-[#76728a] dark:text-[#8b86a3] mt-0.5">
                            Schedule {m.scheduleType}
                            {m.requiresPrescription ? ' · Rx required' : ' · OTC'}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#565269] dark:text-[#b7b3c9]">
                          <div>{m.sku || m.barcode || '—'}</div>
                          {m.rackLocation && <div className="mt-0.5">Rack {m.rackLocation}</div>}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-right tabular-nums">
                          {m.gstPercent}%
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="font-mono font-semibold tabular-nums">
                            {m.totalStock}
                          </div>
                          <StatusText
                            label={m.totalStock === 0 ? 'Out' : isLow ? `Low (≤${m.reorderLevel})` : 'Healthy'}
                            tone={m.totalStock === 0 ? 'danger' : isLow ? 'warning' : 'success'}
                          />
                        </td>
                        {canSeeBatches && (
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedMedId(m.id);
                                  setTab('batches');
                                }}
                                className="px-2.5 py-1.5 rounded-md text-xs font-medium text-[#5425a8] dark:text-[#b799ec] hover:bg-[#ede6fb] dark:hover:bg-[#2b2640] cursor-pointer"
                              >
                                Batches
                              </button>
                              {canEdit && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openNewBatch(m)}
                                    className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] dark:hover:bg-[#2e2944] cursor-pointer"
                                  >
                                    + Stock
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditMed(m)}
                                    aria-label={`Edit ${m.brandName}`}
                                    className="p-1.5 rounded-md text-[#565269] hover:bg-[#efecf6] dark:hover:bg-[#221f33] cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  {user.role === 'admin' && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMed(m)}
                                      aria-label={`Delete ${m.brandName}`}
                                      className="p-1.5 rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {/* Batches Table (FEFO sorted) */}
      {tab === 'batches' && canSeeBatches && (
        <div className="space-y-3">
          {selectedMedId && (
            <div className="flex items-center justify-between text-xs text-[#565269] dark:text-[#b7b3c9]">
              <span>
                Filtered to medicine:{' '}
                <strong className="text-[#171422] dark:text-[#f2f0f8]">
                  {medicines.find((m) => m.id === selectedMedId)?.brandName}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedMedId(null)}
                className="text-[#5425a8] dark:text-[#b799ec] hover:underline cursor-pointer"
              >
                Show all batches
              </button>
            </div>
          )}

          {filteredBatches.length === 0 ? (
            <EmptyState
              icon={<Layers className="w-5 h-5" />}
              title="No batches recorded"
              description="Receive a purchase order or add stock directly from the medicine catalog."
            />
          ) : (
            <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                      <th className="py-3 px-4 font-medium">Medicine</th>
                      <th className="py-3 px-4 font-medium">Batch No</th>
                      <th className="py-3 px-4 font-medium">Expiry (FEFO)</th>
                      <th className="py-3 px-4 font-medium text-right">Purchase / MRP</th>
                      <th className="py-3 px-4 font-medium text-right">Qty</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      {canEdit && <th className="py-3 px-4 font-medium text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                    {filteredBatches.map((b) => {
                      const d = daysUntil(b.expiryDate);
                      const isExp = d <= 0 || b.status === 'expired';
                      return (
                        <tr key={b.id} className="hover:bg-[#f5f3fa]/60 dark:hover:bg-[#221f33]/40">
                          <td className="py-3 px-4">
                            <div className="font-medium">{b.medicineName || b.medicineId}</div>
                            <div className="text-xs text-[#76728a] dark:text-[#8b86a3]">
                              {b.supplierName || 'Manual entry'}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs">{b.batchNo}</td>
                          <td className="py-3 px-4 font-mono text-xs tabular-nums">
                            <div>{b.expiryDate}</div>
                            <div className={isExp ? 'text-red-600' : d <= settings.expiryAlertDays ? 'text-amber-600' : 'text-[#76728a]'}>
                              {isExp ? 'Expired' : `${d} days left`}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-right tabular-nums">
                            <div>Cost {formatINR(b.purchaseRate, currency)}</div>
                            <div className="text-[#76728a]">Sale {formatINR(b.saleRate, currency)}</div>
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">
                            {b.quantity}
                          </td>
                          <td className="py-3 px-4">
                            <StatusText
                              label={b.status.toUpperCase()}
                              tone={
                                b.status === 'expired' || b.status === 'blocked'
                                  ? 'danger'
                                  : b.status === 'low'
                                    ? 'warning'
                                    : b.status === 'depleted'
                                      ? 'neutral'
                                      : 'success'
                              }
                            />
                          </td>
                          {canEdit && (
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openAdjustBatch(b)}
                                  className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                                >
                                  Adjust
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleBlock(b)}
                                  title={b.status === 'blocked' ? 'Unblock batch' : 'Block batch'}
                                  className={`p-1.5 rounded-md cursor-pointer ${
                                    b.status === 'blocked'
                                      ? 'text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                                      : 'text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40'
                                  }`}
                                >
                                  {b.status === 'blocked' ? (
                                    <CheckCircle2 className="w-4 h-4" />
                                  ) : (
                                    <Ban className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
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
        </div>
      )}

      {/* Stock Movement Ledger */}
      {tab === 'movements' && canSeeBatches && (
        movements.length === 0 ? (
          <EmptyState
            icon={<History className="w-5 h-5" />}
            title="No stock movements yet"
            description="Every purchase receipt, sale, return, adjustment, or batch block is logged here automatically."
          />
        ) : (
          <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-3 px-4 font-medium">Timestamp</th>
                    <th className="py-3 px-4 font-medium">Medicine / Batch</th>
                    <th className="py-3 px-4 font-medium">Type</th>
                    <th className="py-3 px-4 font-medium text-right">Delta</th>
                    <th className="py-3 px-4 font-medium text-right">Prev → New</th>
                    <th className="py-3 px-4 font-medium">Reason & User</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942] text-xs">
                  {movements.map((mv) => (
                    <tr key={mv.id}>
                      <td className="py-3 px-4 font-mono text-[#76728a] whitespace-nowrap">
                        {new Date(mv.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#171422] dark:text-[#f2f0f8]">
                          {mv.medicineName}
                        </div>
                        <div className="font-mono text-[#76728a]">{mv.batchNo}</div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusText
                          label={mv.movementType.replace(/_/g, ' ').toUpperCase()}
                          tone={mv.quantityDelta < 0 ? 'warning' : mv.quantityDelta > 0 ? 'success' : 'neutral'}
                        />
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-right tabular-nums">
                        {mv.quantityDelta > 0 ? `+${mv.quantityDelta}` : mv.quantityDelta}
                      </td>
                      <td className="py-3 px-4 font-mono text-right tabular-nums text-[#565269] dark:text-[#b7b3c9]">
                        {mv.previousQty} → {mv.newQty}
                      </td>
                      <td className="py-3 px-4">
                        <div>{mv.reason || '—'}</div>
                        <div className="text-[#76728a] mt-0.5">{mv.userName || 'Staff'}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* Add/Edit Medicine Modal */}
      <Modal
        open={medModalOpen}
        title={editingMed ? `Edit ${editingMed.brandName}` : 'Add New Medicine'}
        subtitle="Master catalog record used across billing, batches, and alerts"
        onClose={() => setMedModalOpen(false)}
      >
        <form onSubmit={handleSaveMedicine} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Brand Name *</label>
              <input
                required
                className={inputClass}
                value={medForm.brandName}
                onChange={(e) => setMedForm({ ...medForm, brandName: e.target.value })}
                placeholder="e.g., Dolo 650"
              />
            </div>
            <div>
              <label className={labelClass}>Generic Composition *</label>
              <input
                required
                className={inputClass}
                value={medForm.genericName}
                onChange={(e) => setMedForm({ ...medForm, genericName: e.target.value })}
                placeholder="e.g., Paracetamol"
              />
            </div>
            <div>
              <label className={labelClass}>Strength *</label>
              <input
                required
                className={inputClass}
                value={medForm.strength}
                onChange={(e) => setMedForm({ ...medForm, strength: e.target.value })}
                placeholder="e.g., 650 mg"
              />
            </div>
            <div>
              <label className={labelClass}>Dosage Form</label>
              <select
                className={inputClass}
                value={medForm.dosageForm}
                onChange={(e) => setMedForm({ ...medForm, dosageForm: e.target.value })}
              >
                <option>Tablet</option>
                <option>Capsule</option>
                <option>Syrup</option>
                <option>Injection</option>
                <option>Ointment</option>
                <option>Sachet</option>
                <option>Drops</option>
                <option>Inhaler</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input
                className={inputClass}
                value={medForm.category}
                onChange={(e) => setMedForm({ ...medForm, category: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Manufacturer</label>
              <input
                className={inputClass}
                value={medForm.manufacturer}
                onChange={(e) => setMedForm({ ...medForm, manufacturer: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Pack Size</label>
              <input
                className={inputClass}
                value={medForm.packSize}
                onChange={(e) => setMedForm({ ...medForm, packSize: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Rack Location</label>
              <input
                className={inputClass}
                value={medForm.rackLocation}
                onChange={(e) => setMedForm({ ...medForm, rackLocation: e.target.value })}
                placeholder="e.g., A-2"
              />
            </div>
            <div>
              <label className={labelClass}>Barcode</label>
              <input
                className={inputClass}
                value={medForm.barcode}
                onChange={(e) => setMedForm({ ...medForm, barcode: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>SKU</label>
              <input
                className={inputClass}
                value={medForm.sku}
                onChange={(e) => setMedForm({ ...medForm, sku: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>HSN Code</label>
              <input
                className={inputClass}
                value={medForm.hsnCode}
                onChange={(e) => setMedForm({ ...medForm, hsnCode: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>GST %</label>
              <select
                className={inputClass}
                value={medForm.gstPercent}
                onChange={(e) => setMedForm({ ...medForm, gstPercent: Number(e.target.value) })}
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Schedule</label>
              <select
                className={inputClass}
                value={medForm.scheduleType}
                onChange={(e) => {
                  const s = e.target.value as ScheduleType;
                  setMedForm({
                    ...medForm,
                    scheduleType: s,
                    requiresPrescription: s !== 'OTC',
                  });
                }}
              >
                <option value="OTC">OTC (Over-the-Counter)</option>
                <option value="H">Schedule H (Rx)</option>
                <option value="H1">Schedule H1 (Restricted Rx)</option>
                <option value="X">Schedule X (Narcotic/Psychotropic)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Reorder Level (Low-stock alert)</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={medForm.reorderLevel}
                onChange={(e) => setMedForm({ ...medForm, reorderLevel: Number(e.target.value) })}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={medForm.requiresPrescription}
              onChange={(e) => setMedForm({ ...medForm, requiresPrescription: e.target.checked })}
              className="rounded accent-[#5425a8]"
            />
            Requires valid prescription for dispensing
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <button type="button" onClick={() => setMedModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : editingMed ? 'Save Changes' : 'Create Medicine'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add/Adjust Batch Modal */}
      <Modal
        open={batchModalOpen}
        title={
          batchForm.batchId
            ? `Adjust Batch · ${batchForm.batchNo}`
            : `Add Batch · ${batchTargetMed?.brandName || ''}`
        }
        subtitle="Every stock change creates an immutable entry in the stock movement ledger"
        onClose={() => setBatchModalOpen(false)}
      >
        <form onSubmit={handleSaveBatch} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Batch Number *</label>
              <input
                required
                readOnly={Boolean(batchForm.batchId)}
                className={inputClass}
                value={batchForm.batchNo}
                onChange={(e) => setBatchForm({ ...batchForm, batchNo: e.target.value })}
                placeholder="e.g., BT2612A"
              />
            </div>
            <div>
              <label className={labelClass}>Expiry Date *</label>
              <input
                type="date"
                required
                readOnly={Boolean(batchForm.batchId)}
                className={inputClass}
                value={batchForm.expiryDate}
                onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })}
              />
            </div>
            {!batchForm.batchId && (
              <>
                <div>
                  <label className={labelClass}>Supplier</label>
                  <select
                    className={inputClass}
                    value={batchForm.supplierId}
                    onChange={(e) => setBatchForm({ ...batchForm, supplierId: e.target.value })}
                  >
                    <option value="">Manual entry</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Purchase Rate ({currency})</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className={inputClass}
                    value={batchForm.purchaseRate}
                    onChange={(e) => setBatchForm({ ...batchForm, purchaseRate: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className={labelClass}>MRP ({currency})</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className={inputClass}
                    value={batchForm.mrp}
                    onChange={(e) =>
                      setBatchForm({
                        ...batchForm,
                        mrp: Number(e.target.value),
                        saleRate: batchForm.saleRate || Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Sale Rate ({currency})</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className={inputClass}
                    value={batchForm.saleRate}
                    onChange={(e) => setBatchForm({ ...batchForm, saleRate: Number(e.target.value) })}
                  />
                </div>
              </>
            )}
            <div>
              <label className={labelClass}>Movement Type</label>
              <select
                className={inputClass}
                value={batchForm.movementType}
                onChange={(e) =>
                  setBatchForm({ ...batchForm, movementType: e.target.value as StockMovementType })
                }
              >
                <option value="stock_in">Stock In (+)</option>
                <option value="adjustment">Adjustment (+/-)</option>
                <option value="damage">Damage / Write-off (-)</option>
                <option value="stock_out">Stock Out (-)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Quantity</label>
              <input
                type="number"
                required
                className={inputClass}
                value={batchForm.quantityDelta}
                onChange={(e) =>
                  setBatchForm({ ...batchForm, quantityDelta: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Reason / Reference *</label>
            <input
              required
              className={inputClass}
              value={batchForm.reason}
              onChange={(e) => setBatchForm({ ...batchForm, reason: e.target.value })}
              placeholder="Explain stock change for audit log"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <button type="button" onClick={() => setBatchModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Updating...' : 'Record Movement'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
