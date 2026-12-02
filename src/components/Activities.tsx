
import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  ArrowLeft,
  UserPlus,
  CreditCard,
  Calendar,
  Users,
  Briefcase,
  Award,
  ChevronDown,
  Activity,
} from 'lucide-react';
import { buildApiUrl, createFetchOptions } from '../utils/apiConfig';

interface Activity {
  id: number;
  type: string;
  description: string;
  createdAt: string;
  createdBy: number;
  createdByName: string;
}

interface ActivitiesProps {
  onBack: () => void;
}

const ITEMS_PER_PAGE = 5;

const Activities: React.FC<ActivitiesProps> = ({ onBack }) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([]);
  const [displayedActivities, setDisplayedActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [page, setPage] = useState(1);

  const activityTypes = [
    'ALL',
    'MEMBER',
    'PAYMENT',
    'CLASS',
    'STAFF',
    'SUBSCRIPTION',
    'TRAINER',
  ];

  // Fetch activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(
          buildApiUrl('/api/activities'),
          createFetchOptions()
        );

        if (response.ok) {
          const data = await response.json();
          const activityData: Activity[] = data.activities || [];

          setActivities(activityData);
          setFilteredActivities(activityData);
          setDisplayedActivities(
            activityData.slice(0, ITEMS_PER_PAGE)
          );
        } else {
          const errorData = await response.json();
          setError(
            errorData.message || 'Failed to load activities'
          );
        }
      } catch (error) {
        console.error('Error fetching activities:', error);
        setError(
          'Failed to load activities. Please check your connection.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities();
  }, []);

  // Filter activities
  useEffect(() => {
    let result = activities;

    if (filterType !== 'ALL') {
      result = result.filter(
        (activity) => activity.type === filterType
      );
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();

      result = result.filter(
        (activity) =>
          activity.description.toLowerCase().includes(term) ||
          activity.createdByName.toLowerCase().includes(term)
      );
    }

    setFilteredActivities(result);
    setPage(1);
    setDisplayedActivities(result.slice(0, ITEMS_PER_PAGE));
  }, [activities, searchTerm, filterType]);

  // Load more activities
  const loadMoreActivities = useCallback(() => {
    setLoadingMore(true);

    const nextPage = page + 1;

    setTimeout(() => {
      const nextItems = filteredActivities.slice(
        0,
        nextPage * ITEMS_PER_PAGE
      );

      setDisplayedActivities(nextItems);
      setPage(nextPage);
      setLoadingMore(false);
    }, 500);
  }, [filteredActivities, page]);

  // Activity type indicator — monochrome shades
  const getActivityTypeColor = (type: string) => {
    switch (type) {
      case 'MEMBER':
        return 'bg-[#F43F5E]';
      case 'SUBSCRIPTION':
        return 'bg-[#FB7185]';
      case 'CLASS':
        return 'bg-[#E11D48]';
      case 'STAFF':
        return 'bg-[#BE123C]';
      case 'PAYMENT':
        return 'bg-[#F43F5E]';
      case 'TRAINER':
        return 'bg-[#9F1239]';
      default:
        return 'bg-[#52525B]';
    }
  };

  // Activity type badge — monochrome shades
  const getActivityTypeBgColor = (type: string) => {
    switch (type) {
      case 'MEMBER':
        return 'bg-[#E11D48]/10 text-white border-white/25';
      case 'SUBSCRIPTION':
        return 'bg-[#D4D4D8]/10 text-[#E5E5E5] border-[#D4D4D8]/25';
      case 'CLASS':
        return 'bg-[#A1A1AA]/10 text-[#E4E4E7] border-[#A1A1AA]/25';
      case 'STAFF':
        return 'bg-[#71717A]/10 text-[#E4E4E7] border-[#71717A]/20';
      case 'PAYMENT':
        return 'bg-[#E5E5E5]/10 text-[#F4F4F5] border-[#E5E5E5]/25';
      case 'TRAINER':
        return 'bg-[#BFBFC4]/10 text-[#E5E5E5] border-[#BFBFC4]/25';
      default:
        return 'bg-[#27272A] text-[#A1A1AA] border-[#3F3F46]';
    }
  };

  // Activity icon
  const getActivityIcon = (type: string) => {
    const iconClass = 'w-5 h-5';

    switch (type) {
      case 'MEMBER':
        return <UserPlus className={iconClass} />;
      case 'SUBSCRIPTION':
        return <Award className={iconClass} />;
      case 'CLASS':
        return <Calendar className={iconClass} />;
      case 'STAFF':
        return <Briefcase className={iconClass} />;
      case 'PAYMENT':
        return <CreditCard className={iconClass} />;
      case 'TRAINER':
        return <Users className={iconClass} />;
      default:
        return <Activity className={iconClass} />;
    }
  };

  const formatActivityDate = (createdAt: string) => {
    const date = new Date(createdAt);

    if (isNaN(date.getTime())) return createdAt;

    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-[#080809] text-white px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Alpha Fitness activity command header */}
        <div className="mb-8 relative overflow-hidden rounded-[26px] border border-[#3A2028] bg-gradient-to-br from-[#191014] via-[#111113] to-[#0B0B0D] p-5 sm:p-7">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-[#E11D48]/15" />
          <div className="pointer-events-none absolute -right-2 -top-10 h-44 w-44 rounded-full border border-[#E11D48]/20" />
          <div className="pointer-events-none absolute right-10 top-8 h-24 w-24 rounded-full bg-[#E11D48]/[0.08] blur-2xl" />
          <div className="relative z-10 mb-1">
          <div className="flex items-center gap-3 mb-6">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="
                w-10 h-10 flex items-center justify-center
                rounded-xl
                bg-[#111113] border border-[#30272A]
                text-[#A1A1AA]
                hover:text-white hover:border-[#A1A1AA]
                hover:bg-[#19191D]
                transition-all duration-200
                focus:outline-none focus:ring-2 focus:ring-[#E11D48]/40
              "
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div>
              <p className="text-[#F43F5E] text-[10px] sm:text-xs font-extrabold tracking-[0.3em] uppercase mb-2">
                ALPHA FITNESS
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight uppercase">
                Activity Logs
              </h1>
            </div>
          </div>

          <div className="h-px bg-gradient-to-r from-[#E11D48]/80 via-[#3A171F] to-transparent" />
          <div className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#A1A1AA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F43F5E] shadow-[0_0_10px_rgba(244,63,94,0.8)]" />
            Live operational history
          </div>
          </div>

          {/* Search and filters */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6 max-w-5xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#71717A] pointer-events-none" />

              <input
                type="text"
                placeholder="Search activities or users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="
                  w-full min-h-[48px]
                  pl-12 pr-4 py-3
                  bg-[#111113]
                  border border-[#30272A]
                  rounded-xl
                  text-sm text-white
                  placeholder:text-[#71717A]
                  outline-none
                  focus:border-[#E11D48]
                  focus:ring-2 focus:ring-[#E11D48]/15
                  transition-all
                "
              />
            </div>

            <div className="relative sm:w-64">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A1A1AA] pointer-events-none" />

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="
                  appearance-none
                  w-full min-h-[48px]
                  pl-11 pr-10 py-3
                  bg-[#111113]
                  border border-[#30272A]
                  rounded-xl
                  text-sm text-white
                  outline-none
                  cursor-pointer
                  focus:border-[#E11D48]
                  focus:ring-2 focus:ring-[#E11D48]/15
                  transition-all
                "
              >
                {activityTypes.map((type) => (
                  <option
                    key={type}
                    value={type}
                    className="bg-[#111113] text-white"
                  >
                    {type === 'ALL'
                      ? 'All Types'
                      : type.charAt(0) + type.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>

              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A] pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Activity timeline */}
        <div className="max-w-5xl mx-auto relative">
          {isLoading ? (
            <div className="flex flex-col justify-center items-center min-h-[300px] gap-4">
              <div className="w-10 h-10 rounded-full border-2 border-[#30272A] border-t-[#FB7185] animate-spin" />
              <p className="text-sm text-[#71717A]">
                Loading activity logs...
              </p>
            </div>
          ) : error ? (
            <div className="bg-[#111113] border border-[#52525B] rounded-2xl p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E11D48]/10 flex items-center justify-center shrink-0">
                  <Activity className="w-5 h-5 text-[#E5E5E5]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white mb-1">
                    Unable to load activities
                  </p>
                  <p className="text-sm text-[#A1A1AA]">{error}</p>
                </div>
              </div>
            </div>
          ) : displayedActivities.length === 0 ? (
            <div className="bg-[#111113] border border-[#30272A] rounded-2xl py-14 px-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#19191D] border border-[#30272A] flex items-center justify-center mx-auto mb-4">
                <Activity className="w-6 h-6 text-[#71717A]" />
              </div>

              <h3 className="text-white font-semibold mb-2">
                No Activities Found
              </h3>

              <p className="text-sm text-[#71717A] max-w-sm mx-auto">
                No activities match your current search or filter criteria.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop timeline center line */}
              <div className="hidden md:block absolute left-1/2 top-3 bottom-3 -translate-x-1/2 w-px bg-gradient-to-b from-white/25 via-[#29292F] to-[#29292F]" />

              <div className="space-y-5 md:space-y-7">
                {displayedActivities.map((activity, index) => {
                  const isEven = index % 2 === 0;

                  return (
                    <div
                      key={activity.id}
                      className={`
                        relative flex flex-col md:flex-row
                        items-stretch md:items-center
                        ${
                          isEven
                            ? 'md:flex-row'
                            : 'md:flex-row-reverse'
                        }
                      `}
                    >
                      {/* Activity card */}
                      <div
                        className={`
                          w-full md:w-1/2
                          ${
                            isEven
                              ? 'md:pr-10'
                              : 'md:pl-10'
                          }
                        `}
                      >
                        <div
                          className="
                            relative
                            bg-[#111113]
                            border border-[#30272A]
                            rounded-2xl
                            p-4 sm:p-5
                            hover:border-[#E11D48]/60
                            hover:bg-[#171316]
                            transition-all duration-200
                            group
                          "
                        >
                          {/* Top accent */}
                          <div className="absolute top-0 left-5 right-5 h-px bg-gradient-to-r from-transparent via-[#E11D48]/45 to-transparent" />

                          {/* Date */}
                          <div className="flex items-center gap-2 text-xs text-[#71717A] mb-3">
                            <Calendar className="w-3.5 h-3.5 text-[#E4E4E7]" />
                            <span>
                              {formatActivityDate(activity.createdAt)}
                            </span>
                          </div>

                          {/* Description and badge */}
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                            <p className="text-sm sm:text-[15px] font-semibold text-white leading-relaxed break-words min-w-0">
                              {activity.description}
                            </p>

                            <span
                              className={`
                                self-start shrink-0
                                px-2.5 py-1
                                rounded-md
                                border
                                text-[10px] font-bold
                                tracking-wider uppercase
                                ${getActivityTypeBgColor(activity.type)}
                              `}
                            >
                              {activity.type}
                            </span>
                          </div>

                          {/* Card footer */}
                          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#30272A]">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-[#19191D] border border-[#30272A] flex items-center justify-center shrink-0">
                                <Users className="w-4 h-4 text-[#A1A1AA]" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[10px] text-[#71717A] uppercase tracking-wider">
                                  Performed by
                                </p>
                                <p className="text-xs text-[#E4E4E7] font-medium truncate">
                                  {activity.createdByName}
                                </p>
                              </div>
                            </div>

                            <div
                              className={`
                                w-9 h-9 rounded-xl
                                flex items-center justify-center
                                text-white shrink-0
                                ${getActivityTypeColor(activity.type)}
                              `}
                            >
                              {getActivityIcon(activity.type)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Desktop timeline marker */}
                      <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 z-10 w-9 h-9 rounded-full bg-[#160D11] border border-[#713044] items-center justify-center">
                        <div
                          className={`
                            w-3 h-3 rounded-full
                            ${getActivityTypeColor(activity.type)}
                            shadow-[0_0_14px_rgba(225,29,72,0.35)]
                          `}
                        />
                      </div>

                      {/* Empty side */}
                      <div className="hidden md:block w-1/2" />

                      {/* Mobile timeline marker */}
                      <div className="md:hidden absolute left-0 top-5 w-2 h-2 rounded-full bg-[#E11D48] ring-4 ring-[#E11D48]/15" />
                    </div>
                  );
                })}
              </div>

              {/* Load more */}
              {displayedActivities.length < filteredActivities.length && (
                <div className="mt-9 flex justify-center">
                  <button
                    type="button"
                    onClick={loadMoreActivities}
                    disabled={loadingMore}
                    className="
                      min-h-[46px]
                      inline-flex items-center justify-center gap-2
                      px-6 py-3
                      bg-[#E11D48]
                      hover:bg-[#BE123C]
                      text-white
                      text-sm font-bold
                      uppercase tracking-wider
                      rounded-xl
                      shadow-[0_8px_24px_rgba(225,29,72,0.18)]
                      hover:shadow-[0_10px_30px_rgba(225,29,72,0.25)]
                      transition-all duration-200
                      active:scale-[0.98]
                      focus:outline-none focus:ring-2 focus:ring-[#E11D48]/40 focus:ring-offset-2 focus:ring-offset-[#080809]
                      disabled:opacity-60 disabled:cursor-not-allowed
                    "
                  >
                    {loadingMore ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-[#FB7185] animate-spin" />
                        <span>Loading...</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>Load More</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Activities;
