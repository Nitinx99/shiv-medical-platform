import {
  ShieldCheck,
  Receipt,
  Package,
  Truck,
  HeartPulse,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function LoginView() {
  const { signInWithGoogle, signingIn, authError } = useAuth();

  return (
    <div className="min-h-screen bg-[#f5f3fa] dark:bg-[#11101a] flex flex-col">
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Brand & Visual Anchor */}
          <div className="lg:col-span-7 shiv-brand-3d rounded-3xl p-8 sm:p-12 text-white flex flex-col justify-between relative overflow-hidden">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center font-display font-bold text-lg">
                  SP
                </div>
                <span className="font-display text-xl font-bold tracking-tight">
                  Shiv Pharmacy
                </span>
              </div>

              <h1 className="mt-10 text-3xl sm:text-4xl font-bold tracking-tight leading-tight max-w-xl">
                Precision pharmacy operations in one workspace.
              </h1>
              <p className="mt-4 text-base text-white/80 max-w-lg leading-relaxed">
                Manage batch-level stock, FEFO expiry alerts, GST billing and invoices,
                supplier purchases, permanent customer records, home delivery, and safe
                patient health education.
              </p>
            </div>

            <div className="mt-12 grid sm:grid-cols-2 gap-5 pt-8 border-t border-white/15">
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-[#dcdee6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">Batch & Expiry Control</div>
                  <div className="text-xs text-white/75 mt-0.5">
                    FEFO dispensing suggestions with expired-stock blocking
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Receipt className="w-5 h-5 text-[#dcdee6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">Atomic GST Billing</div>
                  <div className="text-xs text-white/75 mt-0.5">
                    Real-time stock deductions and printable tax invoices
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-[#dcdee6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">Home Delivery Queue</div>
                  <div className="text-xs text-white/75 mt-0.5">
                    Pharmacist-gated prescription review and staff assignment
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <HeartPulse className="w-5 h-5 text-[#dcdee6] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold">Safe Health Assistant</div>
                  <div className="text-xs text-white/75 mt-0.5">
                    Educational English, Hindi & Gujarati guidance with escalation
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sign In Surface */}
          <div className="lg:col-span-5 shiv-surface-3d border border-[#dcdbe6] dark:border-[#2d2942] rounded-3xl p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5425a8] dark:text-[#b799ec]">
                <ShieldCheck className="w-4 h-4" />
                <span>Role-Based Access Control</span>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#171422] dark:text-[#f2f0f8]">
                Sign in to workspace
              </h2>
              <p className="mt-2 text-sm text-[#565269] dark:text-[#b7b3c9] leading-relaxed">
                Access Owner, Pharmacist, Counter Sales, Inventory, Delivery, or Customer
                workflows using your verified Google account.
              </p>

              {authError && (
                <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={signingIn}
                className="mt-8 w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-[#5425a8] hover:bg-[#451c8f] text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-60"
              >
                {signingIn ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Continue with Google</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-[#dcdbe6] dark:border-[#2d2942] space-y-2 text-xs text-[#565269] dark:text-[#b7b3c9]">
              <p className="font-semibold text-[#171422] dark:text-[#f2f0f8]">
                Account access rules
              </p>
              <p>
                New accounts start with Customer access. The pharmacy owner assigns Staff,
                Pharmacist, Inventory, and Delivery roles inside Settings.
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="py-4 px-6 text-center text-xs text-[#76728a] dark:text-[#8b86a3]">
        Shiv Pharmacy Management Platform · Ahmedabad, Gujarat
      </footer>
    </div>
  );
}
