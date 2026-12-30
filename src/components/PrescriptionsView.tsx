import React, { useState } from 'react';
import { FileText, Plus, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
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
import { friendlyErrorMessage } from '../lib/firebase';
import { createPrescription, reviewPrescription } from '../lib/pharmacyDb';
import type { Customer, Prescription, UserProfile } from '../types';

export function PrescriptionsView({
  user,
  customers,
  prescriptions,
  onReload,
  onNotify,
}: {
  user: UserProfile;
  customers: Customer[];
  prescriptions: Prescription[];
  onReload: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const canReview = ['admin', 'pharmacist'].includes(user.role);
  const [modalOpen, setModalOpen] = useState(false);
  const [reviewing, setReviewing] = useState<Prescription | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customerId: '',
    customerName: user.role === 'customer' ? user.name : '',
    doctorName: '',
    medicineNames: '',
    fileRef: '',
    notes: '',
  });

  const handleSubmitRx = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cust = customers.find((c) => c.id === form.customerId);
      await createPrescription(user, {
        customerId: cust?.id,
        customerName: cust?.name || form.customerName || user.name,
        doctorName: form.doctorName,
        medicineNames: form.medicineNames,
        fileRef: form.fileRef,
        notes: form.notes,
      });
      await onReload();
      setModalOpen(false);
      setForm({
        customerId: '',
        customerName: user.role === 'customer' ? user.name : '',
        doctorName: '',
        medicineNames: '',
        fileRef: '',
        notes: '',
      });
      onNotify('success', 'Prescription queued for qualified pharmacist review.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDecision = async (status: Prescription['status']) => {
    if (!reviewing) return;
    setSaving(true);
    try {
      await reviewPrescription(user, reviewing.id, status, reviewNotes);
      await onReload();
      setReviewing(null);
      setReviewNotes('');
      onNotify('success', `Prescription marked as ${status}.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescription Review"
        subtitle="All Schedule H/H1 prescription approvals are performed exclusively by a registered pharmacist — never by AI"
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> Log Prescription
          </button>
        }
      />

      {prescriptions.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="No prescriptions in queue"
          description="Submitted prescriptions will appear here for qualified pharmacist verification."
          action={
            <button type="button" onClick={() => setModalOpen(true)} className={btnPrimary}>
              <Plus className="w-4 h-4" /> Log Prescription
            </button>
          }
        />
      ) : (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-3 px-4 font-medium">Patient</th>
                  <th className="py-3 px-4 font-medium">Prescribed Medicines</th>
                  <th className="py-3 px-4 font-medium">Doctor & File Ref</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {prescriptions.map((rx) => (
                  <tr key={rx.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{rx.customerName}</div>
                      <div className="text-xs font-mono text-[#76728a]">
                        {new Date(rx.createdAt).toLocaleDateString('en-IN')}
                      </div>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="text-sm">{rx.medicineNames}</div>
                      {rx.notes && <div className="text-xs text-[#76728a] mt-0.5">{rx.notes}</div>}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div>{rx.doctorName || '—'}</div>
                      <div className="font-mono text-[#76728a] mt-0.5">{rx.fileRef || 'Physical copy'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusText
                        label={rx.status.replace(/_/g, ' ').toUpperCase()}
                        tone={
                          rx.status === 'approved'
                            ? 'success'
                            : rx.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                        }
                      />
                      {rx.reviewerName && (
                        <div className="text-[11px] text-[#76728a] mt-0.5">
                          By {rx.reviewerName}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {canReview ? (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewing(rx);
                            setReviewNotes(rx.reviewNotes || '');
                          }}
                          className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#efecf6] dark:bg-[#221f33] hover:bg-[#e1dcef] cursor-pointer"
                        >
                          {rx.status === 'pending' ? 'Review' : 'Update Note'}
                        </button>
                      ) : (
                        <span className="text-xs text-[#76728a]">Pharmacist only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Submit Prescription Modal */}
      <Modal
        open={modalOpen}
        title="Log Prescription for Review"
        subtitle="A registered pharmacist will verify this before restricted dispensing"
        onClose={() => setModalOpen(false)}
        size="md"
      >
        <form onSubmit={handleSubmitRx} className="space-y-4">
          {customers.length > 0 && (
            <div>
              <label className={labelClass}>Existing Customer (optional)</label>
              <select
                className={inputClass}
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              >
                <option value="">Select or type name below</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
          )}
          {!form.customerId && (
            <div>
              <label className={labelClass}>Patient Name *</label>
              <input
                required
                className={inputClass}
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
            </div>
          )}
          <div>
            <label className={labelClass}>Prescribing Doctor</label>
            <input
              className={inputClass}
              placeholder="Dr. Name (Reg No / Qualification)"
              value={form.doctorName}
              onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Requested Medicines *</label>
            <textarea
              required
              rows={3}
              className={inputClass}
              value={form.medicineNames}
              onChange={(e) => setForm({ ...form, medicineNames: e.target.value })}
              placeholder="Medicine names, strengths, and quantities"
            />
          </div>
          <div>
            <label className={labelClass}>Document Reference Key</label>
            <input
              className={inputClass}
              placeholder="e.g., RX-2026-1084.pdf or physical folder ref"
              value={form.fileRef}
              onChange={(e) => setForm({ ...form, fileRef: e.target.value })}
            />
          </div>
          <div>
            <label className={labelClass}>Notes</label>
            <input
              className={inputClass}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Submitting...' : 'Submit for Review'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Pharmacist Decision Modal */}
      <Modal
        open={Boolean(reviewing)}
        title={`Pharmacist Review · ${reviewing?.customerName || ''}`}
        subtitle={reviewing?.medicineNames}
        onClose={() => setReviewing(null)}
        size="md"
      >
        {reviewing && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-[#f5f3fa] dark:bg-[#221f33] text-xs space-y-1">
              <div>
                <strong>Doctor:</strong> {reviewing.doctorName || 'Not specified'}
              </div>
              <div>
                <strong>Reference:</strong> {reviewing.fileRef || 'Physical copy'}
              </div>
              {reviewing.notes && (
                <div>
                  <strong>Notes:</strong> {reviewing.notes}
                </div>
              )}
            </div>
            <div>
              <label className={labelClass}>Dispensing / Review Notes</label>
              <textarea
                rows={3}
                className={inputClass}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Record verification remarks, counseling notes, or rejection reason..."
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDecision('approved')}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDecision('needs_info')}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                <AlertCircle className="w-4 h-4" /> Needs Info
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDecision('rejected')}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
