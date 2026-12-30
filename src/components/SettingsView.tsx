import React, { useState } from 'react';
import { Database, Save, ShieldCheck, History } from 'lucide-react';
import { PageHeader, StatusText, btnPrimary, btnSecondary, inputClass, labelClass } from './ui';
import { friendlyErrorMessage } from '../lib/firebase';
import { saveStoreSettings, updateUserRole } from '../lib/pharmacyDb';
import {
  ROLE_LABELS,
  type AuditLog,
  type StoreSettings,
  type UserProfile,
  type UserRole,
} from '../types';

export function SettingsView({
  user,
  settings,
  allUsers,
  auditLogs,
  onReload,
  onSeedDemo,
  seeding,
  onNotify,
}: {
  user: UserProfile;
  settings: StoreSettings;
  allUsers: UserProfile[];
  auditLogs: AuditLog[];
  onReload: () => Promise<void>;
  onSeedDemo: () => void;
  seeding: boolean;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}) {
  const [tab, setTab] = useState<'store' | 'users' | 'audit'>('store');
  const [form, setForm] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveStoreSettings(user, form);
      await onReload();
      onNotify('success', 'Pharmacy settings saved.');
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (target: UserProfile, role: UserRole, active: boolean) => {
    try {
      await updateUserRole(user, target.uid, role, active);
      await onReload();
      onNotify('success', `Updated ${target.name} to ${ROLE_LABELS[role]}.`);
    } catch (err) {
      onNotify('error', friendlyErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Administration"
        subtitle="Store details, GST configuration, staff RBAC permissions, and immutable audit logs"
        actions={
          <button
            type="button"
            onClick={onSeedDemo}
            disabled={seeding}
            className={btnSecondary}
          >
            <Database className="w-4 h-4" />
            {seeding ? 'Loading...' : 'Load Sample Data'}
          </button>
        }
      />

      <div className="inline-flex items-center gap-1 p-1 bg-[#efecf6] dark:bg-[#221f33] rounded-lg">
        <button
          type="button"
          onClick={() => setTab('store')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md cursor-pointer ${
            tab === 'store'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          Store & GST
        </button>
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer ${
            tab === 'users'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" /> Staff & Roles ({allUsers.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('audit')}
          className={`px-3.5 py-2 text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer ${
            tab === 'audit'
              ? 'bg-white dark:bg-[#191726] text-[#171422] dark:text-[#f2f0f8] shadow-sm'
              : 'text-[#565269] dark:text-[#b7b3c9]'
          }`}
        >
          <History className="w-3.5 h-3.5" /> Audit Logs ({auditLogs.length})
        </button>
      </div>

      {tab === 'store' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl p-6 space-y-5 max-w-3xl"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Pharmacy Name *</label>
              <input
                required
                className={inputClass}
                value={form.pharmacyName}
                onChange={(e) => setForm({ ...form, pharmacyName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Tagline</label>
              <input
                className={inputClass}
                value={form.tagline || ''}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Drug License Number</label>
              <input
                className={inputClass}
                value={form.licenseNo || ''}
                onChange={(e) => setForm({ ...form, licenseNo: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>GSTIN</label>
              <input
                className={inputClass}
                value={form.gstin || ''}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input
                className={inputClass}
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                className={inputClass}
                value={form.email || ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Store Address (printed on GST invoices)</label>
            <input
              className={inputClass}
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="grid sm:grid-cols-4 gap-4 pt-3 border-t border-[#dcdbe6] dark:border-[#2d2942]">
            <div>
              <label className={labelClass}>Invoice Prefix</label>
              <input
                required
                maxLength={10}
                className={inputClass}
                value={form.invoicePrefix}
                onChange={(e) =>
                  setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })
                }
              />
            </div>
            <div>
              <label className={labelClass}>Default GST %</label>
              <input
                type="number"
                min={0}
                max={28}
                className={inputClass}
                value={form.defaultGstPercent}
                onChange={(e) =>
                  setForm({ ...form, defaultGstPercent: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className={labelClass}>Low-Stock Threshold</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className={labelClass}>Expiry Alert Days</label>
              <input
                type="number"
                min={7}
                max={365}
                className={inputClass}
                value={form.expiryAlertDays}
                onChange={(e) =>
                  setForm({ ...form, expiryAlertDays: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className={btnPrimary}>
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      )}

      {tab === 'users' && (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-xs text-[#565269] dark:text-[#b7b3c9]">
                  <th className="py-3 px-4 font-medium">User</th>
                  <th className="py-3 px-4 font-medium">Email</th>
                  <th className="py-3 px-4 font-medium">Assigned Role</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                {allUsers.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3 px-4 font-medium">{u.name}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#565269] dark:text-[#b7b3c9]">
                      {u.email}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleRoleChange(u, e.target.value as UserRole, u.active)
                        }
                        disabled={u.uid === user.uid}
                        className="px-2.5 py-1.5 text-xs rounded-md border border-[#c4c6d0] dark:border-[#35304d] bg-white dark:bg-[#141220] disabled:opacity-60"
                      >
                        {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                          <option key={role} value={role}>
                            {ROLE_LABELS[role]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={u.uid === user.uid}
                        onClick={() => handleRoleChange(u, u.role, !u.active)}
                        className="cursor-pointer disabled:opacity-50"
                      >
                        <StatusText
                          label={u.active ? 'Active' : 'Disabled'}
                          tone={u.active ? 'success' : 'danger'}
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white dark:bg-[#191726] border border-[#dcdbe6] dark:border-[#2d2942] rounded-xl overflow-hidden">
          {auditLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#76728a]">No audit logs yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#dcdbe6] dark:border-[#2d2942] bg-[#f5f3fa]/70 dark:bg-[#221f33]/50 text-[#565269] dark:text-[#b7b3c9]">
                    <th className="py-3 px-4 font-medium">Timestamp</th>
                    <th className="py-3 px-4 font-medium">Action</th>
                    <th className="py-3 px-4 font-medium">Summary</th>
                    <th className="py-3 px-4 font-medium">User & Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#efecf6] dark:divide-[#2d2942]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 px-4 font-mono text-[#76728a] whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-2.5 px-4 font-semibold">{log.action}</td>
                      <td className="py-2.5 px-4 text-[#565269] dark:text-[#b7b3c9]">
                        {log.summary}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {log.userName || 'Staff'} · <span className="text-[#76728a]">{log.userRole}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
