import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CreditCard,
  Package,
  BarChart3,
  Settings as SettingsIcon,
  LogOut,
  X,
  Menu,
  MapPin,
  ChevronDown,
  User,
  Lock,
  HelpCircle
} from 'lucide-react';
import { FiSidebar } from "react-icons/fi";
import logoImage from './components/Images/alpha-fitness-logo2.png';
import Login from './components/Login';
import DeveloperLogin from './components/DeveloperLogin';
import DeveloperSignup from './components/DeveloperSignup';
import Dashboard from './components/Dashboard';
import GymUsers from './components/GymUsers';
import Trainers from './components/Trainers';
import Payments from './components/Payments';
import Subscriptions from './components/Subscriptions';
import Reports from './components/Reports';
import AppSettings from './components/Settings';
import { fetchBranches as apiFetchBranches, fetchBranchesSimple as apiFetchBranchesSimple, removeAuthToken, isAuthenticated as checkAuthentication, subscribeToBranchRefresh, logout, fetchCurrentUser } from './utils/apiConfig';
import Toast from './components/ui/Toast';
import ProfileModal from './components/ProfileModal';
import ChangePasswordModal from './components/ChangePasswordModal';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const menuItems = [
  {
    section: 'Main Menu',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'users', label: 'Gym Users', icon: Users },
      { id: 'trainers', label: 'Trainers / Staff', icon: UserCheck },
    ]
  },
  {
    section: 'Business',
    items: [
      { id: 'payments', label: 'Payments & Billing', icon: CreditCard },
      { id: 'subscriptions', label: 'Subscription Plans', icon: Package },
      { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    ]
  },
  {
    section: 'System',
    items: [
      { id: 'settings', label: 'Settings', icon: SettingsIcon },
    ]
  }
];


function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true); // Desktop: expanded/collapsed
  const [mobileNavOpen, setMobileNavOpen] = useState(false); // Mobile/tablet: drawer
  const [selectedBranch, setSelectedBranch] = useState('All Branches');
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [tenantStatus, setTenantStatus] = useState<
    'checking' | 'active' | 'suspended'
  >('checking');
  const [currentUser, setCurrentUser] = useState<{
    id?: number;
    fullName?: string;
    email?: string;
    name?: string;
    phone?: string;
    role?: string;
    roleTitle?: string;
    branchName?: string;
    branchId?: number;
    isDeveloper?: boolean;
    gender?: string;
    dateOfBirth?: string;
    createdDate?: string;
    dob?: string;
    joinDate?: string;
  } | null>(null);

  // Pre-processed user data for the profile modal to avoid calculations during render
  const [profileData, setProfileData] = useState({
    id: 0,
    fullName: '',
    gender: '-',
    email: '-',
    phone: '-',
    role: '-',
    roleTitle: '-',
    branchName: '-',
    branchId: 0,
    joinDate: '',
    dob: '',
    createdDate: '',
    dateOfBirth: '',
  });
  const [branches, setBranches] = useState<{ id: number, name: string }[]>([]);
  const [accessiblePaymentBranches, setAccessiblePaymentBranches] = useState<string[]>([]);
  const [accessibleSubscriptionBranches, setAccessibleSubscriptionBranches] = useState<string[]>([]);
  const [accessibleUsersBranches, setAccessibleUsersBranches] = useState<string[]>([]);
  const [accessibleTrainersBranches, setAccessibleTrainersBranches] = useState<string[]>([]);
  const [accessDeniedComponents, setAccessDeniedComponents] = useState<Set<string>>(new Set());
  const [isLoadingBranches, setIsLoadingBranches] = useState(false);
  const [dashboardHasSingleBranch, setDashboardHasSingleBranch] = useState(false);
  const [usersHasSingleBranch, setUsersHasSingleBranch] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // State for enquiry data to pre-fill in GymUsers add member modal
  const [enquiryDataForMember, setEnquiryDataForMember] = useState<{
    name: string;
    phone: string;
    email: string;
    branchId: number;
    branchName: string;
    subscriptionId: number;
  } | null>(null);

  // State for non-member data to pre-fill in GymUsers add member modal
  const [nonMemberDataForMember, setNonMemberDataForMember] = useState<{
    fullName: string;
    phone: string;
    email: string;
    dob: string | null;
    gender: string | null;
  } | null>(null);
  const [toast, setToast] = useState<{
    isVisible: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({
    isVisible: false,
    message: '',
    type: 'success'
  });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Detect tenant suspension globally and monitor reactivation.
  useEffect(() => {
    const originalFetch = window.fetch.bind(window);

    window.fetch = async (...args) => {
      const response = await originalFetch(...args);

      if (response.status === 423) {
        setTenantStatus('suspended');
      }

      return response;
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // Check tenant status immediately and every 15 seconds.
  useEffect(() => {
    let isMounted = true;

    const checkTenantStatus = async () => {
      try {
        const response = await fetch('/api/tenant/status', {
          method: 'POST',
          credentials: 'include'
        });

        if (!isMounted) return;

        if (response.status === 423) {
          setTenantStatus('suspended');
          return;
        }

        if (response.ok) {
          setTenantStatus('active');
        }
      } catch (error) {
        console.error('Tenant status check failed:', error);
      }
    };

    checkTenantStatus();

    const interval = window.setInterval(
      checkTenantStatus,
      15000
    );

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  // Close the dropdowns when clicking/tapping outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowBranchDropdown(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // Escape closes drawer and dropdowns
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileNavOpen(false);
        setShowBranchDropdown(false);
        setShowProfileDropdown(false);
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  // Lock background scroll while the mobile drawer is open
  useEffect(() => {
    document.body.classList.toggle('no-scroll', mobileNavOpen);
    return () => document.body.classList.remove('no-scroll');
  }, [mobileNavOpen]);

  // Close drawer when viewport grows to desktop
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileNavOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Function to fetch branches from API
  const fetchBranches = async () => {
    console.log('App.tsx: Fetching branches for navbar dropdown using simple endpoint...');
    setIsLoadingBranches(true);
    try {
      const data = await apiFetchBranchesSimple();

      // Check for a 404 "No branches found" response, which we'll treat silently
      if (data.statusCode === 404 && data.message && data.message.toLowerCase().includes('no branches found')) {
        console.log('App.tsx: No branches found. Setting empty array.');
        setBranches([]);
      } else if (data.statusCode === 200 && Array.isArray(data.branches)) {
        // Only keep branches with isActive true and map to id and name
        const formattedBranches = data.branches
          .filter((branch: { id: number, name: string, address?: string, isActive?: boolean }) => branch.isActive)
          .map((branch: { id: number, name: string, address?: string, isActive?: boolean }) => ({
            id: branch.id,
            name: branch.name
          }));
        setBranches(formattedBranches);
        console.log('App.tsx: Branches fetched successfully for navbar:', formattedBranches);

        // Auto-select the single branch if there's only one available
        if (formattedBranches.length === 1 && selectedBranch === 'All Branches') {
          setSelectedBranch(formattedBranches[0].name);
          console.log('App.tsx: Auto-selected single branch:', formattedBranches[0].name);
        }
      } else {
        console.error('App.tsx: Failed to fetch branches:', data.message);
      }
    } catch (error) {
      // Check if this is a 404 "No branches found" error that we want to handle silently
      const errorMessage = error?.toString() || '';
      if (!(errorMessage.includes('404') && errorMessage.toLowerCase().includes('branches'))) {
        console.error('App.tsx: Error fetching branches:', error);
      } else {
        console.log('App.tsx: No branches found (404 error). Setting empty array.');
        setBranches([]);
      }
    } finally {
      setIsLoadingBranches(false);
    }
  };

  // Handler for when accessible payment branches change
  const handleAccessibleBranchesChange = (accessibleBranches: string[]) => {
    setAccessiblePaymentBranches(accessibleBranches);

    // If we're on payments page and current selected branch is not accessible, 
    // auto-select the first accessible branch or "All Branches"
    if (activeMenu === 'payments' && accessibleBranches.length > 0) {
      if (selectedBranch !== 'All Branches' && !accessibleBranches.includes(selectedBranch)) {
        // If only one accessible branch, select it; otherwise, default to "All Branches"
        if (accessibleBranches.length === 1) {
          setSelectedBranch(accessibleBranches[0]);
        } else {
          setSelectedBranch('All Branches');
        }
      }
    }
  };

  // Handler for when accessible subscription branches change
  const handleAccessibleSubscriptionBranchesChange = (accessibleBranches: string[]) => {
    setAccessibleSubscriptionBranches(accessibleBranches);

    // If we're on subscriptions page and current selected branch is not accessible, 
    // auto-select the first accessible branch or "All Branches"
    if (activeMenu === 'subscriptions' && accessibleBranches.length > 0) {
      if (selectedBranch !== 'All Branches' && !accessibleBranches.includes(selectedBranch)) {
        // If only one accessible branch, select it; otherwise, default to "All Branches"
        if (accessibleBranches.length === 1) {
          setSelectedBranch(accessibleBranches[0]);
        } else {
          setSelectedBranch('All Branches');
        }
      }
    }
  };

  // Handler for when accessible users branches change
  const handleAccessibleUsersBranchesChange = (accessibleBranches: string[]) => {
    console.log('Users accessible branches changed:', accessibleBranches);
    setAccessibleUsersBranches(accessibleBranches);
    // Update single branch state for hiding dropdown
    setUsersHasSingleBranch(accessibleBranches.length === 1);
    // Auto-select single branch if available
    if (accessibleBranches.length === 1 && selectedBranch === 'All Branches') {
      setSelectedBranch(accessibleBranches[0]);
      console.log('App.tsx: Auto-selected single branch from users data:', accessibleBranches[0]);
    }
  };

  // Handler for when accessible trainers branches change
  const handleAccessibleTrainersBranchesChange = (accessibleBranches: string[]) => {
    console.log('Trainers accessible branches changed:', accessibleBranches);
    setAccessibleTrainersBranches(accessibleBranches);
    // No auto-selection logic - users can freely choose any branch or "All Branches"
  };

  // Handler for tracking access denied status
  const handleAccessDeniedChange = (componentName: string, isAccessDenied: boolean) => {
    setAccessDeniedComponents(prev => {
      const newSet = new Set(prev);
      if (isAccessDenied) {
        newSet.add(componentName);
      } else {
        newSet.delete(componentName);
      }
      return newSet;
    });
  };

  // Handler for when dashboard detects only one branch
  const handleSingleBranchDetected = (branchName: string) => {
    console.log('App.tsx: Single branch detected from dashboard API:', branchName);
    if (selectedBranch === 'All Branches') {
      setSelectedBranch(branchName);
      console.log('App.tsx: Auto-selected single branch from dashboard stats:', branchName);
    }
  };

  // Handler for dashboard branch count changes
  const handleDashboardBranchCountChange = (hasSingleBranch: boolean) => {
    setDashboardHasSingleBranch(hasSingleBranch);
    console.log('App.tsx: Dashboard branch count changed, single branch:', hasSingleBranch);
  };

  // Handler for navigating to GymUsers with enquiry data to register as member
  const handleEnquiryToMember = (enquiryData: {
    name: string;
    phone: string;
    email: string;
    branchId: number;
    branchName: string;
    subscriptionId: number;
  }) => {
    setEnquiryDataForMember(enquiryData);
    setActiveMenu('users');
  };

  // Handler to clear enquiry data after modal is closed or success
  const handleClearEnquiryData = () => {
    setEnquiryDataForMember(null);
  };

  // Handler for navigating to GymUsers with non-member data to register as member
  const handleNonMemberToMember = (nonMemberData: {
    fullName: string;
    phone: string;
    email: string;
    dob: string | null;
    gender: string | null;
  }) => {
    setNonMemberDataForMember(nonMemberData);
    setActiveMenu('users');
  };

  // Handler to clear non-member data after modal is closed or success
  const handleClearNonMemberData = () => {
    setNonMemberDataForMember(null);
  };

  // Check if we're on the developer login path
  const isDeveloperLoginPath = window.location.pathname === '/developer/login';

  // Check for saved authentication state on component mount
  useEffect(() => {
    // Check for existing token
    if (checkAuthentication()) {
      setIsAuthenticated(true);
      // Try to restore user from localStorage
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }
      fetchBranches(); // Fetch branches when authenticated
    }
  }, []);

  // Update profile data whenever currentUser changes
  useEffect(() => {
    if (currentUser) {
      // Try to get extra fields from localStorage user if not present in currentUser
      let localUser: any = {};
      try {
        localUser = JSON.parse(localStorage.getItem('user') || '{}');
      } catch { }

      setProfileData({
        id: currentUser?.id || localUser.id || 0,
        fullName: currentUser?.fullName || currentUser?.name || localUser.fullName || localUser.name || '',
        gender: currentUser?.gender || localUser.gender || '-',
        email: localUser.email || currentUser?.email || '-', // Prioritize email from localStorage to get original value
        phone: currentUser?.phone || localUser.phone || '-',
        role: currentUser?.role || localUser.role || '-',
        roleTitle: currentUser?.role || localUser.role || '-',
        branchName: currentUser?.branchName || localUser.branchName || '-',
        branchId: currentUser?.branchId || localUser.branchId || 0,
        joinDate: currentUser?.createdDate || localUser.createdDate || '',
        dob: currentUser?.dateOfBirth || currentUser?.dob || localUser.dateOfBirth || localUser.dob || '',
        createdDate: currentUser?.createdDate || localUser.createdDate || '',
        dateOfBirth: currentUser?.dateOfBirth || localUser.dateOfBirth || currentUser?.dob || localUser.dob || '',
      });
    }
  }, [currentUser]);

  // Subscribe to branch refresh notifications from Settings component
  useEffect(() => {
    if (isAuthenticated) {
      const unsubscribe = subscribeToBranchRefresh(() => {
        console.log('Branch refresh notification received in App component (navbar)');
        // Refresh branches in navbar dropdown when notification is received
        fetchBranches();
      });

      // Cleanup subscription on component unmount or when authentication changes
      return unsubscribe;
    }
  }, [isAuthenticated]);

  // Handle auto-selection of branch when switching to pages with restricted access
  useEffect(() => {
    if (activeMenu === 'payments' && accessiblePaymentBranches.length === 1) {
      // If user only has access to one branch, auto-select it
      const accessibleBranch = accessiblePaymentBranches[0];
      if (selectedBranch !== accessibleBranch) {
        setSelectedBranch(accessibleBranch);
      }
    } else if (activeMenu === 'subscriptions' && accessibleSubscriptionBranches.length === 1) {
      // If user only has access to one branch, auto-select it
      const accessibleBranch = accessibleSubscriptionBranches[0];
      if (selectedBranch !== accessibleBranch) {
        setSelectedBranch(accessibleBranch);
      }
    }
    // Removed auto-selection for users, trainers, and classes to prevent flickering
    // Users can freely select "All Branches" or any specific branch
  }, [activeMenu, accessiblePaymentBranches, accessibleSubscriptionBranches, selectedBranch]);

  const handleLogin = (phone: string, _token: string) => {
    console.log('App handleLogin called with:', { phone, token: _token });

    // Get user data from localStorage (stored during login)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      const user = {
        ...userData,
        name: userData.fullName || phone, // Fallback to phone if fullName not available
        email: userData.email || phone, // Use actual email if available, fallback to phone for backward compatibility
        // Map API response fields to our state
        dateOfBirth: userData.dateOfBirth || userData.dob,
        createdDate: userData.createdDate || userData.joinDate,
        dob: userData.dateOfBirth || userData.dob,
        joinDate: userData.createdDate || userData.joinDate
      };
      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));

      // Pre-calculate profile data to make modal display faster
      setProfileData({
        id: user.id || 0,
        fullName: user.fullName || user.name || '',
        gender: user.gender || '-',
        email: userData.email || '-', // Use original email from userData, not the modified user object
        phone: user.phone || '-',
        role: user.role || '-',
        roleTitle: user.role || '-',
        branchName: user.branchName || '-',
        branchId: user.branchId || 0,
        joinDate: user.createdDate || user.joinDate || '',
        dob: user.dateOfBirth || user.dob || '',
        createdDate: user.createdDate || '',
        dateOfBirth: user.dateOfBirth || user.dob || '',
      });
    } else {
      // Fallback to old format if no user data in localStorage
      const user = { email: phone, name: phone };
      setCurrentUser(user);
      localStorage.setItem('currentUser', JSON.stringify(user));

      // Set basic profile data
      setProfileData({
        id: 0,
        fullName: phone,
        gender: '-',
        email: phone,
        phone: phone,
        role: '-',
        roleTitle: '-',
        branchName: '-',
        branchId: 0,
        joinDate: '',
        dob: '',
        createdDate: '',
        dateOfBirth: '',
      });
    }

    setIsAuthenticated(true);
    console.log('User authenticated, fetching branches...');
    fetchBranches(); // Fetch branches when authenticated
  };

  // Handler for developer login which accepts a userData object directly
  const handleDeveloperLogin = (userData: any) => {
    console.log('Developer login successful');
    // Map API response fields to our state format
    const user = {
      ...userData,
      dateOfBirth: userData.dateOfBirth || userData.dob,
      createdDate: userData.createdDate || userData.joinDate,
      dob: userData.dateOfBirth || userData.dob,
      joinDate: userData.createdDate || userData.joinDate
    };
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));

    // Pre-calculate profile data to make modal display faster
    setProfileData({
      id: user.id || 0,
      fullName: user.fullName || user.name || '',
      gender: user.gender || '-',
      email: user.email || '-',
      phone: user.phone || '-',
      role: user.role || '-',
      roleTitle: user.role || '-',
      branchName: user.branchName || '-',
      branchId: user.branchId || 0,
      joinDate: user.createdDate || user.joinDate || '',
      dob: user.dateOfBirth || user.dob || '',
      createdDate: user.createdDate || '',
      dateOfBirth: user.dateOfBirth || user.dob || '',
    });

    setIsAuthenticated(true);
    fetchBranches(); // Fetch branches when authenticated
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({
      isVisible: true,
      message,
      type
    });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  const handleChangePassword = async (data: { currentPassword: string, newPassword: string }) => {
    try {
      // Get user ID from currentUser or localStorage
      const userId = currentUser?.id || JSON.parse(localStorage.getItem('user') || '{}').id;

      if (!userId) {
        throw new Error('User ID not found. Please try logging in again.');
      }

      console.log('Changing password for user ID:', userId);
      console.log('Password change data:', data);

      // Get auth token
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Authentication token not found. Please try logging in again.');
      }

      // Prepare request options
      const requestOptions = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          existingPassword: data.currentPassword,
          newPassword: data.newPassword
        })
      };

      // Make API call to reset password
      const baseUrl = import.meta.env.MODE === 'development' ? '' : 'http://fitness.tigerjeshy.live';
      const response = await fetch(`${baseUrl}/api/auth/reset-password`, requestOptions);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update password');
      }

      const responseData = await response.json();
      console.log('Password change response:', responseData);

      // Show success toast with the message from the API
      showToast(responseData.message, 'success');
      setShowChangePasswordModal(false);

      // If the API response suggests logging in again, log the user out after a delay
      if (responseData.message && responseData.message.toLowerCase().includes('login again')) {
        setTimeout(() => {
          handleLogout();
        }, 3000);
      }
    } catch (error: any) {
      console.error('Error changing password:', error);
      throw new Error(error.message || 'Failed to update password. Please try again.');
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      console.log('Logging out user');
      const response = await logout();

      if (response.success) {
        showToast(response.message || 'Logged out successfully', 'success');
      } else {
        showToast(response.message || 'Logout failed', 'error');
      }
    } catch (error) {
      console.error('Logout error:', error);
      showToast('Logout failed. Please try again.', 'error');
      // Force logout locally even if API call fails
      removeAuthToken();
      localStorage.removeItem('user');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('isDeveloper');
    } finally {
      // Always clear local state regardless of API response
      setCurrentUser(null);
      setIsAuthenticated(false);
      setActiveMenu('dashboard');
      setMobileNavOpen(false);
      setIsLoggingOut(false);
    }
  };

  const renderContent = () => {
    switch (activeMenu) {
      case 'dashboard': return <Dashboard selectedBranch={selectedBranch} onAccessDeniedChange={(isAccessDenied) => handleAccessDeniedChange('dashboard', isAccessDenied)} onSingleBranchDetected={handleSingleBranchDetected} onDashboardBranchCountChange={handleDashboardBranchCountChange} onEnquiryToMember={handleEnquiryToMember} />;
      case 'users': return <GymUsers selectedBranch={selectedBranch} onAccessibleBranchesChange={handleAccessibleUsersBranchesChange} onAccessDeniedChange={(isAccessDenied) => handleAccessDeniedChange('users', isAccessDenied)} enquiryDataForMember={enquiryDataForMember} onClearEnquiryData={handleClearEnquiryData} nonMemberDataForMember={nonMemberDataForMember} onClearNonMemberData={handleClearNonMemberData} />;
      case 'trainers': return <Trainers selectedBranch={selectedBranch} accessibleBranchesCount={accessibleTrainersBranches.length} onAccessibleBranchesChange={handleAccessibleTrainersBranchesChange} onAccessDeniedChange={(isAccessDenied) => handleAccessDeniedChange('trainers', isAccessDenied)} />;
      case 'payments': return <Payments selectedBranch={selectedBranch} onAccessibleBranchesChange={handleAccessibleBranchesChange} onAccessDeniedChange={(isAccessDenied) => handleAccessDeniedChange('payments', isAccessDenied)} />;
      case 'subscriptions': return <Subscriptions selectedBranch={selectedBranch} onAccessDeniedChange={(isAccessDenied) => handleAccessDeniedChange('subscriptions', isAccessDenied)} onAccessibleBranchesChange={handleAccessibleSubscriptionBranchesChange} />;
      case 'reports': return <Reports />;
      case 'settings': return <AppSettings />;
      default: return <Dashboard selectedBranch={selectedBranch} />;
    }
  };

  const userInitial = (currentUser?.name?.charAt(0) || currentUser?.fullName?.charAt(0) || 'A').toUpperCase();
  const userDisplayName = currentUser?.fullName || currentUser?.name || 'User';
  const activeSection = menuItems.find(s => s.items.some(i => i.id === activeMenu))?.section;
  const activeLabel = menuItems.flatMap(section => section.items).find(item => item.id === activeMenu)?.label || 'Dashboard';

  // Shared navigation (used by desktop sidebar and mobile drawer)
  const renderNav = (collapsed: boolean, layoutId: string, onNavigate?: () => void) => (
    <nav
      className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar ${collapsed ? 'px-3 py-5' : 'px-4 py-6'}`}
      aria-label="Main navigation"
    >
      {menuItems.map((group, index) => (
        <div key={index} className={collapsed ? 'mb-5' : 'mb-8'}>
          {collapsed ? (
            index > 0 && <div className="tbg-divider mb-4 mx-2" />
          ) : (
            <h4 className="eyebrow mb-3 px-3">{group.section}</h4>
          )}
          <div className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveMenu(item.id);
                    onNavigate?.();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                  className={`group relative flex w-full items-center min-h-[44px] rounded-md text-sm font-medium transition-colors duration-200
                    ${collapsed ? 'justify-center px-0' : 'gap-3 px-3 text-left'}
                    ${isActive
                      ? 'text-white bg-[linear-gradient(90deg,rgba(201,0,18,0.22),transparent)]'
                      : 'text-[var(--text-2)] hover:text-white hover:bg-white/[0.04]'}`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={layoutId}
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[var(--accent-hover)] shadow-[0_0_12px_rgba(201,0,18,0.8)]"
                      transition={{ duration: 0.3, ease: EASE }}
                    />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] flex-shrink-0 transition-all duration-200 group-hover:scale-110 ${isActive ? 'text-[var(--accent-text)]' : ''}`}
                    strokeWidth={1.75}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  // Shared user + logout block
  const renderUserBlock = (collapsed: boolean, onNavigate?: () => void) => (
    <div className={`flex-shrink-0 border-t border-[var(--border)] ${collapsed ? 'p-3' : 'p-4'}`}>
      <div className={`flex items-center ${collapsed ? 'flex-col gap-2' : 'gap-3'}`}>
        <button
          onClick={() => {
            setShowProfileModal(true);
            onNavigate?.();
          }}
          className={`flex items-center min-w-0 rounded-md hover:bg-white/[0.04] transition-colors ${collapsed ? 'justify-center w-11 h-11' : 'flex-1 gap-3 p-2 text-left'}`}
          title={collapsed ? userDisplayName : undefined}
          aria-label="Open profile"
        >
          <span className="w-9 h-9 flex-shrink-0 rounded-full bg-[image:var(--red-gradient)] text-white flex items-center justify-center text-sm font-bold">
            {userInitial}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex flex-col">
              <span className="text-sm font-semibold text-white truncate">{userDisplayName}</span>
              {currentUser?.roleTitle && (
                <span className="text-[11px] text-[var(--text-muted)] truncate">{currentUser.roleTitle}</span>
              )}
            </span>
          )}
        </button>
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="tbg-icon-btn hover:!text-[var(--accent-text)] disabled:opacity-60 disabled:cursor-not-allowed"
          title="Logout"
          aria-label="Logout"
        >
          {isLoggingOut ? <span className="tbg-spinner" /> : <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} />}
        </button>
      </div>
    </div>
  );

  const branchSelectorVisible =
    (activeMenu === 'users' || activeMenu === 'dashboard' || activeMenu === 'trainers' || activeMenu === 'payments' || activeMenu === 'subscriptions') &&
    !accessDeniedComponents.has(activeMenu) && (
      activeMenu === 'dashboard' ? (!dashboardHasSingleBranch && (branches.length > 0 || (selectedBranch && selectedBranch !== 'All Branches'))) :
        activeMenu === 'users' ? !usersHasSingleBranch : branches.length > 1
    ) &&
    !((activeMenu === 'payments' && accessiblePaymentBranches.length === 1) ||
      (activeMenu === 'subscriptions' && accessibleSubscriptionBranches.length === 1) ||
      (activeMenu === 'trainers' && accessibleTrainersBranches.length === 1));

  const branchItemClass = (selected: boolean) =>
    `block w-full min-h-[44px] px-4 py-2.5 text-sm text-left transition-colors ${selected
      ? 'bg-[rgba(201,0,18,0.12)] text-white border-l-2 border-[var(--accent)]'
      : 'text-[var(--text-2)] hover:bg-white/[0.04] hover:text-white border-l-2 border-transparent'}`;

  const profileItemClass =
    'flex items-center gap-3 w-full min-h-[44px] px-4 py-3 text-sm text-left text-[var(--text-2)] hover:bg-white/[0.04] hover:text-white transition-colors duration-200';

  return (
  <MotionConfig transition={{ type: "spring" }}>
    {tenantStatus === 'checking' ? (
      <div className="min-h-screen bg-[#0B0B0D] flex flex-col items-center justify-center">
        <img
          src={logoImage}
          alt="Alpha Fitness"
          className="h-28 w-32 object-contain mb-6"
        />
        <div className="h-8 w-8 border-2 border-[#C90012] border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 mt-4 text-sm">
          Checking website availability...
        </p>
      </div>
    ) : tenantStatus === 'suspended' ? (
      <div className="min-h-screen bg-[#0B0B0D] flex items-center justify-center px-6 py-12 relative overflow-hidden">

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,0,18,0.14),transparent_65%)]" />

        <div className="relative z-10 max-w-xl w-full text-center">

          <img
            src={logoImage}
            alt="Alpha Fitness"
            className="h-32 w-36 object-contain mx-auto mb-8"
          />

          <div className="w-20 h-20 rounded-full border border-red-600/40 bg-red-600/10 flex items-center justify-center mx-auto mb-7">
            <Lock className="w-9 h-9 text-red-500" />
          </div>

          <p className="text-red-500 uppercase tracking-[0.3em] text-xs font-semibold mb-4">
            Website temporarily unavailable
          </p>

          <h1 className="text-3xl sm:text-5xl font-bold text-white mb-5">
            Website Suspended
          </h1>

          <p className="text-gray-400 text-base sm:text-lg leading-relaxed mb-8">
            Access to Alpha Fitness has been temporarily suspended
            due to a subscription status issue.
            Please contact the gym administrator for assistance.
          </p>

          <div className="border border-red-600/30 bg-[#151517] rounded-xl p-5 mb-8">
            <div className="flex items-center justify-center gap-3 text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm font-medium">
                Waiting for website reactivation
              </span>
            </div>

            <p className="text-gray-500 text-xs mt-3">
              Access will automatically be restored once the website is enabled.
            </p>
          </div>

          <p className="text-gray-600 text-xs tracking-wide">
            ALPHA FITNESS · TRAIN HARD. LIVE STRONG.
          </p>

        </div>
      </div>
    ) : !isAuthenticated ? (
        // Show DeveloperLogin for /developer/login path, otherwise show regular Login
        isDeveloperLoginPath ? (
          <DeveloperLogin onLogin={handleDeveloperLogin} />
        ) : (
          <Login onLogin={handleLogin} />
        )
      ) : (
        <div className="min-h-screen min-h-[100dvh] bg-alpha relative">
          {/* Desktop Sidebar */}
          <aside
            className={`hidden lg:flex fixed inset-y-0 left-0 z-40 flex-col bg-[var(--bg-2)] alpha-stripes border-r border-[var(--border)] shadow-[inset_-1px_0_0_rgba(201,0,18,0.25)] transition-[width] duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${sidebarOpen ? 'w-[264px]' : 'w-[76px]'}`}
          >
            <div className={`flex-shrink-0 flex items-center justify-center border-b border-[var(--border)] ${sidebarOpen ? 'h-32 px-6' : 'h-20 px-2'}`}>
              <img
                src={logoImage}
                alt="ALPHA FITNESS PERSONAL STUDIO"
                className={`object-contain transition-all duration-300 ${sidebarOpen ? 'h-32 w-auto max-w-full' : 'h-12 w-12'}`}
              />
            </div>
            {renderNav(!sidebarOpen, 'nav-active-desktop')}
            {renderUserBlock(!sidebarOpen)}
          </aside>

          {/* Mobile / Tablet Drawer */}
          <AnimatePresence>
            {mobileNavOpen && (
              <>
                <motion.div
                  key="drawer-backdrop"
                  className="fixed inset-0 z-[55] bg-black/80 backdrop-blur-sm lg:hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => setMobileNavOpen(false)}
                  aria-hidden="true"
                />
                <motion.aside
                  key="drawer"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Navigation menu"
                  className="fixed inset-y-0 left-0 z-[60] flex flex-col w-[min(86vw,320px)] bg-[var(--bg-2)] border-r border-[var(--border)] lg:hidden pt-[var(--safe-top)] pb-[var(--safe-bottom)]"
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <div className="relative flex-shrink-0 flex items-center justify-center h-28 px-6 border-b border-[var(--border)]">
                    <img src={logoImage} alt="ALPHA FITNESS PERSONAL STUDIO" className="h-28 w-auto max-w-full object-contain" />
                    <button
                      onClick={() => setMobileNavOpen(false)}
                      className="tbg-icon-btn absolute right-2 top-2"
                      aria-label="Close menu"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  {renderNav(false, 'nav-active-mobile', () => setMobileNavOpen(false))}
                  {renderUserBlock(false, () => setMobileNavOpen(false))}
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* Main Content */}
          <div className={`min-w-0 flex flex-col min-h-screen min-h-[100dvh] relative z-10 transition-[padding] duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${sidebarOpen ? 'lg:pl-[264px]' : 'lg:pl-[76px]'}`}>
            {/* Header */}
            <header className="sticky top-0 z-30 bg-[rgba(11,11,13,0.85)] backdrop-blur-md border-b border-[var(--border)] shadow-[0_1px_0_rgba(201,0,18,0.35)] pt-[var(--safe-top)]">
              <div className="h-16 flex items-center justify-between gap-2 px-3 sm:px-6">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  {/* Mobile/tablet: open drawer */}
                  <button
                    onClick={() => setMobileNavOpen(true)}
                    className="tbg-icon-btn lg:hidden"
                    aria-label="Open menu"
                    aria-expanded={mobileNavOpen}
                  >
                    <Menu className="h-5 w-5" />
                  </button>
                  {/* Desktop: collapse/expand */}
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="tbg-icon-btn hidden lg:inline-flex"
                    aria-label="Toggle Sidebar"
                    title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
                  >
                    <FiSidebar className="h-5 w-5" />
                  </button>
                  <div className="min-w-0">
                    <p className="hidden sm:block eyebrow truncate">
                      Alpha Fitness <span className="text-[var(--accent-text)]">/</span> {activeSection}
                    </p>
                    <h2 className="font-serif-display text-lg sm:text-2xl text-white truncate leading-tight">
                      {activeLabel}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
                  {/* Branch Display/Dropdown */}
                  {branchSelectorVisible && (
                    <div className="relative" ref={dropdownRef}>
                      <button
                        onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                        className="flex items-center gap-2 min-h-[44px] px-3 bg-[var(--surface)] text-white text-sm rounded-md border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors"
                        aria-haspopup="menu"
                        aria-expanded={showBranchDropdown}
                      >
                        <MapPin className="h-4 w-4 text-[var(--accent-text)] flex-shrink-0" />
                        <span className="max-w-[6rem] sm:max-w-[12rem] truncate">{selectedBranch}</span>
                        <ChevronDown className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${showBranchDropdown ? 'rotate-180' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {showBranchDropdown && !(activeMenu === 'dashboard' && dashboardHasSingleBranch) && (
                          <motion.div
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{ duration: 0.18, ease: EASE }}
                            className="absolute right-0 z-50 mt-2 w-[min(15rem,calc(100vw-1.5rem))] max-h-[60vh] overflow-y-auto rounded-lg shadow-[0_16px_40px_rgba(0,0,0,0.7)] bg-[var(--surface)] border border-[var(--border)]"
                          >
                            <div className="py-1" role="menu" aria-orientation="vertical">
                              {((activeMenu !== 'payments' && activeMenu !== 'subscriptions') ||
                                (activeMenu === 'payments' && (accessiblePaymentBranches.length === 0 || accessiblePaymentBranches.length > 1)) ||
                                (activeMenu === 'subscriptions' && (accessibleSubscriptionBranches.length === 0 || accessibleSubscriptionBranches.length > 1))
                              ) && (
                                  <button
                                    key="all-branches"
                                    onClick={() => {
                                      setSelectedBranch('All Branches');
                                      setShowBranchDropdown(false);
                                    }}
                                    className={branchItemClass(selectedBranch === 'All Branches')}
                                    role="menuitem"
                                  >
                                    All Branches
                                  </button>
                                )}

                              {isLoadingBranches ? (
                                <div className="px-4 py-2 text-sm text-[var(--text-muted)]">Loading branches...</div>
                              ) : branches.length === 0 ? (
                                <div className="px-4 py-2 text-sm text-[var(--text-muted)]">No branches available</div>
                              ) : (
                                (activeMenu === 'payments' && accessiblePaymentBranches.length > 0
                                  ? branches.filter(branch => accessiblePaymentBranches.includes(branch.name))
                                  : activeMenu === 'subscriptions' && accessibleSubscriptionBranches.length > 0
                                    ? branches.filter(branch => accessibleSubscriptionBranches.includes(branch.name))
                                    : branches
                                ).map((branch) => {
                                  return (
                                    <button
                                      key={branch.id}
                                      onClick={() => {
                                        setSelectedBranch(branch.name);
                                        setShowBranchDropdown(false);
                                      }}
                                      className={branchItemClass(selectedBranch === branch.name)}
                                      role="menuitem"
                                    >
                                      {branch.name}
                                    </button>
                                  );
                                })
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Profile (all screen sizes) */}
                  <div className="relative" ref={profileDropdownRef}>
                    <button
                      className="flex items-center gap-2 min-h-[44px] pl-1 pr-1 sm:pr-2 rounded-md hover:bg-white/[0.04] transition-colors"
                      onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                      aria-haspopup="menu"
                      aria-expanded={showProfileDropdown}
                      aria-label="Profile menu"
                    >
                      <span className="w-9 h-9 bg-[image:var(--red-gradient)] text-white rounded-full flex items-center justify-center font-bold text-sm ring-2 ring-white/20">
                        {userInitial}
                      </span>
                      <span className="hidden md:block text-sm text-white font-medium max-w-[10rem] truncate">
                        {userDisplayName}
                      </span>
                      <ChevronDown className={`hidden sm:block h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${showProfileDropdown ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Profile Dropdown Menu */}
                    <AnimatePresence>
                      {showProfileDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98 }}
                          transition={{ duration: 0.18, ease: EASE }}
                          className="absolute right-0 top-full mt-2 w-[min(19rem,calc(100vw-1.5rem))] rounded-lg shadow-[0_16px_40px_rgba(0,0,0,0.7)] bg-[var(--surface)] border border-[var(--border)] z-50 overflow-hidden"
                          role="menu"
                        >
                          {/* Profile Section */}
                          <div className="p-4 bg-[var(--surface-2)]">
                            <div className="flex items-center gap-3">
                              <span className="w-10 h-10 flex-shrink-0 bg-[image:var(--red-gradient)] text-white rounded-full flex items-center justify-center font-bold text-lg">
                                {userInitial}
                              </span>
                              <div className="flex flex-col flex-grow min-w-0">
                                <span className="text-white font-semibold text-base truncate">
                                  {userDisplayName}
                                </span>
                                {currentUser?.roleTitle && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[rgba(201,0,18,0.14)] text-[var(--accent-text)] border border-[rgba(201,0,18,0.45)] mt-1 w-fit max-w-full truncate">
                                    {currentUser.roleTitle}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="tbg-divider"></div>

                          {/* Menu Options */}
                          <div className="py-1 whitespace-normal">
                            <button
                              className={profileItemClass}
                              role="menuitem"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowProfileModal(true);
                                setShowProfileDropdown(false);
                              }}
                            >
                              <User className="h-4 w-4 flex-shrink-0" />
                              <span className="flex-grow break-words">My Profile</span>
                            </button>

                            <button
                              className={profileItemClass}
                              role="menuitem"
                              onClick={() => {
                                setShowChangePasswordModal(true);
                                setShowProfileDropdown(false);
                              }}
                            >
                              <Lock className="h-4 w-4 flex-shrink-0" />
                              <span className="flex-grow break-words">Change Password</span>
                            </button>

                            <button
                              className={profileItemClass}
                              role="menuitem"
                              onClick={() => {
                                alert('Help and Support clicked');
                                setShowProfileDropdown(false);
                              }}
                            >
                              <HelpCircle className="h-4 w-4 flex-shrink-0" />
                              <span className="flex-grow break-words">Help & Support</span>
                            </button>

                            <button
                              className="flex items-center gap-3 w-full min-h-[44px] px-4 py-3 text-sm text-left text-[var(--accent-text)] hover:bg-[var(--accent)] hover:text-white transition-colors duration-200"
                              role="menuitem"
                              onClick={() => {
                                handleLogout();
                                setShowProfileDropdown(false);
                              }}
                            >
                              <LogOut className="h-4 w-4 flex-shrink-0" />
                              <span className="flex-grow break-words">Logout</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
            </header>

            {/* Page Content */}
            <main className="flex-1 min-w-0 overflow-x-hidden p-3 sm:p-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeMenu}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="min-w-0 max-w-full"
                >
                  {renderContent()}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
      )}

      {/* Toast Component */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />

      {/* Profile Modal - rendered at the root level for better behavior */}
      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onUserUpdated={() => {
          // Refetch user details when profile is updated
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            // Re-fetch latest user data from API and update localStorage
            fetchCurrentUser().then((responseData: any) => {
              if (responseData.success && responseData.data) {
                const updatedUserData = responseData.data;
                localStorage.setItem('user', JSON.stringify(updatedUserData));

                // Update currentUser and profileData with fresh data
                const user = {
                  ...updatedUserData,
                  name: updatedUserData.fullName || updatedUserData.phone,
                  email: updatedUserData.email || updatedUserData.phone,
                  dateOfBirth: updatedUserData.dob,
                  createdDate: updatedUserData.createdAt,
                  joinDate: updatedUserData.createdAt,
                  roleTitle: updatedUserData.role // Ensure roleTitle is set from the role field
                };
                setCurrentUser(user);
                localStorage.setItem('currentUser', JSON.stringify(user));

                setProfileData({
                  id: user.id || 0,
                  fullName: user.fullName || user.name || '',
                  gender: user.gender || '-',
                  email: updatedUserData.email || '-',
                  phone: user.phone || '-',
                  role: user.role || '-',
                  roleTitle: user.role || '-',
                  branchName: user.branchName || '-',
                  branchId: 0,
                  joinDate: user.createdAt || '',
                  dob: user.dob || '',
                  createdDate: user.createdAt || '',
                  dateOfBirth: user.dob || '',
                });
              }
            }).catch((error: any) => {
              console.error('Failed to refresh user data:', error);
            });
          }
        }}
        user={profileData}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
        onSave={handleChangePassword}
      />
    </MotionConfig>
  );
}

export default App