export type UserRole =
  | 'admin'
  | 'pharmacist'
  | 'sales'
  | 'inventory'
  | 'delivery'
  | 'customer';

export type PageRoute =
  | 'dashboard'
  | 'inventory'
  | 'alerts'
  | 'purchases'
  | 'pos'
  | 'customers'
  | 'prescriptions'
  | 'delivery'
  | 'assistant'
  | 'reports'
  | 'settings';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  pharmacyName: string;
  tagline?: string;
  licenseNo?: string;
  gstin?: string;
  address?: string;
  phone?: string;
  email?: string;
  invoicePrefix: string;
  defaultGstPercent: number;
  lowStockThreshold: number;
  expiryAlertDays: number;
  currency: string;
  demoSeeded?: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export type ScheduleType = 'OTC' | 'H' | 'H1' | 'X';

export interface Medicine {
  id: string;
  genericName: string;
  brandName: string;
  strength: string;
  dosageForm: string;
  packSize?: string;
  category: string;
  barcode?: string;
  sku?: string;
  hsnCode?: string;
  gstPercent: number;
  scheduleType: ScheduleType;
  manufacturer?: string;
  reorderLevel: number;
  requiresPrescription: boolean;
  rackLocation?: string;
  totalStock: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type BatchStatus = 'active' | 'low' | 'blocked' | 'expired' | 'depleted';

export interface MedicineBatch {
  id: string;
  medicineId: string;
  medicineName?: string;
  batchNo: string;
  expiryDate: string; // YYYY-MM-DD
  supplierId?: string;
  supplierName?: string;
  purchaseRate: number;
  mrp: number;
  saleRate: number;
  quantity: number;
  initialQuantity: number;
  status: BatchStatus;
  receivedDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  paymentTerms?: string;
  outstandingBalance?: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PurchaseStatus =
  | 'draft'
  | 'ordered'
  | 'partially_received'
  | 'received'
  | 'cancelled'
  | 'returned';

export interface PurchaseLineItem {
  medicineId: string;
  medicineName: string;
  batchNo: string;
  expiryDate: string;
  quantity: number;
  purchaseRate: number;
  mrp: number;
  gstPercent: number;
  discountPercent: number;
  lineTotal: number;
}

export interface Purchase {
  id: string;
  invoiceNo: string;
  invoiceDate: string;
  supplierId: string;
  supplierName: string;
  status: PurchaseStatus;
  items?: PurchaseLineItem[];
  subtotal?: number;
  discountTotal?: number;
  taxTotal?: number;
  grandTotal: number;
  paidAmount?: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  customerCode: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  pincode?: string;
  allergies?: string;
  notes?: string;
  dataConsent: boolean;
  aiChatConsent?: boolean;
  whatsappOptIn?: boolean;
  linkedUserId?: string;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
}

export type SaleStatus = 'completed' | 'returned' | 'partially_returned' | 'cancelled';
export type PaymentMethod = 'cash' | 'upi' | 'card' | 'mixed';

export interface SaleLineItem {
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNo: string;
  expiryDate: string;
  hsnCode?: string;
  quantity: number;
  unitPrice: number;
  purchaseRate: number;
  discountPercent: number;
  gstPercent: number;
  taxAmount: number;
  lineTotal: number;
}

export interface Sale {
  id: string;
  invoiceNo: string;
  saleDate: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  customerUserId?: string;
  status: SaleStatus;
  items?: SaleLineItem[];
  subtotal: number;
  discountTotal?: number;
  taxTotal: number;
  roundOff?: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending' | 'refunded';
  paymentReference?: string;
  cashierId: string;
  cashierName?: string;
  notes?: string;
  returnedFromSaleId?: string;
  createdAt: string;
  updatedAt: string;
}

export type StockMovementType =
  | 'stock_in'
  | 'stock_out'
  | 'sale'
  | 'sale_return'
  | 'purchase_receive'
  | 'purchase_return'
  | 'adjustment'
  | 'damage'
  | 'block'
  | 'unblock';

export interface StockMovement {
  id: string;
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNo: string;
  movementType: StockMovementType;
  quantityDelta: number;
  previousQty: number;
  newQty: number;
  referenceType?: string;
  referenceId?: string;
  reason?: string;
  userId: string;
  userName?: string;
  createdAt: string;
}

export type PrescriptionStatus = 'pending' | 'approved' | 'rejected' | 'needs_info';

export interface Prescription {
  id: string;
  customerId?: string;
  customerName: string;
  doctorName?: string;
  medicineNames: string;
  fileRef?: string;
  notes?: string;
  status: PrescriptionStatus;
  reviewerId?: string;
  reviewerName?: string;
  reviewNotes?: string;
  reviewedAt?: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type DeliveryStatus =
  | 'requested'
  | 'under_review'
  | 'approved'
  | 'packed'
  | 'assigned'
  | 'out_for_delivery'
  | 'delivered'
  | 'failed'
  | 'cancelled'
  | 'on_hold';

export interface DeliveryOrder {
  id: string;
  orderNo: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  addressSnapshot: string;
  instructions?: string;
  itemsSummary: string;
  medicineCount?: number;
  requiresPrescription?: boolean;
  prescriptionId?: string;
  prescriptionApproved?: boolean;
  deliveryFee: number;
  orderAmount: number;
  paymentMethod: 'cod' | 'upi' | 'card' | 'prepaid';
  paymentStatus: 'pending' | 'paid' | 'collected';
  status: DeliveryStatus;
  assignedStaffId?: string;
  assignedStaffName?: string;
  proofOfDelivery?: string;
  failedReason?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type AiLanguage = 'en' | 'hi' | 'gu';
export type AiRiskLevel = 'low' | 'caution' | 'refusal' | 'emergency';

export interface AiSourceRef {
  title: string;
  publisher: string;
  reviewedDate: string;
}

export interface AiSession {
  id: string;
  userId: string;
  title: string;
  language: AiLanguage;
  consentGiven: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  riskLevel?: AiRiskLevel;
  sources?: AiSourceRef[];
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  userId: string;
  userName?: string;
  userRole: string;
  createdAt: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Owner / Admin',
  pharmacist: 'Registered Pharmacist',
  sales: 'Sales / Counter Staff',
  inventory: 'Inventory Staff',
  delivery: 'Delivery Staff',
  customer: 'Customer',
};

export const ROLE_ALLOWED_PAGES: Record<UserRole, PageRoute[]> = {
  admin: [
    'dashboard',
    'pos',
    'inventory',
    'alerts',
    'purchases',
    'customers',
    'prescriptions',
    'delivery',
    'assistant',
    'reports',
    'settings',
  ],
  pharmacist: [
    'dashboard',
    'pos',
    'inventory',
    'alerts',
    'customers',
    'prescriptions',
    'delivery',
    'assistant',
    'reports',
  ],
  sales: ['dashboard', 'pos', 'inventory', 'alerts', 'customers', 'prescriptions', 'delivery', 'assistant'],
  inventory: ['dashboard', 'inventory', 'alerts', 'purchases', 'reports'],
  delivery: ['dashboard', 'delivery', 'assistant'],
  customer: ['dashboard', 'inventory', 'prescriptions', 'delivery', 'assistant'],
};
