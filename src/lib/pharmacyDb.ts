import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  deleteDoc,
} from 'firebase/firestore';
import {
  computeBatchStatus,
  db,
  handleFirestoreError,
  makeId,
  OperationType,
  todayISO,
} from './firebase';
import type {
  AuditLog,
  Customer,
  DeliveryOrder,
  Medicine,
  MedicineBatch,
  Prescription,
  Purchase,
  Sale,
  SaleLineItem,
  StockMovement,
  StockMovementType,
  StoreSettings,
  Supplier,
  UserProfile,
  UserRole,
} from '../types';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  pharmacyName: 'Shiv Pharmacy',
  tagline: 'Trusted Neighborhood Care & Prescription Fulfillment',
  licenseNo: 'GJ-AHM-20B/21B-204891',
  gstin: '24ABCPS1234F1Z5',
  address: 'Shop 4, Silver Oak Arcade, SG Highway, Ahmedabad, Gujarat 380015',
  phone: '+91 98250 11223',
  email: 'care@shivpharmacy.in',
  invoicePrefix: 'SHIV',
  defaultGstPercent: 12,
  lowStockThreshold: 20,
  expiryAlertDays: 60,
  currency: '₹',
  demoSeeded: false,
  updatedAt: new Date().toISOString(),
};

export async function logAudit(
  user: UserProfile,
  action: string,
  entityType: string,
  summary: string,
  entityId?: string
): Promise<void> {
  if (user.role === 'customer') return;
  const id = makeId('aud');
  const payload: AuditLog = {
    id,
    action: action.slice(0, 120),
    entityType: entityType.slice(0, 60),
    ...(entityId ? { entityId: entityId.slice(0, 128) } : {}),
    summary: summary.slice(0, 360),
    userId: user.uid,
    userName: user.name.slice(0, 120),
    userRole: user.role,
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'audit_logs', id), payload);
  } catch {
    // Audit logging should not break a completed operational view if restricted
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (snap.exists()) {
      return snap.data() as StoreSettings;
    }
    return DEFAULT_STORE_SETTINGS;
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettings(
  user: UserProfile,
  settings: Partial<StoreSettings>
): Promise<StoreSettings> {
  const merged: StoreSettings = {
    ...DEFAULT_STORE_SETTINGS,
    ...settings,
    updatedAt: new Date().toISOString(),
    updatedBy: user.uid,
  };
  try {
    await setDoc(doc(db, 'settings', 'store'), merged);
    await logAudit(user, 'Updated Store Settings', 'settings', 'Updated store GST, invoice prefix, or alert thresholds', 'store');
    return merged;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'settings/store');
  }
}

export async function fetchAllMedicines(): Promise<Medicine[]> {
  try {
    const q = query(collection(db, 'medicines'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Medicine).sort((a, b) => a.brandName.localeCompare(b.brandName));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'medicines');
  }
}

export async function fetchAllBatches(): Promise<MedicineBatch[]> {
  try {
    const q = query(collection(db, 'medicine_batches'), limit(300));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as MedicineBatch)
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'medicine_batches');
  }
}

export async function fetchSuppliers(): Promise<Supplier[]> {
  try {
    const q = query(collection(db, 'suppliers'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Supplier).sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'suppliers');
  }
}

export async function fetchPurchases(): Promise<Purchase[]> {
  try {
    const q = query(collection(db, 'purchases'), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Purchase);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'purchases');
  }
}

export async function fetchCustomers(user: UserProfile): Promise<Customer[]> {
  try {
    const isStaff = ['admin', 'pharmacist', 'sales'].includes(user.role);
    const q = isStaff
      ? query(collection(db, 'customers'), limit(200))
      : query(collection(db, 'customers'), where('linkedUserId', '==', user.uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Customer).sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'customers');
  }
}

export async function fetchSales(user: UserProfile): Promise<Sale[]> {
  try {
    const isStaff = ['admin', 'pharmacist', 'sales'].includes(user.role);
    const q = isStaff
      ? query(collection(db, 'sales'), orderBy('createdAt', 'desc'), limit(150))
      : query(collection(db, 'sales'), where('customerUserId', '==', user.uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Sale)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'sales');
  }
}

export async function fetchStockMovements(): Promise<StockMovement[]> {
  try {
    const q = query(collection(db, 'stock_movements'), orderBy('createdAt', 'desc'), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as StockMovement);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'stock_movements');
  }
}

export async function fetchPrescriptions(user: UserProfile): Promise<Prescription[]> {
  try {
    const isStaff = ['admin', 'pharmacist', 'sales'].includes(user.role);
    const q = isStaff
      ? query(collection(db, 'prescriptions'), orderBy('createdAt', 'desc'), limit(100))
      : query(collection(db, 'prescriptions'), where('uploadedBy', '==', user.uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as Prescription)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'prescriptions');
  }
}

export async function fetchDeliveries(user: UserProfile): Promise<DeliveryOrder[]> {
  try {
    const isSales = ['admin', 'pharmacist', 'sales'].includes(user.role);
    let q;
    if (isSales) {
      q = query(collection(db, 'delivery_orders'), orderBy('createdAt', 'desc'), limit(100));
    } else if (user.role === 'delivery') {
      q = query(
        collection(db, 'delivery_orders'),
        where('assignedStaffId', '==', user.uid),
        limit(100)
      );
    } else {
      q = query(
        collection(db, 'delivery_orders'),
        where('createdBy', '==', user.uid),
        limit(50)
      );
    }
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as DeliveryOrder)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'delivery_orders');
  }
}

export async function fetchUsers(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile).sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  try {
    const q = query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AuditLog);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'audit_logs');
  }
}

export async function updateUserRole(
  admin: UserProfile,
  targetUid: string,
  role: UserRole,
  active: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role,
      active,
      updatedAt: new Date().toISOString(),
    });
    await logAudit(admin, 'Updated User Role', 'user', `Set role to ${role} (active: ${active})`, targetUid);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function saveMedicine(
  user: UserProfile,
  data: Omit<Medicine, 'id' | 'totalStock' | 'createdAt' | 'updatedAt'> & { id?: string; totalStock?: number }
): Promise<Medicine> {
  const now = new Date().toISOString();
  const id = data.id || makeId('med');
  const existingRef = doc(db, 'medicines', id);
  try {
    if (data.id) {
      const snap = await getDoc(existingRef);
      const prev = snap.data() as Medicine | undefined;
      const updated: Medicine = {
        id,
        genericName: data.genericName.trim(),
        brandName: data.brandName.trim(),
        strength: data.strength.trim(),
        dosageForm: data.dosageForm.trim(),
        packSize: data.packSize?.trim() || '',
        category: data.category.trim(),
        barcode: data.barcode?.trim() || '',
        sku: data.sku?.trim() || '',
        hsnCode: data.hsnCode?.trim() || '3004',
        gstPercent: Number(data.gstPercent) || 0,
        scheduleType: data.scheduleType,
        manufacturer: data.manufacturer?.trim() || '',
        reorderLevel: Math.max(0, Number(data.reorderLevel) || 0),
        requiresPrescription: Boolean(data.requiresPrescription),
        rackLocation: data.rackLocation?.trim() || '',
        totalStock: prev?.totalStock ?? 0,
        active: Boolean(data.active),
        createdAt: prev?.createdAt || now,
        updatedAt: now,
      };
      await setDoc(existingRef, updated);
      await logAudit(user, 'Updated Medicine', 'medicine', `Updated ${updated.brandName} (${updated.strength})`, id);
      return updated;
    }

    const created: Medicine = {
      id,
      genericName: data.genericName.trim(),
      brandName: data.brandName.trim(),
      strength: data.strength.trim(),
      dosageForm: data.dosageForm.trim(),
      packSize: data.packSize?.trim() || '',
      category: data.category.trim(),
      barcode: data.barcode?.trim() || '',
      sku: data.sku?.trim() || '',
      hsnCode: data.hsnCode?.trim() || '3004',
      gstPercent: Number(data.gstPercent) || 0,
      scheduleType: data.scheduleType,
      manufacturer: data.manufacturer?.trim() || '',
      reorderLevel: Math.max(0, Number(data.reorderLevel) || 0),
      requiresPrescription: Boolean(data.requiresPrescription),
      rackLocation: data.rackLocation?.trim() || '',
      totalStock: 0,
      active: Boolean(data.active),
      createdAt: now,
      updatedAt: now,
    };
    await setDoc(existingRef, created);
    await logAudit(user, 'Created Medicine', 'medicine', `Added ${created.brandName} (${created.genericName})`, id);
    return created;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `medicines/${id}`);
  }
}

export async function addOrAdjustBatch(
  user: UserProfile,
  medicine: Medicine,
  input: {
    batchId?: string;
    batchNo: string;
    expiryDate: string;
    supplierId?: string;
    supplierName?: string;
    purchaseRate: number;
    mrp: number;
    saleRate: number;
    quantityDelta: number;
    movementType: StockMovementType;
    reason: string;
    blockAction?: 'block' | 'unblock';
  }
): Promise<void> {
  const now = new Date().toISOString();
  const batchId = input.batchId || makeId('bat');
  const movementId = makeId('mov');
  const batchRef = doc(db, 'medicine_batches', batchId);
  const medRef = doc(db, 'medicines', medicine.id);
  const movRef = doc(db, 'stock_movements', movementId);

  try {
    await runTransaction(db, async (tx) => {
      const medSnap = await tx.get(medRef);
      if (!medSnap.exists()) throw new Error('Medicine not found');
      const medData = medSnap.data() as Medicine;

      const batchSnap = await tx.get(batchRef);
      let prevQty = 0;
      let newQty = 0;
      let status: MedicineBatch['status'] = 'active';
      let nextTotal = medData.totalStock;

      if (batchSnap.exists()) {
        const existingBatch = batchSnap.data() as MedicineBatch;
        prevQty = existingBatch.quantity;
        if (input.blockAction === 'block') {
          newQty = prevQty;
          status = 'blocked';
        } else if (input.blockAction === 'unblock') {
          newQty = prevQty;
          status = computeBatchStatus(newQty, existingBatch.expiryDate, 'active', medData.reorderLevel);
        } else {
          newQty = prevQty + input.quantityDelta;
          if (newQty < 0) throw new Error('Insufficient batch stock for this adjustment.');
          status = computeBatchStatus(
            newQty,
            existingBatch.expiryDate,
            existingBatch.status,
            medData.reorderLevel
          );
          nextTotal = Math.max(0, medData.totalStock + input.quantityDelta);
        }

        tx.update(batchRef, {
          quantity: newQty,
          status,
          updatedAt: now,
        });
      } else {
        prevQty = 0;
        newQty = Math.max(0, input.quantityDelta);
        status = computeBatchStatus(newQty, input.expiryDate, 'active', medData.reorderLevel);
        nextTotal = medData.totalStock + newQty;

        const createdBatch: MedicineBatch = {
          id: batchId,
          medicineId: medicine.id,
          medicineName: `${medicine.brandName} ${medicine.strength}`,
          batchNo: input.batchNo.trim().toUpperCase(),
          expiryDate: input.expiryDate,
          ...(input.supplierId ? { supplierId: input.supplierId } : {}),
          ...(input.supplierName ? { supplierName: input.supplierName } : {}),
          purchaseRate: Number(input.purchaseRate) || 0,
          mrp: Number(input.mrp) || 0,
          saleRate: Number(input.saleRate) || 0,
          quantity: newQty,
          initialQuantity: newQty,
          status,
          receivedDate: todayISO(),
          createdAt: now,
          updatedAt: now,
        };
        tx.set(batchRef, createdBatch);
      }

      if (!input.blockAction) {
        tx.update(medRef, { totalStock: nextTotal, updatedAt: now });
      }

      const mov: StockMovement = {
        id: movementId,
        medicineId: medicine.id,
        medicineName: `${medicine.brandName} ${medicine.strength}`,
        batchId,
        batchNo: input.batchNo.trim().toUpperCase(),
        movementType: input.movementType,
        quantityDelta: input.blockAction ? 0 : newQty - prevQty,
        previousQty: prevQty,
        newQty,
        referenceType: 'manual',
        referenceId: batchId,
        reason: input.reason.slice(0, 240),
        userId: user.uid,
        userName: user.name,
        createdAt: now,
      };
      tx.set(movRef, mov);
    });

    await logAudit(
      user,
      input.blockAction ? `Batch ${input.blockAction}` : `Stock ${input.movementType}`,
      'batch',
      `${medicine.brandName} batch ${input.batchNo}: ${input.reason}`,
      batchId
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `medicine_batches/${batchId}`);
  }
}

export async function saveSupplier(
  user: UserProfile,
  data: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<Supplier> {
  const now = new Date().toISOString();
  const id = data.id || makeId('sup');
  const ref = doc(db, 'suppliers', id);
  try {
    const snap = data.id ? await getDoc(ref) : null;
    const prev = snap?.exists() ? (snap.data() as Supplier) : null;
    const supplier: Supplier = {
      id,
      name: data.name.trim(),
      contactPerson: data.contactPerson?.trim() || '',
      phone: data.phone.trim(),
      email: data.email?.trim() || '',
      address: data.address?.trim() || '',
      gstNumber: data.gstNumber?.trim() || '',
      paymentTerms: data.paymentTerms?.trim() || 'Net 30',
      outstandingBalance: Number(data.outstandingBalance) || 0,
      active: Boolean(data.active),
      createdAt: prev?.createdAt || now,
      updatedAt: now,
    };
    await setDoc(ref, supplier);
    await logAudit(user, data.id ? 'Updated Supplier' : 'Created Supplier', 'supplier', supplier.name, id);
    return supplier;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `suppliers/${id}`);
  }
}

export async function createOrReceivePurchase(
  user: UserProfile,
  purchase: Omit<Purchase, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'>,
  receiveNow: boolean
): Promise<Purchase> {
  const now = new Date().toISOString();
  const id = makeId('pur');
  const created: Purchase = {
    ...purchase,
    id,
    status: receiveNow ? 'received' : purchase.status,
    createdBy: user.uid,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await runTransaction(db, async (tx) => {
      // Perform all reads first in Firestore transactions
      const items = created.items || [];
      const medSnapshots = [];
      if (receiveNow) {
        for (const item of items) {
          const medSnap = await tx.get(doc(db, 'medicines', item.medicineId));
          medSnapshots.push({ item, medSnap });
        }
      }

      tx.set(doc(db, 'purchases', id), created);

      if (receiveNow) {
        for (const { item, medSnap } of medSnapshots) {
          if (!medSnap.exists()) continue;
          const med = medSnap.data() as Medicine;
          const batchId = makeId('bat');
          const movId = makeId('mov');
          const qty = Math.max(0, Number(item.quantity) || 0);
          const nextTotal = med.totalStock + qty;

          const batch: MedicineBatch = {
            id: batchId,
            medicineId: med.id,
            medicineName: `${med.brandName} ${med.strength}`,
            batchNo: item.batchNo.trim().toUpperCase(),
            expiryDate: item.expiryDate,
            supplierId: created.supplierId,
            supplierName: created.supplierName,
            purchaseRate: Number(item.purchaseRate) || 0,
            mrp: Number(item.mrp) || 0,
            saleRate: Number(item.mrp) || 0,
            quantity: qty,
            initialQuantity: qty,
            status: computeBatchStatus(qty, item.expiryDate, 'active', med.reorderLevel),
            receivedDate: created.invoiceDate,
            createdAt: now,
            updatedAt: now,
          };

          tx.set(doc(db, 'medicine_batches', batchId), batch);
          tx.update(doc(db, 'medicines', med.id), { totalStock: nextTotal, updatedAt: now });
          tx.set(doc(db, 'stock_movements', movId), {
            id: movId,
            medicineId: med.id,
            medicineName: `${med.brandName} ${med.strength}`,
            batchId,
            batchNo: batch.batchNo,
            movementType: 'purchase_receive',
            quantityDelta: qty,
            previousQty: 0,
            newQty: qty,
            referenceType: 'purchase',
            referenceId: id,
            reason: `Received against PO ${created.invoiceNo}`,
            userId: user.uid,
            userName: user.name,
            createdAt: now,
          } satisfies StockMovement);
        }
      }
    });

    await logAudit(
      user,
      receiveNow ? 'Received Purchase' : 'Created Purchase Draft',
      'purchase',
      `${created.invoiceNo} from ${created.supplierName} (₹${created.grandTotal.toFixed(2)})`,
      id
    );
    return created;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `purchases/${id}`);
  }
}

export async function markPurchaseReceived(
  user: UserProfile,
  purchase: Purchase
): Promise<void> {
  if (purchase.status === 'received' || purchase.status === 'cancelled') return;
  const now = new Date().toISOString();
  try {
    await runTransaction(db, async (tx) => {
      const items = purchase.items || [];
      const medSnapshots = [];
      for (const item of items) {
        const medSnap = await tx.get(doc(db, 'medicines', item.medicineId));
        medSnapshots.push({ item, medSnap });
      }

      tx.update(doc(db, 'purchases', purchase.id), {
        status: 'received',
        updatedAt: now,
      });

      for (const { item, medSnap } of medSnapshots) {
        if (!medSnap.exists()) continue;
        const med = medSnap.data() as Medicine;
        const batchId = makeId('bat');
        const movId = makeId('mov');
        const qty = Math.max(0, Number(item.quantity) || 0);
        tx.set(doc(db, 'medicine_batches', batchId), {
          id: batchId,
          medicineId: med.id,
          medicineName: `${med.brandName} ${med.strength}`,
          batchNo: item.batchNo.trim().toUpperCase(),
          expiryDate: item.expiryDate,
          supplierId: purchase.supplierId,
          supplierName: purchase.supplierName,
          purchaseRate: Number(item.purchaseRate) || 0,
          mrp: Number(item.mrp) || 0,
          saleRate: Number(item.mrp) || 0,
          quantity: qty,
          initialQuantity: qty,
          status: computeBatchStatus(qty, item.expiryDate, 'active', med.reorderLevel),
          receivedDate: todayISO(),
          createdAt: now,
          updatedAt: now,
        } satisfies MedicineBatch);
        tx.update(doc(db, 'medicines', med.id), {
          totalStock: med.totalStock + qty,
          updatedAt: now,
        });
        tx.set(doc(db, 'stock_movements', movId), {
          id: movId,
          medicineId: med.id,
          medicineName: `${med.brandName} ${med.strength}`,
          batchId,
          batchNo: item.batchNo.trim().toUpperCase(),
          movementType: 'purchase_receive',
          quantityDelta: qty,
          previousQty: 0,
          newQty: qty,
          referenceType: 'purchase',
          referenceId: purchase.id,
          reason: `Received PO ${purchase.invoiceNo}`,
          userId: user.uid,
          userName: user.name,
          createdAt: now,
        } satisfies StockMovement);
      }
    });
    await logAudit(user, 'Received Purchase Order', 'purchase', `Confirmed receipt of ${purchase.invoiceNo}`, purchase.id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `purchases/${purchase.id}`);
  }
}

export async function saveCustomer(
  user: UserProfile,
  data: Omit<Customer, 'id' | 'customerCode' | 'totalOrders' | 'totalSpent' | 'createdAt' | 'updatedAt'> & {
    id?: string;
    customerCode?: string;
  }
): Promise<Customer> {
  const now = new Date().toISOString();
  const id = data.id || makeId('cus');
  const ref = doc(db, 'customers', id);
  try {
    const snap = data.id ? await getDoc(ref) : null;
    const prev = snap?.exists() ? (snap.data() as Customer) : null;
    const customer: Customer = {
      id,
      customerCode: prev?.customerCode || data.customerCode || `CUST-${Date.now().toString().slice(-5)}`,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email?.trim() || '',
      address: data.address?.trim() || '',
      city: data.city?.trim() || '',
      pincode: data.pincode?.trim() || '',
      allergies: data.allergies?.trim() || '',
      notes: data.notes?.trim() || '',
      dataConsent: Boolean(data.dataConsent),
      aiChatConsent: Boolean(data.aiChatConsent),
      whatsappOptIn: Boolean(data.whatsappOptIn),
      ...(data.linkedUserId ? { linkedUserId: data.linkedUserId } : {}),
      totalOrders: prev?.totalOrders ?? 0,
      totalSpent: prev?.totalSpent ?? 0,
      createdAt: prev?.createdAt || now,
      updatedAt: now,
    };
    await setDoc(ref, customer);
    await logAudit(user, data.id ? 'Updated Customer' : 'Registered Customer', 'customer', `${customer.name} (${customer.phone})`, id);
    return customer;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `customers/${id}`);
  }
}

export async function completeSaleTransaction(
  user: UserProfile,
  invoicePrefix: string,
  payload: {
    customer?: Customer | null;
    customerName: string;
    customerPhone?: string;
    items: SaleLineItem[];
    paymentMethod: Sale['paymentMethod'];
    paymentReference?: string;
    notes?: string;
  }
): Promise<Sale> {
  const now = new Date().toISOString();
  const saleDate = todayISO();
  const compactDate = saleDate.replace(/-/g, '');
  const seq = String(Math.floor(1000 + Math.random() * 9000));
  const invoiceNo = `${invoicePrefix || 'SHIV'}-${compactDate}-${seq}`;
  const saleId = makeId('sal');

  const subtotal = payload.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  const discountTotal = payload.items.reduce(
    (acc, item) => acc + item.quantity * item.unitPrice * (item.discountPercent / 100),
    0
  );
  const taxTotal = payload.items.reduce((acc, item) => acc + item.taxAmount, 0);
  const rawTotal = subtotal - discountTotal + taxTotal;
  const grandTotal = Math.round(rawTotal);
  const roundOff = Number((grandTotal - rawTotal).toFixed(2));

  const saleRecord: Sale = {
    id: saleId,
    invoiceNo,
    saleDate,
    ...(payload.customer?.id ? { customerId: payload.customer.id } : {}),
    customerName: payload.customer?.name || payload.customerName.trim() || 'Walk-in Customer',
    customerPhone: payload.customer?.phone || payload.customerPhone?.trim() || '',
    ...(payload.customer?.linkedUserId ? { customerUserId: payload.customer.linkedUserId } : {}),
    status: 'completed',
    items: payload.items,
    subtotal: Number(subtotal.toFixed(2)),
    discountTotal: Number(discountTotal.toFixed(2)),
    taxTotal: Number(taxTotal.toFixed(2)),
    roundOff,
    grandTotal,
    paymentMethod: payload.paymentMethod,
    paymentStatus: 'paid',
    paymentReference: payload.paymentReference?.trim() || '',
    cashierId: user.uid,
    cashierName: user.name,
    notes: payload.notes?.trim() || '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await runTransaction(db, async (tx) => {
      // Read all unique batches and medicines upfront
      const batchSnaps = new Map<string, MedicineBatch>();
      const medSnaps = new Map<string, Medicine>();

      for (const item of payload.items) {
        if (!batchSnaps.has(item.batchId)) {
          const bSnap = await tx.get(doc(db, 'medicine_batches', item.batchId));
          if (!bSnap.exists()) throw new Error(`Batch ${item.batchNo} no longer exists.`);
          batchSnaps.set(item.batchId, bSnap.data() as MedicineBatch);
        }
        if (!medSnaps.has(item.medicineId)) {
          const mSnap = await tx.get(doc(db, 'medicines', item.medicineId));
          if (!mSnap.exists()) throw new Error(`Medicine ${item.medicineName} not found.`);
          medSnaps.set(item.medicineId, mSnap.data() as Medicine);
        }
      }

      const custRef = payload.customer?.id ? doc(db, 'customers', payload.customer.id) : null;
      const custSnap = custRef ? await tx.get(custRef) : null;

      // Validate stock and expiry atomically
      const runningBatchQty = new Map<string, number>();
      const runningMedQty = new Map<string, number>();
      batchSnaps.forEach((b, k) => runningBatchQty.set(k, b.quantity));
      medSnaps.forEach((m, k) => runningMedQty.set(k, m.totalStock));

      for (const item of payload.items) {
        const batch = batchSnaps.get(item.batchId)!;
        if (batch.status === 'blocked' || batch.status === 'expired') {
          throw new Error(`Batch ${batch.batchNo} of ${item.medicineName} is ${batch.status} and cannot be sold.`);
        }
        const currBatchQty = runningBatchQty.get(item.batchId)!;
        if (item.quantity > currBatchQty) {
          throw new Error(
            `Insufficient stock for ${item.medicineName} (Batch ${batch.batchNo}). Available: ${currBatchQty}`
          );
        }
        runningBatchQty.set(item.batchId, currBatchQty - item.quantity);
        runningMedQty.set(item.medicineId, Math.max(0, runningMedQty.get(item.medicineId)! - item.quantity));
      }

      // Commit updates
      runningBatchQty.forEach((newQty, batchId) => {
        const b = batchSnaps.get(batchId)!;
        const m = medSnaps.get(b.medicineId)!;
        const nextStatus = computeBatchStatus(newQty, b.expiryDate, b.status, m.reorderLevel);
        tx.update(doc(db, 'medicine_batches', batchId), {
          quantity: newQty,
          status: nextStatus,
          updatedAt: now,
        });
      });

      runningMedQty.forEach((newTotal, medId) => {
        tx.update(doc(db, 'medicines', medId), {
          totalStock: newTotal,
          updatedAt: now,
        });
      });

      tx.set(doc(db, 'sales', saleId), saleRecord);

      // Stock movement audit records
      for (const item of payload.items) {
        const b = batchSnaps.get(item.batchId)!;
        const movId = makeId('mov');
        tx.set(doc(db, 'stock_movements', movId), {
          id: movId,
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          batchId: item.batchId,
          batchNo: item.batchNo,
          movementType: 'sale',
          quantityDelta: -item.quantity,
          previousQty: b.quantity,
          newQty: Math.max(0, b.quantity - item.quantity),
          referenceType: 'sale',
          referenceId: saleId,
          reason: `Invoice ${invoiceNo}`,
          userId: user.uid,
          userName: user.name,
          createdAt: now,
        } satisfies StockMovement);
      }

      if (custRef && custSnap?.exists()) {
        const custData = custSnap.data() as Customer;
        tx.update(custRef, {
          totalOrders: (custData.totalOrders || 0) + 1,
          totalSpent: Number(((custData.totalSpent || 0) + grandTotal).toFixed(2)),
          updatedAt: now,
        });
      }
    });

    await logAudit(user, 'Completed Sale', 'sale', `Invoice ${invoiceNo} (${saleRecord.customerName}) — ₹${grandTotal}`, saleId);
    return saleRecord;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `sales/${saleId}`);
  }
}

export async function processSaleReturn(user: UserProfile, sale: Sale): Promise<void> {
  if (sale.status === 'returned') return;
  const now = new Date().toISOString();
  try {
    await runTransaction(db, async (tx) => {
      const items = sale.items || [];
      const bSnaps = new Map<string, MedicineBatch>();
      const mSnaps = new Map<string, Medicine>();

      for (const item of items) {
        if (!bSnaps.has(item.batchId)) {
          const bs = await tx.get(doc(db, 'medicine_batches', item.batchId));
          if (bs.exists()) bSnaps.set(item.batchId, bs.data() as MedicineBatch);
        }
        if (!mSnaps.has(item.medicineId)) {
          const ms = await tx.get(doc(db, 'medicines', item.medicineId));
          if (ms.exists()) mSnaps.set(item.medicineId, ms.data() as Medicine);
        }
      }

      tx.update(doc(db, 'sales', sale.id), {
        status: 'returned',
        paymentStatus: 'refunded',
        updatedAt: now,
      });

      for (const item of items) {
        const b = bSnaps.get(item.batchId);
        const m = mSnaps.get(item.medicineId);
        if (b && m) {
          const newQty = b.quantity + item.quantity;
          tx.update(doc(db, 'medicine_batches', item.batchId), {
            quantity: newQty,
            status: computeBatchStatus(newQty, b.expiryDate, b.status === 'depleted' ? 'active' : b.status, m.reorderLevel),
            updatedAt: now,
          });
          tx.update(doc(db, 'medicines', item.medicineId), {
            totalStock: m.totalStock + item.quantity,
            updatedAt: now,
          });
          const movId = makeId('mov');
          tx.set(doc(db, 'stock_movements', movId), {
            id: movId,
            medicineId: item.medicineId,
            medicineName: item.medicineName,
            batchId: item.batchId,
            batchNo: item.batchNo,
            movementType: 'sale_return',
            quantityDelta: item.quantity,
            previousQty: b.quantity,
            newQty,
            referenceType: 'sale_return',
            referenceId: sale.id,
            reason: `Return reversal of ${sale.invoiceNo}`,
            userId: user.uid,
            userName: user.name,
            createdAt: now,
          } satisfies StockMovement);
        }
      }
    });
    await logAudit(user, 'Processed Sale Return', 'sale', `Reversed invoice ${sale.invoiceNo} and restored batch stock`, sale.id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `sales/${sale.id}`);
  }
}

export async function createPrescription(
  user: UserProfile,
  data: {
    customerId?: string;
    customerName: string;
    doctorName?: string;
    medicineNames: string;
    fileRef?: string;
    notes?: string;
  }
): Promise<Prescription> {
  const now = new Date().toISOString();
  const id = makeId('rx');
  const record: Prescription = {
    id,
    ...(data.customerId ? { customerId: data.customerId } : {}),
    customerName: data.customerName.trim(),
    doctorName: data.doctorName?.trim() || '',
    medicineNames: data.medicineNames.trim(),
    fileRef: data.fileRef?.trim() || '',
    notes: data.notes?.trim() || '',
    status: 'pending',
    uploadedBy: user.uid,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, 'prescriptions', id), record);
    await logAudit(user, 'Submitted Prescription', 'prescription', `${record.customerName} — ${record.medicineNames}`, id);
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `prescriptions/${id}`);
  }
}

export async function reviewPrescription(
  user: UserProfile,
  id: string,
  status: Prescription['status'],
  reviewNotes: string
): Promise<void> {
  const now = new Date().toISOString();
  try {
    await updateDoc(doc(db, 'prescriptions', id), {
      status,
      reviewerId: user.uid,
      reviewerName: user.name,
      reviewNotes: reviewNotes.trim(),
      reviewedAt: now,
      updatedAt: now,
    });
    await logAudit(user, 'Reviewed Prescription', 'prescription', `Marked prescription as ${status}`, id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `prescriptions/${id}`);
  }
}

export async function createDeliveryOrder(
  user: UserProfile,
  data: Omit<DeliveryOrder, 'id' | 'orderNo' | 'status' | 'createdBy' | 'createdAt' | 'updatedAt'>
): Promise<DeliveryOrder> {
  const now = new Date().toISOString();
  const id = makeId('del');
  const orderNo = `DEL-${Date.now().toString().slice(-6)}`;
  const order: DeliveryOrder = {
    ...data,
    id,
    orderNo,
    status: data.requiresPrescription ? 'under_review' : 'requested',
    createdBy: user.uid,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await setDoc(doc(db, 'delivery_orders', id), order);
    await logAudit(user, 'Created Delivery Order', 'delivery', `${orderNo} for ${order.customerName}`, id);
    return order;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `delivery_orders/${id}`);
  }
}

export async function updateDeliveryOrder(
  user: UserProfile,
  id: string,
  updates: Partial<Pick<DeliveryOrder, 'status' | 'paymentStatus' | 'assignedStaffId' | 'assignedStaffName' | 'proofOfDelivery' | 'failedReason' | 'prescriptionApproved'>>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'delivery_orders', id), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    await logAudit(user, 'Updated Delivery', 'delivery', `Updated delivery status to ${updates.status || 'modified'}`, id);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `delivery_orders/${id}`);
  }
}

export async function deleteMedicine(user: UserProfile, id: string, name: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'medicines', id));
    await logAudit(user, 'Deleted Medicine', 'medicine', `Removed ${name}`, id);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `medicines/${id}`);
  }
}

// Explicit one-click demo data seeder for Shiv Pharmacy (Admin only)
export async function seedDemoPharmacyData(user: UserProfile): Promise<void> {
  const now = new Date().toISOString();
  const today = todayISO();
  const offsetDate = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  try {
    const batch = writeBatch(db);

    const sup1: Supplier = {
      id: 'sup_medlife_01',
      name: 'MedLife Pharma Distributors',
      contactPerson: 'Rajesh Patel',
      phone: '+91 98251 33401',
      email: 'orders@medlifepharma.in',
      address: 'GIDC Phase II, Naroda, Ahmedabad',
      gstNumber: '24AAACM8210K1Z2',
      paymentTerms: 'Net 30',
      outstandingBalance: 14200,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    const sup2: Supplier = {
      id: 'sup_gujcare_02',
      name: 'Gujarat Healthcare Wholesale',
      contactPerson: 'Meena Shah',
      phone: '+91 99099 77812',
      email: 'dispatch@gujcare.in',
      address: 'Ashram Road, Ahmedabad',
      gstNumber: '24AABCG5421M1Z8',
      paymentTerms: 'Net 15',
      outstandingBalance: 5800,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'suppliers', sup1.id), sup1);
    batch.set(doc(db, 'suppliers', sup2.id), sup2);

    const meds: Medicine[] = [
      {
        id: 'med_dolo_650',
        genericName: 'Paracetamol',
        brandName: 'Dolo 650',
        strength: '650 mg',
        dosageForm: 'Tablet',
        packSize: '15 Tabs / Strip',
        category: 'Fever & Pain',
        barcode: '8901234500012',
        sku: 'SHV-DOLO650',
        hsnCode: '30049099',
        gstPercent: 12,
        scheduleType: 'OTC',
        manufacturer: 'Micro Labs',
        reorderLevel: 30,
        requiresPrescription: false,
        rackLocation: 'A-1',
        totalStock: 140,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_amox_625',
        genericName: 'Amoxicillin + Clavulanic Acid',
        brandName: 'Augmentin 625 Duo',
        strength: '625 mg',
        dosageForm: 'Tablet',
        packSize: '10 Tabs / Strip',
        category: 'Antibiotics',
        barcode: '8901234500029',
        sku: 'SHV-AUG625',
        hsnCode: '30041020',
        gstPercent: 12,
        scheduleType: 'H',
        manufacturer: 'GSK Pharma',
        reorderLevel: 20,
        requiresPrescription: true,
        rackLocation: 'B-2',
        totalStock: 18,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_pan_40',
        genericName: 'Pantoprazole Sodium',
        brandName: 'Pan-D',
        strength: '40 mg',
        dosageForm: 'Capsule',
        packSize: '15 Caps / Strip',
        category: 'Gastro Care',
        barcode: '8901234500036',
        sku: 'SHV-PAND40',
        hsnCode: '30049099',
        gstPercent: 12,
        scheduleType: 'H',
        manufacturer: 'Alkem Laboratories',
        reorderLevel: 25,
        requiresPrescription: true,
        rackLocation: 'A-4',
        totalStock: 75,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_cetirizine_10',
        genericName: 'Cetirizine Hydrochloride',
        brandName: 'Cetrizet 10',
        strength: '10 mg',
        dosageForm: 'Tablet',
        packSize: '10 Tabs / Strip',
        category: 'Allergy & Cold',
        barcode: '8901234500043',
        sku: 'SHV-CET10',
        hsnCode: '30049099',
        gstPercent: 12,
        scheduleType: 'OTC',
        manufacturer: 'Sun Pharma',
        reorderLevel: 20,
        requiresPrescription: false,
        rackLocation: 'C-1',
        totalStock: 12,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_metformin_500',
        genericName: 'Metformin Hydrochloride',
        brandName: 'Glycomet GP1',
        strength: '500 mg',
        dosageForm: 'Tablet',
        packSize: '15 Tabs / Strip',
        category: 'Diabetes Care',
        barcode: '8901234500050',
        sku: 'SHV-GLY500',
        hsnCode: '30049099',
        gstPercent: 12,
        scheduleType: 'H',
        manufacturer: 'USV Pvt Ltd',
        reorderLevel: 25,
        requiresPrescription: true,
        rackLocation: 'D-3',
        totalStock: 60,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'med_ors_sachet',
        genericName: 'Oral Rehydration Salts WHO',
        brandName: 'Electral ORS',
        strength: '21.8 g',
        dosageForm: 'Sachet',
        packSize: '1 Sachet',
        category: 'Hydration & First Aid',
        barcode: '8901234500067',
        sku: 'SHV-ORS01',
        hsnCode: '30049099',
        gstPercent: 5,
        scheduleType: 'OTC',
        manufacturer: 'FDC Limited',
        reorderLevel: 40,
        requiresPrescription: false,
        rackLocation: 'C-4',
        totalStock: 95,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ];
    meds.forEach((m) => batch.set(doc(db, 'medicines', m.id), m));

    const batches: MedicineBatch[] = [
      {
        id: 'bat_dolo_01',
        medicineId: 'med_dolo_650',
        medicineName: 'Dolo 650 650 mg',
        batchNo: 'DL2608A',
        expiryDate: offsetDate(220),
        supplierId: sup1.id,
        supplierName: sup1.name,
        purchaseRate: 21,
        mrp: 34,
        saleRate: 32,
        quantity: 140,
        initialQuantity: 200,
        status: 'active',
        receivedDate: offsetDate(-40),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_aug_01',
        medicineId: 'med_amox_625',
        medicineName: 'Augmentin 625 Duo 625 mg',
        batchNo: 'AG2604X',
        expiryDate: offsetDate(24), // Near expiry alert!
        supplierId: sup1.id,
        supplierName: sup1.name,
        purchaseRate: 158,
        mrp: 223,
        saleRate: 210,
        quantity: 18, // Low stock alert!
        initialQuantity: 60,
        status: 'low',
        receivedDate: offsetDate(-90),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_pan_01',
        medicineId: 'med_pan_40',
        medicineName: 'Pan-D 40 mg',
        batchNo: 'PD2611K',
        expiryDate: offsetDate(180),
        supplierId: sup2.id,
        supplierName: sup2.name,
        purchaseRate: 138,
        mrp: 215,
        saleRate: 199,
        quantity: 75,
        initialQuantity: 100,
        status: 'active',
        receivedDate: offsetDate(-25),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_cet_exp',
        medicineId: 'med_cetirizine_10',
        medicineName: 'Cetrizet 10 10 mg',
        batchNo: 'CT2409E',
        expiryDate: offsetDate(-12), // Expired alert!
        supplierId: sup2.id,
        supplierName: sup2.name,
        purchaseRate: 11,
        mrp: 22,
        saleRate: 20,
        quantity: 12,
        initialQuantity: 50,
        status: 'expired',
        receivedDate: offsetDate(-320),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_gly_01',
        medicineId: 'med_metformin_500',
        medicineName: 'Glycomet GP1 500 mg',
        batchNo: 'GL2609B',
        expiryDate: offsetDate(42), // Expiring soon alert!
        supplierId: sup1.id,
        supplierName: sup1.name,
        purchaseRate: 92,
        mrp: 148,
        saleRate: 138,
        quantity: 60,
        initialQuantity: 90,
        status: 'active',
        receivedDate: offsetDate(-60),
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bat_ors_01',
        medicineId: 'med_ors_sachet',
        medicineName: 'Electral ORS 21.8 g',
        batchNo: 'EL2612M',
        expiryDate: offsetDate(310),
        supplierId: sup2.id,
        supplierName: sup2.name,
        purchaseRate: 15,
        mrp: 24,
        saleRate: 22,
        quantity: 95,
        initialQuantity: 150,
        status: 'active',
        receivedDate: offsetDate(-15),
        createdAt: now,
        updatedAt: now,
      },
    ];
    batches.forEach((b) => batch.set(doc(db, 'medicine_batches', b.id), b));

    const customers: Customer[] = [
      {
        id: 'cus_ananya_01',
        customerCode: 'CUST-1001',
        name: 'Ananya Desai',
        phone: '9876543210',
        email: 'ananya.desai@example.com',
        address: 'B-402 Navrang Residency, Bodakdev',
        city: 'Ahmedabad',
        pincode: '380054',
        allergies: 'Sulfa drugs',
        notes: 'Prefers evening delivery after 6 PM',
        dataConsent: true,
        aiChatConsent: true,
        whatsappOptIn: true,
        totalOrders: 4,
        totalSpent: 2840,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'cus_vikram_02',
        customerCode: 'CUST-1002',
        name: 'Vikram Mehta',
        phone: '9825012345',
        email: 'vikram.mehta@example.com',
        address: '12 Shanti Nagar, Satellite',
        city: 'Ahmedabad',
        pincode: '380015',
        allergies: 'None reported',
        notes: 'Monthly diabetes refill reminder',
        dataConsent: true,
        aiChatConsent: false,
        whatsappOptIn: true,
        totalOrders: 7,
        totalSpent: 5190,
        createdAt: now,
        updatedAt: now,
      },
    ];
    customers.forEach((c) => batch.set(doc(db, 'customers', c.id), c));

    const sampleSale: Sale = {
      id: 'sal_demo_01',
      invoiceNo: `SHIV-${today.replace(/-/g, '')}-1001`,
      saleDate: today,
      customerId: customers[0].id,
      customerName: customers[0].name,
      customerPhone: customers[0].phone,
      status: 'completed',
      items: [
        {
          medicineId: 'med_dolo_650',
          medicineName: 'Dolo 650 650 mg',
          batchId: 'bat_dolo_01',
          batchNo: 'DL2608A',
          expiryDate: offsetDate(220),
          hsnCode: '30049099',
          quantity: 3,
          unitPrice: 32,
          purchaseRate: 21,
          discountPercent: 0,
          gstPercent: 12,
          taxAmount: 11.52,
          lineTotal: 107.52,
        },
        {
          medicineId: 'med_pan_40',
          medicineName: 'Pan-D 40 mg',
          batchId: 'bat_pan_01',
          batchNo: 'PD2611K',
          expiryDate: offsetDate(180),
          hsnCode: '30049099',
          quantity: 2,
          unitPrice: 199,
          purchaseRate: 138,
          discountPercent: 5,
          gstPercent: 12,
          taxAmount: 45.37,
          lineTotal: 423.47,
        },
      ],
      subtotal: 494,
      discountTotal: 19.9,
      taxTotal: 56.89,
      roundOff: 0.01,
      grandTotal: 531,
      paymentMethod: 'upi',
      paymentStatus: 'paid',
      paymentReference: 'UPI435712890',
      cashierId: user.uid,
      cashierName: user.name,
      notes: 'Regular counter bill',
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'sales', sampleSale.id), sampleSale);

    const samplePurchase: Purchase = {
      id: 'pur_demo_01',
      invoiceNo: 'ML-2026-884',
      invoiceDate: today,
      supplierId: sup1.id,
      supplierName: sup1.name,
      status: 'received',
      items: [
        {
          medicineId: 'med_dolo_650',
          medicineName: 'Dolo 650 650 mg',
          batchNo: 'DL2608A',
          expiryDate: offsetDate(220),
          quantity: 100,
          purchaseRate: 21,
          mrp: 34,
          gstPercent: 12,
          discountPercent: 0,
          lineTotal: 2352,
        },
      ],
      subtotal: 2100,
      discountTotal: 0,
      taxTotal: 252,
      grandTotal: 2352,
      paidAmount: 2352,
      paymentStatus: 'paid',
      notes: 'Restock consignment',
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'purchases', samplePurchase.id), samplePurchase);

    const sampleRx: Prescription = {
      id: 'rx_demo_01',
      customerId: customers[1].id,
      customerName: customers[1].name,
      doctorName: 'Dr. R. K. Joshi (MD)',
      medicineNames: 'Glycomet GP1 500 mg (2 strips), Augmentin 625 Duo (1 strip)',
      fileRef: 'RX-2026-1042.pdf',
      notes: 'Monthly diabetic refill and throat infection course',
      status: 'pending',
      uploadedBy: user.uid,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'prescriptions', sampleRx.id), sampleRx);

    const sampleDelivery: DeliveryOrder = {
      id: 'del_demo_01',
      orderNo: 'DEL-804120',
      customerId: customers[0].id,
      customerName: customers[0].name,
      customerPhone: customers[0].phone,
      addressSnapshot: 'B-402 Navrang Residency, Bodakdev, Ahmedabad 380054',
      instructions: 'Call on arrival; ring bell twice',
      itemsSummary: 'Dolo 650 (2 strips), Electral ORS (5 sachets)',
      medicineCount: 7,
      requiresPrescription: false,
      prescriptionApproved: true,
      deliveryFee: 30,
      orderAmount: 204,
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      status: 'requested',
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    };
    batch.set(doc(db, 'delivery_orders', sampleDelivery.id), sampleDelivery);

    batch.set(doc(db, 'settings', 'store'), {
      ...DEFAULT_STORE_SETTINGS,
      demoSeeded: true,
      updatedAt: now,
      updatedBy: user.uid,
    });

    await batch.commit();
    await logAudit(user, 'Seeded Demo Data', 'system', 'Loaded sample Shiv Pharmacy medicines, batches, alerts, sales, and delivery orders');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'demo_seed');
  }
}
