
import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Calendar,
  MapPin,
  Search,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Save,
  X,
  History,
  Clock,
  Users,
  AlertCircle,
  CheckCircle2,
  Filter,
} from 'lucide-react';
import { buildApiUrl, getAuthToken } from '../config';
import Toast from './ui/Toast';

interface FollowUpRecord {
  id: number;
  followedUpDate: string;
  notes: string | null;
  createdAt: string;
}

interface ExpiringMember {
  userId: number;
  memberName: string;
  phone: string;
  email: string | null;
  gender: string;
  expiryDate: string;
  planName: string;
  branchName: string;
  followUpHistory: FollowUpRecord[];
}

interface ExpiringMembersResponse {
  statusCode: number;
  message: string;
  members: ExpiringMember[];
}

interface ExpiringMembersProps {
  selectedBranch: string;
}

type ExpiryFilter = 'all' | 'today' | 'tomorrow' | 'week' | 'expired';
type FollowUpFilter = 'all' | 'today' | 'week';

const MEMBERS_PER_PAGE = 8;

const ExpiringMembers: React.FC<ExpiringMembersProps> = ({
  selectedBranch,
}) => {
  const [expiringMembers, setExpiringMembers] = useState<ExpiringMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [filterType, setFilterType] = useState<ExpiryFilter>('all');
  const [followUpFilter, setFollowUpFilter] = useState<FollowUpFilter>('all');

  // Follow-up modal states
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [followedUpDate, setFollowedUpDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Toast states
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  // History modal states
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<FollowUpRecord[]>([]);
  const [selectedMemberName, setSelectedMemberName] = useState('');

  // Fetch expiring members
  const fetchExpiringMembers = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getAuthToken();

      const response = await fetch(
        buildApiUrl('/api/members/expiring-this-month'),
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data: ExpiringMembersResponse = await response.json();

      if (response.ok && data.statusCode === 200) {
        setExpiringMembers(data.members || []);
      } else {
        setError(data.message || 'Failed to fetch expiring members');
      }
    } catch (err) {
      setError('An error occurred while fetching data');
      console.error('Error fetching expiring members:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExpiringMembers();
  }, [selectedBranch]);

  // Reset pagination when search or filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [searchQuery, selectedBranch, filterType, followUpFilter]);

  // Calculate remaining days
  const calculateDaysRemaining = (expiryDate: string): number => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();

    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getDaysRemainingColor = (days: number): string => {
    if (days < 0) return 'text-[#E5E5E5] bg-[#D4D4D8]/10 border-[#D4D4D8]/20';
    if (days === 0) return 'text-[#E5E5E5] bg-[#D4D4D8]/15 border-[#D4D4D8]/30';
    if (days <= 3) return 'text-[#A1A1AA] bg-[#D4D4D8]/10 border-[#D4D4D8]/20';
    if (days <= 7) return 'text-[#D4D4D8] bg-[#71717A]/15 border-[#71717A]/30';

    return 'text-[#A1A1AA] bg-[#27272A] border-[#3F3F46]';
  };

  const getDaysRemainingText = (days: number): string => {
    if (days < 0) {
      return `Expired ${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''} ago`;
    }
    if (days === 0) return 'Expires Today';
    if (days === 1) return 'Expires Tomorrow';

    return `${days} days left`;
  };

  const handleUpdateClick = (userId: number) => {
    setEditingUserId(userId);
    setFollowedUpDate('');
    setNotes('');
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setFollowedUpDate('');
    setNotes('');
  };

  // Save follow-up
  const handleSaveFollowUp = async (userId: number) => {
    if (!followedUpDate) {
      setToastMessage('Please select a follow-up date');
      setToastType('error');
      setToastVisible(true);
      return;
    }

    setIsSaving(true);

    try {
      const token = getAuthToken();
      const followedUpDateTime = `${followedUpDate}T00:00:00`;

      const response = await fetch(
        buildApiUrl('/api/expired-people-history/record-followup'),
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId,
            followedUpDate: followedUpDateTime,
            notes: notes || null,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setToastMessage(data.message || 'Successfully recorded follow-up');
        setToastType('success');
        setToastVisible(true);

        handleCancelEdit();
        await fetchExpiringMembers();
      } else {
        setToastMessage(data.message || 'Failed to record follow-up');
        setToastType('error');
        setToastVisible(true);
      }
    } catch (err) {
      console.error('Error recording follow-up:', err);
      setToastMessage('An error occurred while recording follow-up');
      setToastType('error');
      setToastVisible(true);
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);

    if (isNaN(date.getTime())) return dateString;

    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Get latest follow-up date
  const getLatestFollowUpDate = (member: ExpiringMember): Date | null => {
    if (!member.followUpHistory || member.followUpHistory.length === 0) {
      return null;
    }

    const latest = [...member.followUpHistory].sort(
      (a, b) =>
        new Date(b.followedUpDate).getTime() -
        new Date(a.followedUpDate).getTime()
    )[0];

    const date = new Date(latest.followedUpDate);
    date.setHours(0, 0, 0, 0);

    return date;
  };

  const wasFollowedUpToday = (member: ExpiringMember): boolean => {
    const latestDate = getLatestFollowUpDate(member);
    if (!latestDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return latestDate.getTime() === today.getTime();
  };

  const wasFollowedUpThisWeek = (member: ExpiringMember): boolean => {
    const latestDate = getLatestFollowUpDate(member);
    if (!latestDate) return false;

    const startOfWeek = new Date();
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(startOfWeek.getDate() - 6);

    const endOfWeek = new Date();
    endOfWeek.setHours(0, 0, 0, 0);
    endOfWeek.setDate(endOfWeek.getDate() + 6);

    return (
      latestDate.getTime() >= startOfWeek.getTime() &&
      latestDate.getTime() <= endOfWeek.getTime()
    );
  };

  // Filter members
  const filteredMembers = expiringMembers.filter((member) => {
    const matchesBranch =
      selectedBranch === 'All Branches' ||
      member.branchName === selectedBranch;

    const search = searchQuery.toLowerCase();

    const matchesSearch =
      member.memberName.toLowerCase().includes(search) ||
      member.phone.includes(searchQuery) ||
      (member.email && member.email.toLowerCase().includes(search)) ||
      member.planName.toLowerCase().includes(search) ||
      member.branchName.toLowerCase().includes(search);

    const daysRemaining = calculateDaysRemaining(member.expiryDate);

    let matchesFilter = true;

    if (filterType === 'today') {
      matchesFilter = daysRemaining === 0;
    } else if (filterType === 'tomorrow') {
      matchesFilter = daysRemaining === 1;
    } else if (filterType === 'week') {
      matchesFilter = daysRemaining >= 0 && daysRemaining < 7;
    } else if (filterType === 'expired') {
      matchesFilter = daysRemaining < 0;
    }

    let matchesFollowUpFilter = true;

    if (followUpFilter === 'today') {
      matchesFollowUpFilter = wasFollowedUpToday(member);
    } else if (followUpFilter === 'week') {
      matchesFollowUpFilter = wasFollowedUpThisWeek(member);
    }

    return (
      matchesBranch &&
      matchesSearch &&
      matchesFilter &&
      matchesFollowUpFilter
    );
  });

  // Sort members
  const sortedMembers = [...filteredMembers].sort((a, b) => {
    if (filterType === 'expired') {
      return (
        new Date(b.expiryDate).getTime() -
        new Date(a.expiryDate).getTime()
      );
    }

    const daysA = calculateDaysRemaining(a.expiryDate);
    const daysB = calculateDaysRemaining(b.expiryDate);

    if (daysA >= 0 && daysB >= 0) {
      return daysA - daysB;
    }

    if (daysA < 0 && daysB < 0) {
      return (
        new Date(b.expiryDate).getTime() -
        new Date(a.expiryDate).getTime()
      );
    }

    return daysA >= 0 ? -1 : 1;
  });

  // Pagination
  const totalPages = Math.ceil(sortedMembers.length / MEMBERS_PER_PAGE);

  const paginatedMembers = sortedMembers.slice(
    currentPage * MEMBERS_PER_PAGE,
    (currentPage + 1) * MEMBERS_PER_PAGE
  );

  // Branch-specific stats
  const branchFilteredMembers = expiringMembers.filter(
    (member) =>
      selectedBranch === 'All Branches' ||
      member.branchName === selectedBranch
  );

  const stats = {
    today: branchFilteredMembers.filter(
      (member) => calculateDaysRemaining(member.expiryDate) === 0
    ).length,

    tomorrow: branchFilteredMembers.filter(
      (member) => calculateDaysRemaining(member.expiryDate) === 1
    ).length,

    week: branchFilteredMembers.filter((member) => {
      const days = calculateDaysRemaining(member.expiryDate);
      return days >= 0 && days < 7;
    }).length,

    month: branchFilteredMembers.length,

    expired: branchFilteredMembers.filter(
      (member) => calculateDaysRemaining(member.expiryDate) < 0
    ).length,

    followedUpToday: branchFilteredMembers.filter(
      (member) => wasFollowedUpToday(member)
    ).length,

    followedUpThisWeek: branchFilteredMembers.filter(
      (member) => wasFollowedUpThisWeek(member)
    ).length,
  };

  const expiryStatCards = [
    {
      label: 'Expired Members',
      value: stats.expired,
      filter: 'expired' as ExpiryFilter,
      icon: AlertTriangle,
    },
    {
      label: 'Expiring Today',
      value: stats.today,
      filter: 'today' as ExpiryFilter,
      icon: AlertCircle,
    },
    {
      label: 'Expiring Tomorrow',
      value: stats.tomorrow,
      filter: 'tomorrow' as ExpiryFilter,
      icon: Clock,
    },
    {
      label: 'Expiring This Week',
      value: stats.week,
      filter: 'week' as ExpiryFilter,
      icon: Calendar,
    },
    {
      label: 'Expiring This Month',
      value: stats.month,
      filter: 'all' as ExpiryFilter,
      icon: Users,
    },
  ];

  const followUpStatCards = [
    {
      label: 'Followed Up Today',
      value: stats.followedUpToday,
      filter: 'today' as FollowUpFilter,
    },
    {
      label: 'Followed Up This Week',
      value: stats.followedUpThisWeek,
      filter: 'week' as FollowUpFilter,
    },
  ];

  return (
    <div className="flex flex-col h-full min-h-0 space-y-5 text-white">
      {/* Expiry statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
        {expiryStatCards.map((card) => {
          const Icon = card.icon;
          const active = filterType === card.filter;

          return (
            <button
              key={card.label}
              type="button"
              onClick={() =>
                setFilterType(
                  filterType === card.filter ? 'all' : card.filter
                )
              }
              aria-pressed={active}
              className={`
                relative overflow-hidden
                min-h-[112px]
                p-4
                text-left
                rounded-xl
                border
                transition-all duration-200
                ${
                  active
                    ? 'bg-[#D4D4D8]/10 border-[#D4D4D8]/60 shadow-[0_0_20px_rgba(255,255,255,0.08)]'
                    : 'bg-[#111114] border-[#29292F] hover:border-[#D4D4D8]/40 hover:bg-[#151518]'
                }
              `}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                  {card.label}
                </span>
                <Icon
                  size={17}
                  className={active ? 'text-[#E5E5E5]' : 'text-[#71717A]'}
                />
              </div>

              <p className="text-2xl sm:text-3xl font-bold tabular-nums text-white">
                {card.value}
              </p>

              {active && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D4D4D8]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Follow-up statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {followUpStatCards.map((card) => {
          const active = followUpFilter === card.filter;

          return (
            <button
              key={card.label}
              type="button"
              onClick={() =>
                setFollowUpFilter(
                  followUpFilter === card.filter ? 'all' : card.filter
                )
              }
              aria-pressed={active}
              className={`
                min-h-[88px]
                flex items-center justify-between gap-4
                px-5 py-4
                rounded-xl
                border
                text-left
                transition-all duration-200
                ${
                  active
                    ? 'bg-[#D4D4D8]/10 border-[#D4D4D8]/60'
                    : 'bg-[#111114] border-[#29292F] hover:border-[#D4D4D8]/40'
                }
              `}
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                  {card.label}
                </p>
                <p className="text-2xl font-bold text-white mt-1 tabular-nums">
                  {card.value}
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-[#19191D] border border-[#29292F] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-[#D4D4D8]" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#71717A] pointer-events-none" />

        <input
          type="text"
          placeholder="Search by name, phone, plan, or branch..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="
            w-full min-h-[48px]
            bg-[#111114]
            text-white
            pl-12 pr-4 py-3
            rounded-xl
            border border-[#29292F]
            placeholder:text-[#71717A]
            outline-none
            focus:border-[#D4D4D8]
            focus:ring-2 focus:ring-[#D4D4D8]/15
            transition-all
          "
        />
      </div>

      {/* Active filter indicator */}
      {(filterType !== 'all' || followUpFilter !== 'all' || searchQuery) && (
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={14} className="text-[#71717A]" />

          {filterType !== 'all' && (
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4D4D8]/10 border border-[#D4D4D8]/20 text-xs text-[#E5E5E5]"
            >
              {filterType === 'expired'
                ? 'Expired'
                : filterType === 'today'
                  ? 'Expiring Today'
                  : filterType === 'tomorrow'
                    ? 'Expiring Tomorrow'
                    : 'Expiring This Week'}
              <X size={12} />
            </button>
          )}

          {followUpFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setFollowUpFilter('all')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#27272A] border border-[#3F3F46] text-xs text-[#D4D4D8]"
            >
              Followed Up {followUpFilter === 'today' ? 'Today' : 'This Week'}
              <X size={12} />
            </button>
          )}

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#27272A] border border-[#3F3F46] text-xs text-[#D4D4D8]"
            >
              Search: {searchQuery}
              <X size={12} />
            </button>
          )}
        </div>
      )}

      {/* Members table */}
      <div className="flex-1 min-h-0 bg-[#111114] rounded-2xl border border-[#29292F] overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto">
          <table className="w-full min-w-[1250px] border-collapse">
            <thead className="sticky top-0 z-10 bg-[#19191D]">
              <tr className="border-b border-[#29292F]">
                {[
                  'Member',
                  'Phone',
                  'Email',
                  'Gender',
                  'Branch',
                  'Plan',
                  'Expiry Date',
                  'Status',
                  'Followed Up',
                  'Notes',
                  'History',
                  'Actions',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="text-left py-4 px-4 text-[10px] font-bold text-[#71717A] uppercase tracking-wider whitespace-nowrap"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={12} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 rounded-full border-2 border-[#29292F] border-t-[#D4D4D8] animate-spin" />
                      <span className="text-sm text-[#71717A]">
                        Loading members...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={12} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <AlertTriangle className="w-7 h-7 text-[#E5E5E5]" />
                      <span className="text-sm text-[#E5E5E5]">{error}</span>
                      <button
                        type="button"
                        onClick={fetchExpiringMembers}
                        className="text-xs font-semibold text-[#050505] bg-white hover:bg-[#E5E5E5] px-4 py-2 rounded-lg"
                      >
                        Try Again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : paginatedMembers.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#19191D] border border-[#29292F] flex items-center justify-center">
                        <UserCheck className="w-6 h-6 text-[#71717A]" />
                      </div>
                      <p className="text-sm font-semibold text-white">
                        No Expiring Members Found
                      </p>
                      <p className="text-xs text-[#71717A]">
                        Try adjusting your search or filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedMembers.map((member) => {
                  const daysRemaining = calculateDaysRemaining(member.expiryDate);

                  const latestFollowUp =
                    member.followUpHistory && member.followUpHistory.length > 0
                      ? [...member.followUpHistory].sort(
                          (a, b) =>
                            new Date(b.createdAt).getTime() -
                            new Date(a.createdAt).getTime()
                        )[0]
                      : null;

                  return (
                    <tr
                      key={member.userId}
                      className="border-b border-[#29292F] last:border-0 hover:bg-[#19191D]/70 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-[#19191D] border border-[#29292F] flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold text-[#D4D4D8]">
                              {member.memberName?.charAt(0)?.toUpperCase() || 'M'}
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-white whitespace-nowrap">
                            {member.memberName}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-sm text-[#D4D4D8] whitespace-nowrap">
                        {member.phone}
                      </td>

                      <td className="py-4 px-4 text-sm text-[#A1A1AA]">
                        {member.email || '-'}
                      </td>

                      <td className="py-4 px-4 text-sm text-[#A1A1AA]">
                        {member.gender}
                      </td>

                      <td className="py-4 px-4 text-sm text-[#A1A1AA] whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <MapPin size={14} className="text-[#D4D4D8] shrink-0" />
                          {member.branchName}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-sm text-[#D4D4D8] whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-[#71717A] shrink-0" />
                          {member.planName}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-sm text-[#D4D4D8] whitespace-nowrap">
                        {formatDate(member.expiryDate)}
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-md border text-[10px] font-bold whitespace-nowrap ${getDaysRemainingColor(daysRemaining)}`}
                        >
                          {getDaysRemainingText(daysRemaining)}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-sm text-[#A1A1AA] whitespace-nowrap">
                        {latestFollowUp
                          ? formatDate(latestFollowUp.followedUpDate)
                          : '-'}
                      </td>

                      <td className="py-4 px-4 text-sm text-[#A1A1AA] max-w-[180px]">
                        {latestFollowUp?.notes ? (
                          <div
                            className="truncate"
                            title={latestFollowUp.notes}
                          >
                            {latestFollowUp.notes}
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedHistory(member.followUpHistory || []);
                            setSelectedMemberName(member.memberName);
                            setHistoryModalOpen(true);
                          }}
                          className={`
                            min-h-[36px]
                            inline-flex items-center gap-2
                            px-3 py-2
                            rounded-lg
                            border
                            text-xs font-semibold
                            transition-colors
                            ${
                              member.followUpHistory?.length
                                ? 'bg-[#D4D4D8]/10 border-[#D4D4D8]/30 text-[#E5E5E5] hover:bg-[#D4D4D8]/20'
                                : 'bg-[#19191D] border-[#29292F] text-[#71717A] hover:text-white'
                            }
                          `}
                          title={
                            member.followUpHistory?.length
                              ? `${member.followUpHistory.length} follow-up record(s)`
                              : 'No history'
                          }
                        >
                          <History size={14} />
                          {member.followUpHistory?.length || 0}
                        </button>
                      </td>

                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => handleUpdateClick(member.userId)}
                          className="
                            min-h-[36px]
                            inline-flex items-center gap-2
                            px-3 py-2
                            rounded-lg
                            bg-white
                            hover:bg-[#E5E5E5]
                            text-[#050505]
                            text-xs font-bold
                            transition-colors
                            whitespace-nowrap
                          "
                          title="Record follow-up"
                        >
                          <Edit2 size={14} />
                          Update
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!isLoading && !error && sortedMembers.length > 0 && (
          <div className="shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-4 border-t border-[#29292F] bg-[#0B0B0D]">
            <p className="text-xs text-[#71717A] text-center sm:text-left">
              Showing{' '}
              {currentPage * MEMBERS_PER_PAGE + 1} to{' '}
              {Math.min(
                (currentPage + 1) * MEMBERS_PER_PAGE,
                sortedMembers.length
              )}{' '}
              of {sortedMembers.length} members
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.max(0, prev - 1))
                }
                disabled={currentPage === 0}
                aria-label="Previous page"
                className="
                  w-9 h-9 flex items-center justify-center
                  rounded-lg
                  bg-[#19191D] border border-[#29292F]
                  text-[#D4D4D8]
                  hover:border-[#D4D4D8]/50 hover:text-white
                  disabled:opacity-30 disabled:cursor-not-allowed
                  transition-colors
                "
              >
                <ChevronLeft size={18} />
              </button>

              <span className="text-xs font-semibold text-[#D4D4D8] min-w-[90px] text-center">
                Page {currentPage + 1} of {totalPages || 1}
              </span>

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(totalPages - 1, prev + 1)
                  )
                }
                disabled={currentPage >= totalPages - 1}
                aria-label="Next page"
                className="
                  w-9 h-9 flex items-center justify-center
                  rounded-lg
                  bg-[#19191D] border border-[#29292F]
                  text-[#D4D4D8]
                  hover:border-[#D4D4D8]/50 hover:text-white
                  disabled:opacity-30 disabled:cursor-not-allowed
                  transition-colors
                "
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Record follow-up modal */}
      {editingUserId !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) {
              handleCancelEdit();
            }
          }}
        >
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-[#111114] border border-[#29292F] rounded-2xl shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-6 py-5 bg-[#111114] border-b border-[#29292F]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4D4D8] mb-1">
                  ALPHA FITNESS
                </p>
                <h3 className="text-lg font-bold text-white">
                  Record Follow-up
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isSaving}
                aria-label="Close modal"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#19191D] disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-2">
                  Follow-up Date <span className="text-[#E5E5E5]">*</span>
                </label>

                <input
                  type="date"
                  value={followedUpDate}
                  onChange={(e) => setFollowedUpDate(e.target.value)}
                  className="
                    w-full min-h-[46px]
                    bg-[#0B0B0D]
                    text-white
                    px-4 py-3
                    rounded-xl
                    border border-[#29292F]
                    outline-none
                    focus:border-[#D4D4D8]
                    focus:ring-2 focus:ring-[#D4D4D8]/15
                    [color-scheme:dark]
                  "
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-2">
                  Notes
                  <span className="text-[#71717A] font-normal ml-2">
                    Optional
                  </span>
                </label>

                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about the follow-up..."
                  rows={4}
                  className="
                    w-full
                    bg-[#0B0B0D]
                    text-white
                    px-4 py-3
                    rounded-xl
                    border border-[#29292F]
                    placeholder:text-[#71717A]
                    outline-none
                    focus:border-[#D4D4D8]
                    focus:ring-2 focus:ring-[#D4D4D8]/15
                    resize-none
                  "
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3 px-5 sm:px-6 py-5 border-t border-[#29292F]">
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isSaving}
                className="
                  flex-1 min-h-[44px]
                  px-4 py-3
                  bg-[#19191D]
                  hover:bg-[#27272A]
                  border border-[#29292F]
                  text-[#D4D4D8]
                  rounded-xl
                  text-sm font-semibold
                  disabled:opacity-40
                  transition-colors
                "
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleSaveFollowUp(editingUserId)}
                disabled={isSaving || !followedUpDate}
                title={!followedUpDate ? 'Please select a follow-up date' : ''}
                className="
                  flex-1 min-h-[44px]
                  flex items-center justify-center gap-2
                  px-4 py-3
                  bg-white
                  hover:bg-[#E5E5E5]
                  text-[#050505]
                  rounded-xl
                  text-sm font-bold
                  disabled:bg-[#27272A]
                  disabled:text-[#71717A]
                  disabled:cursor-not-allowed
                  transition-colors
                "
              >
                {isSaving ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Follow-up
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Follow-up history modal */}
      {historyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setHistoryModalOpen(false);
            }
          }}
        >
          <div className="w-full max-w-3xl max-h-[90vh] bg-[#0B0B0D] border border-[#29292F] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* History header */}
            <div className="shrink-0 flex items-center justify-between gap-4 px-5 sm:px-6 py-5 bg-[#111114] border-b border-[#29292F]">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4D4D8] mb-1">
                  MEMBER RECORDS
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  Follow-up History
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1 truncate">
                  {selectedMemberName} · {selectedHistory.length} record(s)
                </p>
              </div>

              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                aria-label="Close history"
                className="w-9 h-9 shrink-0 flex items-center justify-center rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#19191D] transition-colors"
              >
                <X size={19} />
              </button>
            </div>

            {/* History content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {selectedHistory.length === 0 ? (
                <div className="text-center py-12 sm:py-16">
                  <div className="w-16 h-16 rounded-2xl bg-[#19191D] border border-[#29292F] flex items-center justify-center mx-auto mb-4">
                    <History className="w-8 h-8 text-[#71717A]" />
                  </div>

                  <p className="text-base font-semibold text-white">
                    No Follow-up History
                  </p>

                  <p className="text-sm text-[#71717A] mt-2">
                    Records will appear here once follow-ups are logged.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[...selectedHistory]
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    )
                    .map((record, index) => (
                      <div
                        key={record.id}
                        className="
                          relative
                          bg-[#111114]
                          border border-[#29292F]
                          hover:border-[#D4D4D8]/30
                          rounded-xl
                          p-4 sm:p-5
                          transition-colors
                        "
                      >
                        <div className="flex items-start gap-3 sm:gap-4">
                          <div className="w-9 h-9 shrink-0 rounded-lg bg-[#D4D4D8]/10 border border-[#D4D4D8]/20 flex items-center justify-center">
                            <span className="text-sm font-bold text-[#E5E5E5]">
                              {selectedHistory.length - index}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                              <div>
                                <div className="flex items-center gap-2">
                                  <Calendar size={15} className="text-[#D4D4D8]" />
                                  <p className="text-sm font-bold text-white">
                                    {formatDate(record.followedUpDate)}
                                  </p>
                                </div>
                                <p className="text-[10px] uppercase tracking-wider text-[#71717A] mt-1">
                                  Follow-up Date
                                </p>
                              </div>
                            </div>

                            <div>
                              <p className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider mb-2">
                                Notes
                              </p>

                              <div className="bg-[#0B0B0D] border border-[#29292F] rounded-lg p-3 sm:p-4">
                                {record.notes ? (
                                  <p className="text-sm text-[#D4D4D8] leading-relaxed whitespace-pre-wrap break-words">
                                    {record.notes}
                                  </p>
                                ) : (
                                  <p className="text-sm italic text-[#71717A]">
                                    No notes provided
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-[#29292F]">
                              <CheckCircle2
                                size={13}
                                className="text-[#D4D4D8]"
                              />
                              <span className="text-[11px] text-[#71717A]">
                                Recorded:{' '}
                                {new Date(record.createdAt).toLocaleString(
                                  'en-IN',
                                  {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* History footer */}
            <div className="shrink-0 p-4 sm:px-6 border-t border-[#29292F] bg-[#111114]">
              <button
                type="button"
                onClick={() => setHistoryModalOpen(false)}
                className="
                  w-full min-h-[44px]
                  px-4 py-3
                  bg-[#19191D]
                  hover:bg-[#27272A]
                  border border-[#29292F]
                  text-white
                  rounded-xl
                  text-sm font-semibold
                  transition-colors
                "
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast
        message={toastMessage}
        type={toastType}
        isVisible={toastVisible}
        onClose={() => setToastVisible(false)}
      />
    </div>
  );
};

export default ExpiringMembers;
