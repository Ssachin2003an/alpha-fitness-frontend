
import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  Users,
  ChevronRight,
} from 'lucide-react';
import { buildApiUrl, getAuthToken } from '../config';

interface ExpiringMember {
  userId: number;
  memberName: string;
  expiryDate: string;
  planName: string;
  branchName: string;
}

interface ExpiringMembersResponse {
  statusCode: number;
  message: string;
  members: ExpiringMember[];
}

interface ExpiringMembersStatsProps {
  selectedBranch: string;
  onViewAll: () => void;
}

const ExpiringMembersStats: React.FC<ExpiringMembersStatsProps> = ({
  selectedBranch,
  onViewAll,
}) => {
  const [expiringMembers, setExpiringMembers] = useState<ExpiringMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const calculateDaysRemaining = (expiryDate: string): number => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();

    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Filter members by selected branch
  const filteredMembers =
    selectedBranch === 'All Branches'
      ? expiringMembers
      : expiringMembers.filter(
          (member) => member.branchName === selectedBranch
        );

  // Calculate stats
  const expiredCount = filteredMembers.filter(
    (member) => calculateDaysRemaining(member.expiryDate) < 0
  ).length;

  const criticalCount = filteredMembers.filter((member) => {
    const days = calculateDaysRemaining(member.expiryDate);
    return days >= 0 && days <= 3;
  }).length;

  const warningCount = filteredMembers.filter((member) => {
    const days = calculateDaysRemaining(member.expiryDate);
    return days > 3 && days <= 7;
  }).length;

  const statCards = [
    {
      label: 'Expired',
      count: expiredCount,
      description: 'Membership expired',
      icon: AlertTriangle,
      accent: 'text-[#FB7185]',
      iconBackground: 'bg-[#E11D48]/12',
      border: 'border-[#E11D48]/35',
      indicator: 'bg-[#E11D48]',
    },
    {
      label: 'Critical',
      count: criticalCount,
      description: 'Expires within 3 days',
      icon: Clock,
      accent: 'text-[#F43F5E]',
      iconBackground: 'bg-[#E11D48]/12',
      border: 'border-[#E11D48]/30',
      indicator: 'bg-[#FB7185]',
    },
    {
      label: 'Warning',
      count: warningCount,
      description: 'Expires within 7 days',
      icon: Calendar,
      accent: 'text-[#FB7185]',
      iconBackground: 'bg-[#E11D48]/10',
      border: 'border-[#7F1D1D]/60',
      indicator: 'bg-[#BE123C]',
    },
  ];

  return (
    <div className="
      relative isolate overflow-hidden h-fit
      bg-[linear-gradient(145deg,#171417_0%,#101012_55%,#0B0B0D_100%)]
      border border-[#343039] border-t-2 border-t-[#E11D48]
      rounded-2xl p-4 sm:p-5 text-white
      shadow-[0_18px_48px_rgba(0,0,0,0.24)]
    ">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#E11D48]/[0.08] blur-3xl" />
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="
            w-10 h-10 shrink-0
            rounded-xl
            bg-[#E11D48]/10
            border border-[#E11D48]/30
            flex items-center justify-center
          ">
            <AlertTriangle className="w-5 h-5 text-[#FB7185]" />
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A1A1AA]">
              ALPHA / MEMBERSHIP ALERTS
            </p>
            <h3 className="text-base sm:text-lg font-bold text-white truncate">
              Expiring Members
            </h3>
          </div>
        </div>

        <div className="
          flex items-center gap-1.5
          px-2.5 py-1.5
          rounded-lg
          bg-[#19191D]
          border border-[#29292F]
          shrink-0
        ">
          <Users size={13} className="text-[#FB7185]" />
          <span className="text-xs font-semibold text-[#D4D4D8] tabular-nums">
            {isLoading ? '—' : filteredMembers.length}
          </span>
        </div>
      </div>

      <div className="h-px bg-[#29292F] mb-5" />

      {isLoading ? (
        /* Loading state */
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="
                h-[88px]
                rounded-xl
                bg-[#19191D]
                border border-[#29292F]
                p-4
                animate-pulse
              "
            >
              <div className="flex items-center justify-between">
                <div className="space-y-3 flex-1">
                  <div className="h-3 w-20 bg-[#29292F] rounded" />
                  <div className="h-5 w-12 bg-[#29292F] rounded" />
                </div>
                <div className="w-9 h-9 rounded-lg bg-[#29292F]" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        /* Error state */
        <div className="
          flex flex-col items-center
          text-center
          py-8 px-4
          rounded-xl
          bg-[#A1A1AA]/5
          border border-[#E11D48]/30
        ">
          <div className="
            w-11 h-11 rounded-xl
            bg-[#E11D48]/10
            flex items-center justify-center
            mb-3
          ">
            <AlertTriangle className="w-6 h-6 text-[#FB7185]" />
          </div>

          <p className="text-sm font-semibold text-white mb-1">
            Unable to load statistics
          </p>

          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchExpiringMembers}
            className="
              mt-4 min-h-[38px]
              px-4 py-2
              rounded-lg
              bg-white
              hover:bg-[#D4D4D8]
              text-[#050505]
              text-xs font-bold
              transition-colors
            "
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className={`
                    relative overflow-hidden
                    min-w-0
                    rounded-xl
                    p-3 sm:p-3.5
                    bg-[#0B0B0D]
                    border ${stat.border}
                    transition-all duration-300
                    hover:-translate-y-1 hover:border-[#E11D48]/45
                    hover:shadow-[0_10px_26px_rgba(225,29,72,0.08)]
                  `}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className={`
                      w-8 h-8 sm:w-9 sm:h-9
                      rounded-lg
                      ${stat.iconBackground}
                      flex items-center justify-center
                      mb-2
                    `}>
                      <Icon
                        className={`w-4 h-4 ${stat.accent}`}
                      />
                    </div>

                    <p className="text-[10px] sm:text-xs font-semibold text-[#A1A1AA] mb-1">
                      {stat.label}
                    </p>

                    <p className={`text-xl sm:text-2xl font-bold tabular-nums ${stat.accent}`}>
                      {stat.count}
                    </p>

                    <p className="hidden sm:block text-[9px] text-[#71717A] mt-1 leading-tight">
                      {stat.description}
                    </p>
                  </div>

                  <div className={`
                    absolute bottom-0 left-0 right-0
                    h-[2px] ${stat.indicator}
                  `} />
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="
            flex items-center justify-between gap-3
            px-3 py-3
            mb-4
            rounded-xl
            bg-[#19191D]
            border border-[#29292F]
          ">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A]">
                Total requiring attention
              </p>
              <p className="text-sm font-semibold text-white mt-1">
                {expiredCount + criticalCount + warningCount} members
              </p>
            </div>

            <div className="text-right">
              <p className="text-[10px] text-[#71717A]">
                Current branch
              </p>
              <p className="text-xs font-semibold text-[#D4D4D8] mt-1 max-w-[120px] truncate">
                {selectedBranch}
              </p>
            </div>
          </div>

          {/* View all */}
          <button
            type="button"
            onClick={onViewAll}
            className="
              group
              w-full min-h-[46px]
              flex items-center justify-center gap-2
              px-4 py-3
              rounded-xl
              bg-white
              hover:bg-[#D4D4D8]
              text-[#050505]
              text-sm font-bold
              transition-all duration-200
              shadow-[0_5px_18px_rgba(255,255,255,0.08)]
              hover:shadow-[0_5px_22px_rgba(255,255,255,0.12)]
              active:scale-[0.99]
              focus:outline-none focus:ring-2 focus:ring-[#E11D48]/50
            "
          >
            <AlertTriangle className="w-4 h-4" />
            <span>View All Members</span>
            <ChevronRight className="w-4 h-4 ml-auto transition-transform group-hover:translate-x-1" />
          </button>
        </>
      )}
    </div>
  );
};

export default ExpiringMembersStats;
