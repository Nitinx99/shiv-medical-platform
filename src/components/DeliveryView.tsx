import React, { useState } from 'react';
import { Truck, Plus, MapPin } from 'lucide-react';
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
import { formatINR, friendlyErrorMessage } from '../lib/firebase';
import { createDeliveryOrder, updateDeliveryOrder } from '../lib/pharmacyDb';
import type {
  Customer,
  DeliveryOrder,
  DeliveryStatus,
  StoreSettings,
  UserProfile,
} from '../types';

const DELIVERY_STATUS_OPTIONS: DeliveryStatus[] = [
  'requested',
  'under_review',
  'approved',
  'packed',
  'assigned',
  'out_for_delivery',
  'delivered',
  'on_hold',
  'failed',
  'cancelled',
];

export function DeliveryView({
  user,
  settings,
  customers,
  staffUsers,
  deliveries,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  customers: Customer[];
  staffUsers: UserProfile[];
  deliveries: DeliveryOrder[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const currency = settings.currency || '₹';
  const canManageAll = ['admin', 'pharmacist', 'sales'].includes(user.role);
  const isRider = user.role === 'delivery';
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<DeliveryOrder | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customerId: '',
    customerName: user.role === 'customer' ? user.name : '',
    customerPhone: '',
    addressSnapshot: '',
    instructions: '',
    itemsSummary: '',
    medicineCount: 1,
    requiresPrescription: false,
    deliveryFee: 30,
    orderAmount: 0,
    paymentMethod: 'cod' as DeliveryOrder['paymentMethod'],
  });

  const [updateForm, setUpdateForm] = useState({
    status: 'assigned' as DeliveryStatus,
    paymentStatus: 'pending' as DeliveryOrder['paymentStatus'],
    assignedStaffId: '',
    proofOfDelivery: '',
    failedReason: '',
  });

  const deliveryStaffOptions = staffUsers.filter(
    (s) => s.role === 'delivery' || s.role === 'sales' || s.role === 'admin'
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cust = customers.find((c) => c.id === form.customerId);
      await createDeliveryOrder(user, {
        customerId: cust?.id,
        customerName: cust?.name || form.customerName || user.name,
        customerPhone: cust?.phone || form.customerPhone,
        addressSnapshot: form.addressSnapshot || cust?.address || '',
        instructions: form.instructions,
        itemsSummary: form.itemsSummary,
        medicineCount: Number(form.medicineCount) || 1,
        requiresPrescription: form.requiresPrescription,
        prescriptionApproved: !form.requiresPrescription,
        deliveryFee: Number(form.deliveryFee) || 0,
        orderAmount: Number(form.orderAmount) || 0,
        paymentMethod: form.paymentMethod,
        paymentStatus: form.paymentMethod === 'prepaid' ? 'paid' : 'pending',
      });
      await onReload();
      setModalOpen(false);
      setForm({
        customerId: '',
        customerName: user.role === 'customer' ? user.name : '',
        customerPhone: '',
        addressSnapshot: '',
        instructions: '',
        itemsSummary: '',
        medicineCount: 1,
        requiresPrescription: false,
        deliveryFee: 30,
        orderAmount: 0,
        paymentMethod: 'cod',
      });
      onNotify('success', 'Home delivery order created.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openManage = (order: DeliveryOrder) => {
    setEditingOrder(order);
    setUpdateForm({
      status: order.status,
      paymentStatus: order.paymentStatus,
      assignedStaffId: order.assignedStaffId || '',
      proofOfDelivery: order.proofOfDelivery || '',
      failedReason: order.failedReason || '',
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setSaving(true);
    try {
      const assignee = staffUsers.find((s) => s.uid === updateForm.assignedStaffId);
      await updateDeliveryOrder(user, editingOrder.id, {
        status: updateForm.status,
        paymentStatus: updateForm.paymentStatus,
        ...(canManageAll && assignee
          ? { assignedStaffId: assignee.uid, assignedStaffName: assignee.name }
          : {}),
        proofOfDelivery: updateForm.proofOfDelivery,
        failedReason: updateForm.failedReason,
      });
      await onReload();
      setEditingOrder(null);
      onNotify('success', `Delivery ${editingOrder.orderNo} updated.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Home Delivery Management"
        subtitle={
          isRider
            ? 'Showing only deliveries assigned to you'
            : 'Track prescription review gating, packing, rider assignment, and proof of delivery'
        }
        actions={
          !isRider && (
            <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
              <Plus className="w-4 h-4" /> New Delivery Order
            </button>
          )
        }
      />

      {deliveries.length === 0 ? (
        <EmptyState
          icon={<Truck className="w-5 h-5" />}
          title="No delivery orders found"
          description={
            isRider
              ? 'No deliveries are currently assigned to your account.'
              : 'Create a home delivery request to track packing, dispatch, and proof of delivery.'
          }
          action={
            !isRider && (
              <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
                <Plus className="w-4 h-4" /> New Delivery Order
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {deliveries.map((order) => {
            const tone =
              order.status === 'delivered'
                ? 'success'
                : order.status === 'failed' || order.status === 'cancelled'
                  ? 'danger'
                  : order.status === 'out_for_delivery' || order.status === 'assigned'
                    ? 'accent'
                    : 'warning';
            return (
              <div
                key={order.id}
                className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-xs text-[#76728a]">{order.orderNo}</div>
                      <h3 className="font-semibold text-base text-[#171422] dark:text-[#f2f0f8]">
                        {order.customerName}
                      </h3>
                      <div className="font-mono text-xs text-[#565269] dark:text-[#b7b3c9]">
                        {order.customerPhone}
                      </div>
                    </div>
                    <StatusText label={order.status.replace(/_/g, ' ').toUpperCase()} tone={tone} />
                  </div>

                  <p className="text-sm text-[#171422] dark:text-[#f2f0f8]">{order.itemsSummary}</p>

                  <div className="flex items-start gap-2 text-xs text-[#565269] dark:text-[#b7b3c9]">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#5425a8] dark:text-[#b799ec]" />
                    <span>{order.addressSnapshot}</span>
                  </div>

                  {order.instructions && (
                    <p className="text-xs text-[#76728a] dark:text-[#8b86a3]">
                      Note: {order.instructions}
                    </p>
                  )}

                  {order.requiresPrescription && (
                    <StatusText
                      label={
                        order.prescriptionApproved
                          ? 'Rx verified by pharmacist'
                          : 'Requires pharmacist Rx review before dispatch'
                      }
                      tone={order.prescriptionApproved ? 'success' : 'warning'}
                    />
                  )}
                </div>

                <div className="pt-3 border-t border-[#efecf6] dark:border-[#2d2942] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-mono tabular-nums">
                    <span>
                      {formatINR(order.orderAmount + order.deliveryFee, currency)} (incl.{' '}
                      {formatINR(order.deliveryFee, currency)} fee)
                    </span>
                    <span className="text-[#76728a] ml-2">
                      · {order.paymentMethod.toUpperCase()} ({order.paymentStatus})
                    </span>
                  </div>
                  {(canManageAll || isRider) && (
                    <button
                      type="button"
                      onClick={() => openManage(order)}
                      className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                    >
                      {order.assignedStaffName ? `Manage · ${order.assignedStaffName.split(' ')[0]}` : 'Update / Assign'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Delivery Modal */}
      <Modal
        open={modalOpen}
        title="New Home Delivery Order"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {customers.length > 0 && (
            <div>
              <label className={labelClass}>Link Existing Customer (optional)</label>
              <select
                className={inputClass}
                value={form.customerId}
                onChange={(e) => {
                  const id = e.target.value;
                  const c = customers.find((x) => x.id === id);
                  setForm({
                    ...form,
                    customerId: id,
                    customerName: c?.name || form.customerName,
                    customerPhone: c?.phone || form.customerPhone,
                    addressSnapshot: c?.address || form.addressSnapshot,
                  });
                }}
              >
                <option value="">Manual entry</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Customer Name *</label>
              <input
                required
                className={inputClass}
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Phone *</label>
              <input
                required
                className={inputClass}
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Delivery Address *</label>
            <input
              required
              className={inputClass}
              value={form.addressSnapshot}
              onChange={(e) => setForm({ ...form, addressSnapshot: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Items Summary *</label>
            <textarea
              required
              rows={2}
              className={inputClass}
              value={form.itemsSummary}
              onChange={(e) => setForm({ ...form, itemsSummary: e.target.value })}
              placeholder="e.g., Dolo 650 (2 strips), Electral ORS (4 sachets)"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Order Amount ({currency})</label>
              <input
                type="number"
                min={0}
                step="0.01"
                className={inputClass}
                value={form.orderAmount}
                onChange={(e) => setForm({ ...form, orderAmount: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelClass}>Delivery Fee ({currency})</label>
              <input
                type="number"
                min={0}
                step="1"
                className={inputClass}
                value={form.deliveryFee}
                onChange={(e) => setForm({ ...form, deliveryFee: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelClass}>Payment Mode</label>
              <select
                className={inputClass}
                value={form.paymentMethod}
                onChange={(e) =>
                  setForm({
                    ...form,
                    paymentMethod: e.target.value as DeliveryOrder['paymentMethod'],
                  })
                }
              >
                <option value="cod">Cash on Delivery</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="prepaid">Prepaid</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Delivery Instructions</label>
            <input
              className={inputClass}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              placeholder="Landmark, preferred slot..."
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.requiresPrescription}
              onChange={(e) => setForm({ ...form, requiresPrescription: e.target.checked })}
              className="rounded accent-[#5425a8]"
            />
            Contains prescription-required (Schedule H/H1) items
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Creating...' : 'Create Delivery Order'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Delivery Modal */}
      <Modal
        open={Boolean(editingOrder)}
        title={`Update Delivery · ${editingOrder?.orderNo || ''}`}
        subtitle={editingOrder?.customerName}
        onClose={() => setEditingOrder(null)}
        size="md"
      >
        {editingOrder && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className={labelClass}>Order Status</label>
              <select
                className={inputClass}
                value={updateForm.status}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, status: e.target.value as DeliveryStatus })
                }
              >
                {(isRider
                  ? (['out_for_delivery', 'delivered', 'failed', 'on_hold'] as DeliveryStatus[])
                  : DELIVERY_STATUS_OPTIONS
                ).map((st) => (
                  <option key={st} value={st}>
                    {st.replace(/_/g, ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Payment Status</label>
              <select
                className={inputClass}
                value={updateForm.paymentStatus}
                onChange={(e) =>
                  setUpdateForm({
                    ...updateForm,
                    paymentStatus: e.target.value as DeliveryOrder['paymentStatus'],
                  })
                }
              >
                <option value="pending">Pending</option>
                <option value="collected">Collected</option>
                <option value="paid">Paid</option>
              </select>
            </div>
            {canManageAll && deliveryStaffOptions.length > 0 && (
              <div>
                <label className={labelClass}>Assign Delivery Staff</label>
                <select
                  className={inputClass}
                  value={updateForm.assignedStaffId}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, assignedStaffId: e.target.value })
                  }
                >
                  <option value="">Unassigned</option>
                  {deliveryStaffOptions.map((s) => (
                    <option key={s.uid} value={s.uid}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={labelClass}>Proof of Delivery Note</label>
              <input
                className={inputClass}
                value={updateForm.proofOfDelivery}
                onChange={(e) =>
                  setUpdateForm({ ...updateForm, proofOfDelivery: e.target.value })
                }
                placeholder="Received by name / OTP / signature ref"
              />
            </div>
            {updateForm.status === 'failed' && (
              <div>
                <label className={labelClass}>Failed Delivery Reason</label>
                <input
                  required
                  className={inputClass}
                  value={updateForm.failedReason}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, failedReason: e.target.value })
                  }
                  placeholder="Customer unavailable, wrong address..."
                />
              </div>
            )}
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setEditingOrder(null)} className={btnSecondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btnPrimary}>
                {saving ? 'Updating...' : 'Save Update'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
