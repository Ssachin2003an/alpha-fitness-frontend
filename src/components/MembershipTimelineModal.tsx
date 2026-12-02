
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  MapPin,
  Package,
  Clock,
  UserCheck,
  Timer,
  ArrowRight,
  History,
  FileText,
  Sparkles,
  CalendarClock
} from 'lucide-react';

interface Membership {
  paymentId: number;
  membershipName: string;
  planType: string;
  planCount: number;
  startingDate: string;
  expiryDate: string;
  subscriptionType: string;
  branchName: string;
  notes?: string;
}

interface UpcomingSubscription {
  upcomingSubscriptionId: number;
  membershipName: string;
  planType: string;
  planCount: number;
  scheduledStartDate: string;
  branchName: string;
  paymentId: number;
}

interface MembershipHistoryData {
  memberId: number;
  memberName: string;
  totalMemberships: number;
  joinedDate: string;
  memberships: Membership[];
  upcomingSubscriptions: UpcomingSubscription[];
}

interface MembershipTimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: MembershipHistoryData | null;
  isLoading: boolean;
}

const MembershipTimelineModal: React.FC<MembershipTimelineModalProps> = ({
  isOpen,
  onClose,
  data,
  isLoading
}) => {
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';

    try {
      const date = new Date(dateString);

      if (Number.isNaN(date.getTime())) return dateString;

      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const isUpcoming = (paymentId: number) => {
    return data?.upcomingSubscriptions.some(
      sub => sub.paymentId === paymentId
    );
  };

  const isUpgrade = (notes?: string) => {
    return notes?.toLowerCase().includes('upgrade') || false;
  };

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
        stiffness: 280,
        damping: 28
      }
    },
    exit: {
      opacity: 0,
      scale: 0.97,
      y: 20,
      transition: { duration: 0.2 }
    }
  };

  const renderMembershipCard = (
    membership: Membership,
    index: number,
    upcoming: boolean
  ) => {
    const upgraded = isUpgrade(membership.notes);

    return (
      <motion.div
        key={`${membership.paymentId}-${upcoming ? 'upcoming' : 'history'}`}
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: Math.min((index + 1) * 0.08, 0.4) }}
        className="relative flex items-start gap-3 sm:gap-5"
      >
        {/* Timeline marker */}
        <div className="relative z-10 flex w-11 shrink-0 justify-center sm:w-16">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl border sm:h-14 sm:w-14 sm:rounded-2xl ${
              upcoming
                ? 'border-[#E11D48]/40 bg-[#E11D48]/10 shadow-lg shadow-[#E11D48]/10'
                : upgraded
                  ? 'border-[#E11D48]/50 bg-[#E11D48]/15 shadow-lg shadow-[#E11D48]/10'
                  : 'border-[#303030] bg-[#1B1B1B]'
            }`}
          >
            <Package
              className={`h-5 w-5 sm:h-6 sm:w-6 ${
                upcoming || upgraded
                  ? 'text-[#E11D48]'
                  : 'text-[#E11D48]'
              }`}
            />
          </div>
        </div>

        {/* Membership details */}
        <div className="min-w-0 flex-1 pb-2">
          <div
            className={`relative overflow-hidden rounded-2xl border bg-[#141414] transition-all duration-300 hover:border-[#E11D48]/40 ${
              upgraded || upcoming
                ? 'border-[#E11D48]/25'
                : 'border-[#303030]'
            }`}
          >
            {upgraded && (
              <div className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#E11D48]" />
            )}

            {/* Card header */}
            <div className="flex flex-col gap-3 border-b border-[#303030] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div
                    className={`mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] ${
                      upgraded || upcoming
                        ? 'text-[#E11D48]'
                        : 'text-[#71717A]'
                    }`}
                  >
                    {upgraded ? (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        Membership Upgrade
                      </>
                    ) : upcoming ? (
                      <>
                        <CalendarClock className="h-3.5 w-3.5" />
                        Upcoming Membership
                      </>
                    ) : (
                      'Membership Phase'
                    )}
                  </div>

                  <h3 className="break-words text-base font-bold text-white sm:text-lg">
                    {membership.membershipName}
                  </h3>
                </div>

                <span
                  className={`shrink-0 rounded-lg border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                    upcoming || upgraded
                      ? 'border-[#E11D48]/25 bg-[#E11D48]/10 text-[#FDA4AF]'
                      : 'border-[#303030] bg-[#1B1B1B] text-[#E11D48]'
                  }`}
                >
                  {membership.subscriptionType}
                </span>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3 p-4 sm:gap-5 sm:p-5">
              <div className="min-w-0">
                <p className="mb-2 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#71717A] sm:text-[10px]">
                  <Clock className="h-3.5 w-3.5 text-[#E11D48]" />
                  Start Date
                </p>

                <p className="break-words text-sm font-semibold text-white">
                  {formatDate(membership.startingDate)}
                </p>
              </div>

              <div className="min-w-0 text-right">
                <p className="mb-2 flex items-center justify-end gap-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#71717A] sm:text-[10px]">
                  End Date
                  <Timer className="h-3.5 w-3.5 text-[#E11D48]" />
                </p>

                <p className="break-words text-sm font-semibold text-white">
                  {formatDate(membership.expiryDate)}
                </p>
              </div>
            </div>

            {/* Branch and status */}
            <div className="flex flex-col gap-3 border-t border-[#303030] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex min-w-0 items-center gap-2 text-xs text-[#E11D48]">
                <MapPin className="h-4 w-4 shrink-0 text-[#E11D48]" />
                <span className="break-words">
                  {membership.branchName}
                </span>
              </div>

              {upcoming && (
                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[#E11D48]/25 bg-[#E11D48]/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#FDA4AF]">
                  <ArrowRight className="h-3 w-3" />
                  Active Soon
                </span>
              )}
            </div>

            {/* Notes */}
            {membership.notes && (
              <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                <div
                  className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                    upgraded
                      ? 'border-[#E11D48]/25 bg-[#E11D48]/[0.06]'
                      : 'border-[#303030] bg-[#090909]'
                  }`}
                >
                  <FileText
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      upgraded ? 'text-[#E11D48]' : 'text-[#71717A]'
                    }`}
                  />

                  <p className="break-words text-xs leading-relaxed text-[#E11D48]">
                    {membership.notes}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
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
            aria-labelledby="membership-timeline-title"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative my-auto flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#303030] bg-[#090909] shadow-[0_30px_100px_rgba(0,0,0,0.75)] sm:rounded-3xl"
          >
            {/* Accent */}
            <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#E11D48] to-transparent" />

            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#303030] bg-[#090909] px-4 py-5 sm:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E11D48]/25 bg-[#E11D48]/10">
                  <History className="h-5 w-5 text-[#E11D48]" />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E11D48]">
                    ALPHA FITNESS
                  </p>

                  <h2
                    id="membership-timeline-title"
                    className="truncate text-lg font-bold text-white sm:text-xl"
                  >
                    Membership Timeline
                  </h2>

                  <p className="truncate text-xs text-[#71717A]">
                    Member: {data?.memberName || 'Loading...'}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close membership timeline"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#303030] bg-[#1B1B1B] text-[#E11D48] transition-all hover:border-[#E11D48]/40 hover:bg-[#E11D48]/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main content */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-7">
              {isLoading ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
                  <div className="relative flex h-12 w-12 items-center justify-center">
                    <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#303030] border-t-[#E11D48]" />
                    <div className="h-2 w-2 rounded-full bg-[#E11D48]" />
                  </div>

                  <p className="text-sm text-[#E11D48]">
                    Retrieving membership timeline...
                  </p>
                </div>
              ) : !data ||
                (data.memberships.length === 0 && !data.joinedDate) ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#303030] bg-[#1B1B1B]">
                    <History className="h-7 w-7 text-[#71717A]" />
                  </div>

                  <h3 className="text-lg font-bold text-white">
                    No History Available
                  </h3>

                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#71717A]">
                    We couldn't find any membership history for this member.
                  </p>
                </div>
              ) : (
                (() => {
                  const upcoming = data.memberships.filter(m =>
                    isUpcoming(m.paymentId)
                  );

                  const history = data.memberships.filter(
                    m => !isUpcoming(m.paymentId)
                  );

                  const sortedHistory = [...history].sort(
                    (a, b) =>
                      new Date(a.startingDate).getTime() -
                      new Date(b.startingDate).getTime()
                  );

                  return (
                    <div>
                      {/* Timeline heading */}
                      <div className="mb-7">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E11D48]">
                          YOUR FITNESS JOURNEY
                        </p>

                        <h3 className="mt-1 text-xl font-bold text-white">
                          Membership Journey
                        </h3>

                        <p className="mt-1 text-xs text-[#71717A]">
                          From your first day to your upcoming memberships.
                        </p>
                      </div>

                      {/* Timeline */}
                      <div className="relative space-y-7 sm:space-y-9">
                        {/* Vertical line */}
                        <div className="absolute bottom-6 left-[21px] top-5 w-px bg-gradient-to-b from-[#E11D48] via-[#303030] to-[#E11D48]/30 sm:left-[31px]" />

                        {/* Joined date */}
                        {data.joinedDate && (
                          <motion.div
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="relative flex items-start gap-3 sm:gap-5"
                          >
                            <div className="relative z-10 flex w-11 shrink-0 justify-center sm:w-16">
                              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E11D48]/40 bg-[#E11D48]/10 sm:h-14 sm:w-14 sm:rounded-2xl">
                                <UserCheck className="h-5 w-5 text-[#E11D48] sm:h-6 sm:w-6" />
                              </div>
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="rounded-2xl border border-[#E11D48]/25 bg-[#141414] p-4 sm:p-5">
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E11D48]">
                                  Your Beginning
                                </p>

                                <h3 className="text-base font-bold text-white sm:text-lg">
                                  Joined Alpha Fitness
                                </h3>

                                <div className="mt-3 flex items-center gap-2 text-xs text-[#E11D48]">
                                  <Calendar className="h-4 w-4 text-[#E11D48]" />
                                  {formatDate(data.joinedDate)}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {/* Historical memberships */}
                        {sortedHistory.map((membership, index) =>
                          renderMembershipCard(membership, index, false)
                        )}

                        {/* Upcoming memberships */}
                        {upcoming.map((membership, index) =>
                          renderMembershipCard(
                            membership,
                            sortedHistory.length + index,
                            true
                          )
                        )}
                      </div>
                    </div>
                  );
                })()
              )}
            </div>

            {/* Footer */}
            <div className="flex shrink-0 flex-col gap-3 border-t border-[#303030] bg-[#090909] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div className="text-xs text-[#71717A]">
                Total{' '}
                <span className="font-bold text-[#E11D48]">
                  {data?.totalMemberships || 0}
                </span>{' '}
                membership record
                {(data?.totalMemberships || 0) !== 1 ? 's' : ''}
              </div>

              <button
                onClick={onClose}
                className="min-h-[44px] w-full rounded-xl bg-white px-8 py-3 text-sm font-bold text-[#050505] transition-all hover:bg-[#FDA4AF] active:scale-[0.98] sm:w-auto"
              >
                Close Timeline
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MembershipTimelineModal;
