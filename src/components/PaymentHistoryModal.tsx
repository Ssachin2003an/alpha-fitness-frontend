
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CreditCard,
  Smartphone,
  Banknote,
  Calendar,
  IndianRupee,
  FileText,
  MapPin,
  Package,
  Clock,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Hourglass,
  ShieldCheck
} from 'lucide-react';
import { fetchUpcomingSubscriptionsByMember } from '../utils/apiConfig';

interface PaymentHistory {
  paymentId: number;
  invoiceNumber: string;
  amountPaid: number;
  remainingAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentDate: string;
  notes: string;
  branchName: string;
  planType: string;
}

interface UpcomingSubscription {
  id: number;
  startDate: string;
  planType: string;
  branchName: string;
}

interface PaymentHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName?: string;
  memberId?: number;
  paymentHistories: PaymentHistory[];
  isLoading?: boolean;
  error?: string | null;
}

const formatCurrency = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const formatDate = (dateString: string): string => {
  if (!dateString) return '-';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true
  });
};

const formatShortDate = (dateString: string): string => {
  if (!dateString) return '-';

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const methodStyles: Record<string, string> = {
  Card: 'border-[#E11D48]/30 bg-[#E11D48]/10 text-[#FDA4AF]',
  UPI: 'border-[#303030] bg-[#1B1B1B] text-[#E4E4E7]',
  Cash: 'border-[#303030] bg-[#1B1B1B] text-[#E11D48]'
};

const methodIcons: Record<string, React.ReactNode> = {
  Card: <CreditCard className="h-3.5 w-3.5" />,
  UPI: <Smartphone className="h-3.5 w-3.5" />,
  Cash: <Banknote className="h-3.5 w-3.5" />
};

const PaymentHistoryModal: React.FC<PaymentHistoryModalProps> = ({
  isOpen,
  onClose,
  memberName = 'John Doe',
  memberId,
  paymentHistories = [],
  isLoading = false,
  error = null
}) => {
  const [upcomingSubscriptions, setUpcomingSubscriptions] = useState<
    UpcomingSubscription[]
  >([]);
  const [isLoadingUpcoming, setIsLoadingUpcoming] = useState(false);

  useEffect(() => {
    if (isOpen && memberId) {
      fetchUpcomingSubscriptions();
    } else if (!isOpen) {
      setUpcomingSubscriptions([]);
    }
  }, [isOpen, memberId]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const fetchUpcomingSubscriptions = async () => {
    if (!memberId) return;

    try {
      setIsLoadingUpcoming(true);

      const response = await fetchUpcomingSubscriptionsByMember(memberId);

      setUpcomingSubscriptions(response.upcomingSubscriptions || []);
    } catch (error) {
      console.error('Error fetching upcoming subscriptions:', error);
      setUpcomingSubscriptions([]);
    } finally {
      setIsLoadingUpcoming(false);
    }
  };

  const getPaymentMethodBadge = (method: string) => {
    const methodName = method.trim();
    const style =
      methodStyles[methodName] ||
      'border-[#303030] bg-[#1B1B1B] text-[#E11D48]';

    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${style}`}
      >
        {methodIcons[methodName] || (
          <IndianRupee className="h-3.5 w-3.5" />
        )}
        {methodName}
      </span>
    );
  };

  const isMultiplePaymentMethod = (method: string) => {
    return method && method.includes(',');
  };

  const renderPaymentMethod = (paymentMethod: string) => {
    if (!paymentMethod) {
      return <span className="text-sm text-[#858585]">N/A</span>;
    }

    if (isMultiplePaymentMethod(paymentMethod)) {
      const methods = paymentMethod.split(',').map(m => m.trim());

      return (
        <div className="w-full rounded-xl border border-[#303030] bg-[#090909] p-3">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#E11D48]">
            Multiple Payment Methods
          </p>

          <div className="space-y-2">
            {methods.map((method, index) => {
              const [methodName, amount] = method
                .split(':')
                .map(s => s.trim());

              const icon =
                methodIcons[methodName] ||
                <IndianRupee className="h-4 w-4" />;

              return (
                <div
                  key={index}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#303030] bg-[#121212] px-3 py-3 transition-colors hover:border-[#E11D48]/30"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1B1B1B] text-[#E11D48]">
                      {icon}
                    </div>

                    <span className="text-sm font-semibold text-white">
                      {methodName}
                    </span>
                  </div>

                  <span className="shrink-0 text-sm font-bold tabular-nums text-white">
                    {formatCurrency(parseFloat(amount))}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-2">
        {getPaymentMethodBadge(paymentMethod)}
      </div>
    );
  };

  const getPaymentStatus = (payment: PaymentHistory) => {
    if (payment.remainingAmount === 0) {
      return {
        label: 'Fully Paid',
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
        className:
          'border-[#E11D48]/30 bg-[#E11D48]/10 text-[#FDA4AF]'
      };
    }

    if (payment.amountPaid > 0) {
      return {
        label: 'Partial',
        icon: <AlertCircle className="h-3.5 w-3.5" />,
        className:
          'border-[#303030] bg-[#1B1B1B] text-[#E4E4E7]'
      };
    }

    return {
      label: 'Pending',
      icon: <Hourglass className="h-3.5 w-3.5" />,
      className:
        'border-[#303030] bg-[#1B1B1B] text-[#E11D48]'
    };
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
  };

  const modalVariants = {
    hidden: {
      opacity: 0,
      scale: 0.96,
      y: 24
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 300,
        damping: 30
      }
    },
    exit: {
      opacity: 0,
      scale: 0.97,
      y: 20,
      transition: {
        duration: 0.2
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-md sm:p-5"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onMouseDown={e => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-history-title"
            className="relative my-auto flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#303030] bg-[#121212] shadow-[0_30px_100px_rgba(0,0,0,0.75)] sm:rounded-3xl"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Accent */}
            <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#E11D48] to-transparent" />

            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#303030] bg-[#090909] px-4 py-5 sm:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E11D48]/25 bg-[#E11D48]/10">
                  <Receipt className="h-5 w-5 text-[#E11D48]" />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E11D48]">
                    ALPHA FITNESS
                  </p>

                  <h2
                    id="payment-history-title"
                    className="text-lg font-bold tracking-tight text-white sm:text-xl"
                  >
                    Payment History
                  </h2>

                  <p className="truncate text-xs text-[#858585]">
                    Member: {memberName}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close payment history"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#303030] bg-[#1B1B1B] text-[#E11D48] transition-all hover:border-[#E11D48]/40 hover:bg-[#E11D48]/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {/* Upcoming subscriptions */}
              {(isLoadingUpcoming || upcomingSubscriptions.length > 0) && (
                <div className="border-b border-[#303030] px-4 py-5 sm:px-7">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E11D48]/25 bg-[#E11D48]/10">
                      <Clock className="h-5 w-5 text-[#E11D48]" />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white sm:text-base">
                        Upcoming Subscription
                      </h3>
                      <p className="text-xs text-[#858585]">
                        Scheduled membership renewals
                      </p>
                    </div>
                  </div>

                  {isLoadingUpcoming ? (
                    <div className="flex items-center justify-center gap-3 rounded-xl border border-[#303030] bg-[#090909] py-8">
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#303030] border-t-[#E11D48]" />
                      <p className="text-sm text-[#E11D48]">
                        Loading upcoming subscriptions...
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {upcomingSubscriptions.map(subscription => (
                        <motion.div
                          key={subscription.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="rounded-xl border border-[#E11D48]/20 bg-[#090909] p-4 transition-colors hover:border-[#E11D48]/40"
                        >
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#858585]">
                                Plan Type
                              </p>

                              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                                <Package className="h-4 w-4 shrink-0 text-[#E11D48]" />
                                {subscription.planType}
                              </div>
                            </div>

                            <div>
                              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#858585]">
                                Branch
                              </p>

                              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                                <MapPin className="h-4 w-4 shrink-0 text-[#E11D48]" />
                                {subscription.branchName}
                              </div>
                            </div>

                            <div>
                              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#858585]">
                                Start Date
                              </p>

                              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                                <Calendar className="h-4 w-4 shrink-0 text-[#E11D48]" />
                                {formatShortDate(subscription.startDate)}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-[#303030] pt-3">
                            <span className="text-xs text-[#858585]">
                              Subscription Status
                            </span>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E11D48]/25 bg-[#E11D48]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FDA4AF]">
                              <Calendar className="h-3 w-3" />
                              Scheduled
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Payment records */}
              <div className="p-4 sm:p-7">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-white">
                      Transaction Records
                    </h3>
                    <p className="mt-1 text-xs text-[#858585]">
                      Payment details and invoice breakdown
                    </p>
                  </div>

                  <span className="rounded-lg border border-[#303030] bg-[#1B1B1B] px-3 py-1.5 text-xs font-semibold text-[#E11D48]">
                    {paymentHistories.length} Records
                  </span>
                </div>

                <div className="space-y-4">
                  {isLoading ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center gap-4">
                      <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#303030] border-t-[#E11D48]" />
                      <p className="text-sm text-[#E11D48]">
                        Loading payment history...
                      </p>
                    </div>
                  ) : error ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center text-center">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#303030] bg-[#1B1B1B]">
                        <IndianRupee className="h-7 w-7 text-[#858585]" />
                      </div>

                      <h3 className="text-base font-bold text-white">
                        No Payment History Found
                      </h3>

                      <p className="mt-2 max-w-sm text-sm text-[#858585]">
                        This member doesn't have any payment records yet.
                      </p>
                    </div>
                  ) : paymentHistories.length === 0 ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center text-center">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#303030] bg-[#1B1B1B]">
                        <Receipt className="h-7 w-7 text-[#858585]" />
                      </div>

                      <h3 className="text-base font-bold text-white">
                        No Payment History
                      </h3>

                      <p className="mt-2 max-w-sm text-sm text-[#858585]">
                        This invoice doesn't have any payment records yet.
                      </p>
                    </div>
                  ) : (
                    paymentHistories.map((payment, index) => {
                      const status = getPaymentStatus(payment);

                      return (
                        <motion.div
                          key={payment.paymentId}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(index * 0.06, 0.3) }}
                          className="overflow-hidden rounded-2xl border border-[#303030] bg-[#090909] transition-all duration-300 hover:border-[#E11D48]/30"
                        >
                          {/* Payment card header */}
                          <div className="flex flex-col gap-3 border-b border-[#303030] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E11D48]/20 bg-[#E11D48]/10">
                                <Calendar className="h-5 w-5 text-[#E11D48]" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-sm font-bold text-white sm:text-base">
                                  {formatDate(payment.paymentDate)}
                                </p>

                                <p className="mt-1 break-all font-mono text-xs text-[#858585]">
                                  {payment.invoiceNumber}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${status.className}`}
                            >
                              {status.icon}
                              {status.label}
                            </span>
                          </div>

                          {/* Payment method */}
                          <div className="border-b border-[#303030] p-4 sm:px-5">
                            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#858585]">
                              Payment Method
                            </p>

                            {renderPaymentMethod(payment.paymentMethod)}
                          </div>

                          {/* Payment details */}
                          <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2 sm:px-5 sm:py-5">
                            <div className="space-y-5">
                              <div>
                                <p className="mb-2 flex items-center gap-2 text-xs font-medium text-[#858585]">
                                  <IndianRupee className="h-3.5 w-3.5 text-[#E11D48]" />
                                  Amount Paid
                                </p>

                                <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
                                  {formatCurrency(payment.amountPaid)}
                                </p>
                              </div>

                              <div>
                                <p className="mb-2 flex items-center gap-2 text-xs font-medium text-[#858585]">
                                  <Package className="h-3.5 w-3.5 text-[#E11D48]" />
                                  Plan Type
                                </p>

                                <p className="text-sm font-semibold text-white">
                                  {payment.planType}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-5">
                              <div>
                                <p className="mb-2 flex items-center gap-2 text-xs font-medium text-[#858585]">
                                  <IndianRupee className="h-3.5 w-3.5 text-[#E11D48]" />
                                  Remaining Amount
                                </p>

                                <p
                                  className={`text-2xl font-bold tracking-tight tabular-nums ${
                                    payment.remainingAmount > 0
                                      ? 'text-[#FDA4AF]'
                                      : 'text-[#E11D48]'
                                  }`}
                                >
                                  {formatCurrency(payment.remainingAmount)}
                                </p>
                              </div>

                              <div>
                                <p className="mb-2 flex items-center gap-2 text-xs font-medium text-[#858585]">
                                  <MapPin className="h-3.5 w-3.5 text-[#E11D48]" />
                                  Branch
                                </p>

                                <p className="text-sm font-semibold text-white">
                                  {payment.branchName}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Total amount */}
                          <div className="mx-4 mb-4 rounded-xl border border-[#E11D48]/20 bg-[#E11D48]/[0.05] px-4 py-4 sm:mx-5">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#E11D48]">
                                  Total Invoice Amount
                                </p>

                                <p className="mt-1 text-xs text-[#858585]">
                                  Complete membership payment
                                </p>
                              </div>

                              <p className="shrink-0 text-xl font-bold text-white tabular-nums sm:text-2xl">
                                {formatCurrency(payment.totalAmount)}
                              </p>
                            </div>
                          </div>

                          {/* Notes */}
                          {payment.notes && payment.notes.trim() !== '' && (
                            <div className="mx-4 mb-4 rounded-xl border border-[#303030] bg-[#121212] p-4 sm:mx-5">
                              <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[#E11D48]">
                                <FileText className="h-3.5 w-3.5" />
                                Payment Notes
                              </p>

                              <p className="break-words text-sm leading-relaxed text-[#E11D48]">
                                {payment.notes}
                              </p>
                            </div>
                          )}
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#303030] bg-[#090909] px-4 py-4 sm:px-7">
              <div className="hidden items-center gap-2 text-xs text-[#858585] sm:flex">
                <ShieldCheck className="h-4 w-4 text-[#E11D48]" />
                Secure payment records
              </div>

              <button
                onClick={onClose}
                className="min-h-[44px] w-full rounded-xl bg-[#E11D48] px-7 py-3 text-sm font-bold text-white transition-all hover:bg-[#E4E4E7] active:scale-[0.98] sm:w-auto"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PaymentHistoryModal;
