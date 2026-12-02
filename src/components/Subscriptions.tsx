import React, { useState, useEffect } from 'react';
import { Plus, Package, Users, MapPin, 
         Edit, Filter, ChevronDown, X } from 'lucide-react';
import { buildApiUrl, fetchSubscriptions, createSubscription, updateSubscription, API_CONFIG, createFetchOptions } from '../utils/apiConfig';
import { Toast, AccessDenied } from './ui/index';

// Custom styles with fitness-themed gradients
const customStyles = `
  @keyframes countUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  
  @keyframes glow {
    0%, 100% {
      box-shadow: 0 0 5px rgba(255, 255, 255, 0.18);
    }
    50% {
      box-shadow: 0 0 20px rgba(255, 255, 255, 0.28), 0 0 30px rgba(255, 255, 255, 0.22);
    }
  }
  
  .fitness-gradient-1 {
    background: linear-gradient(135deg, rgba(17, 17, 20, 0.96) 0%, rgba(25, 25, 29, 0.96) 100%);
  }
  
  .fitness-gradient-2 {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.025) 0%, rgba(255, 255, 255, 0.015) 100%),
                linear-gradient(45deg, rgba(17, 17, 20, 0.98) 0%, rgba(25, 25, 29, 0.98) 100%);
  }
  
  .fitness-gradient-3 {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.025) 0%, rgba(255, 255, 255, 0.015) 100%),
                linear-gradient(45deg, rgba(17, 17, 20, 0.98) 0%, rgba(25, 25, 29, 0.98) 100%);
  }
  
  .animate-number {
    animation: countUp 0.8s ease-out forwards;
  }
  
  .hover-glow:hover {
    animation: glow 2s infinite;
    transform: scale(1.02);
    transition: all 0.3s ease-in-out;
  }
  
  .card-hover-effect {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .card-hover-effect:hover {
    transform: translateY(-4px) scale(1.02);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 20px rgba(255, 255, 255, 0.18);
  }
  
  .discount-tag {
    background: linear-gradient(135deg, #BE123C 0%, #71717A 100%);
    animation: pulse 2s infinite;
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.8; }
  }

  /* ALPHA FITNESS — subscription experience */
  .alpha-subscriptions {
    --bg: #050505;
    --surface: #111114;
    --surface-raised: #19191D;
    --accent: #E11D48;
    --accent-soft: rgba(255,255,255,.08);
    --accent-line: rgba(255,255,255,.12);
    color: #f5f5f4;
  }
  .alpha-subscriptions > .grid > div,
  .alpha-subscriptions .card-hover-effect {
    background: linear-gradient(145deg, #111114 0%, #0B0B0D 100%) !important;
    border: 1px solid rgba(255,255,255,.12) !important;
    border-radius: 18px !important;
    box-shadow: 0 12px 32px rgba(0,0,0,.24);
  }
  .alpha-subscriptions .card-hover-effect:hover {
    border-color: rgba(255,255,255,.28) !important;
    box-shadow: 0 18px 38px rgba(0,0,0,.34), 0 0 22px rgba(255,255,255,.06);
    transform: translateY(-4px);
  }
  .alpha-subscriptions .bg-gradient-to-br {
    background: linear-gradient(145deg, #19191D 0%, #111114 100%) !important;
  }
  .alpha-subscriptions .bg-\\[\\#111114\\],
  .alpha-subscriptions .bg-\\[\\#19191D\\] {
    background-color: #111114 !important;
  }
  .alpha-subscriptions input:not([type="checkbox"]),
  .alpha-subscriptions select,
  .alpha-subscriptions textarea {
    background: #0B0B0D !important;
    border: 1px solid rgba(255,255,255,.14) !important;
    color: #f5f5f4 !important;
    border-radius: 10px !important;
    outline: none;
    transition: border-color .2s ease, box-shadow .2s ease;
  }
  .alpha-subscriptions input:not([type="checkbox"]):focus,
  .alpha-subscriptions select:focus,
  .alpha-subscriptions textarea:focus {
    border-color: #E11D48 !important;
    box-shadow: 0 0 0 3px rgba(255,255,255,.08) !important;
  }
  .alpha-subscriptions button {
    transition: transform .2s ease, box-shadow .2s ease, background-color .2s ease, border-color .2s ease;
  }
  .alpha-subscriptions button:focus-visible {
    outline: 2px solid #E11D48;
    outline-offset: 3px;
  }
  .alpha-subscriptions .bg-\\[\\#E11D48\\],
  .alpha-subscriptions .bg-gradient-to-r.from-\\[\\#E11D48\\] {
    color: #111 !important;
    box-shadow: 0 5px 16px rgba(255,255,255,.08);
  }
  .alpha-subscriptions .border-[#29292F],
  .alpha-subscriptions .border-[#29292F],
  .alpha-subscriptions .border-[#29292F]\\/50 {
    border-color: rgba(255,255,255,.10) !important;
  }
  .alpha-subscriptions .text-gray-400 { color: #a6a6a1 !important; }
  .alpha-subscriptions .text-gray-300 { color: #d1d0ca !important; }
  .alpha-subscriptions .text-white { color: #f7f6f1 !important; }
  .alpha-subscriptions .bg-[#E11D48] { background-color: #E11D48 !important; }
  .alpha-subscriptions .bg-[#BE123C] { background-color: #BE123C !important; }
  .alpha-subscriptions .text-[#E11D48],
  .alpha-subscriptions .text-[#E11D48] { color: #E11D48 !important; }
  .alpha-subscriptions .text-[#BE123C],
  .alpha-subscriptions .text-[#BE123C] { color: #BE123C !important; }
  .alpha-subscriptions [class*="fixed inset-0"] {
    background: rgba(0,0,0,.78) !important;
    backdrop-filter: blur(7px);
  }
  .alpha-subscriptions [class*="max-w-2xl"],
  .alpha-subscriptions [class*="max-w-md"] {
    background: linear-gradient(150deg, #19191D, #0B0B0D) !important;
    border: 1px solid rgba(255,255,255,.14);
    border-radius: 18px !important;
    box-shadow: 0 24px 70px rgba(0,0,0,.55);
  }
  .alpha-subscriptions .discount-tag {
    background: linear-gradient(135deg, #E11D48, #BE123C);
  }
  .alpha-subscriptions ::-webkit-scrollbar { width: 7px; height: 7px; }
  .alpha-subscriptions ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.20); border-radius: 20px; }
  .alpha-subscriptions ::-webkit-scrollbar-track { background: #0B0B0D; }
  @media (max-width: 640px) {
    .alpha-subscriptions .card-hover-effect { padding: 1.25rem !important; }
    .alpha-subscriptions [class*="flex items-center justify-between"] { gap: .75rem; }
    .alpha-subscriptions button { max-width: 100%; }
    .alpha-subscriptions [class*="max-w-2xl"],
    .alpha-subscriptions [class*="max-w-md"] { max-height: 92vh; overflow-y: auto; }
  }

  /* Alpha Fitness subscription dashboard */
  .alpha-subscriptions {
    --alpha-red: #E11D48;
    --alpha-red-bright: #FB7185;
    --alpha-bg: #09090B;
    --alpha-panel: #111114;
    --alpha-line: rgba(255,255,255,.09);
    color: #F4F4F5;
    position: relative;
    isolation: isolate;
  }
  .alpha-subscriptions::before {
    content: "";
    position: absolute;
    z-index: -1;
    inset: -18px -12px auto;
    height: 260px;
    pointer-events: none;
    background:
      radial-gradient(ellipse at 12% 0%, rgba(225,29,72,.16), transparent 55%),
      radial-gradient(ellipse at 88% 8%, rgba(190,18,60,.10), transparent 48%);
  }
  .alpha-subscriptions .grid > div,
  .alpha-subscriptions .card-hover-effect {
    background: linear-gradient(145deg, #17171B 0%, #101013 62%, #0C0C0F 100%) !important;
    border: 1px solid rgba(255,255,255,.09) !important;
    border-radius: 20px !important;
    box-shadow: 0 16px 38px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.035);
  }
  .alpha-subscriptions .card-hover-effect {
    padding: 1.65rem;
    overflow: hidden;
    transition: transform .28s ease, border-color .28s ease, box-shadow .28s ease;
  }
  .alpha-subscriptions .card-hover-effect::before {
    content: "";
    position: absolute;
    inset: 0 0 auto;
    height: 3px;
    background: linear-gradient(90deg, #E11D48, rgba(225,29,72,.08) 78%, transparent);
    opacity: .9;
  }
  .alpha-subscriptions .card-hover-effect:hover {
    transform: translateY(-6px) !important;
    border-color: rgba(225,29,72,.48) !important;
    box-shadow: 0 22px 48px rgba(0,0,0,.4), 0 0 26px rgba(225,29,72,.08) !important;
  }
  .alpha-subscriptions .bg-gradient-to-br {
    background: linear-gradient(145deg, #1A1A1F 0%, #101013 100%) !important;
  }
  .alpha-subscriptions button {
    border-radius: 11px;
    font-weight: 600;
    transition: transform .2s ease, background .2s ease, border-color .2s ease, box-shadow .2s ease;
  }
  .alpha-subscriptions button:hover:not(:disabled) { transform: translateY(-1px); }
  .alpha-subscriptions button:focus-visible,
  .alpha-subscriptions input:focus-visible,
  .alpha-subscriptions select:focus-visible,
  .alpha-subscriptions textarea:focus-visible {
    outline: 2px solid #FB7185;
    outline-offset: 3px;
  }
  .alpha-subscriptions input:not([type="checkbox"]),
  .alpha-subscriptions select,
  .alpha-subscriptions textarea {
    background: #09090B !important;
    border: 1px solid rgba(255,255,255,.13) !important;
    color: #F4F4F5 !important;
    border-radius: 11px !important;
    transition: border-color .2s ease, box-shadow .2s ease;
  }
  .alpha-subscriptions input:not([type="checkbox"]):focus,
  .alpha-subscriptions select:focus,
  .alpha-subscriptions textarea:focus {
    border-color: rgba(225,29,72,.8) !important;
    box-shadow: 0 0 0 3px rgba(225,29,72,.13) !important;
  }
  .alpha-subscriptions .bg-\\[\\#E11D48\\],
  .alpha-subscriptions .bg-gradient-to-r.from-\\[\\#E11D48\\] {
    background: linear-gradient(135deg, #FB7185 0%, #E11D48 55%, #BE123C 100%) !important;
    color: #fff !important;
    box-shadow: 0 8px 22px rgba(225,29,72,.22);
  }
  .alpha-subscriptions .text-\\[\\#E11D48\\] { color: #FB7185 !important; }
  .alpha-subscriptions .border-\\[\\#E11D48\\] { border-color: rgba(225,29,72,.55) !important; }
  .alpha-subscriptions .discount-tag {
    background: linear-gradient(135deg, #FB7185, #BE123C) !important;
    color: #fff !important;
  }
  .alpha-subscriptions [class*="fixed inset-0"] {
    background: rgba(0,0,0,.78) !important;
    backdrop-filter: blur(10px);
  }
  .alpha-subscriptions [class*="max-w-2xl"],
  .alpha-subscriptions [class*="max-w-md"] {
    background: linear-gradient(155deg, #1A1A1F, #0C0C0F) !important;
    border: 1px solid rgba(255,255,255,.12) !important;
    border-radius: 20px !important;
    box-shadow: 0 28px 90px rgba(0,0,0,.65) !important;
  }
  .alpha-subscriptions .border-t,
  .alpha-subscriptions .border-b { border-color: rgba(255,255,255,.09) !important; }
  .alpha-subscriptions .text-gray-400 { color: #A1A1AA !important; }
  .alpha-subscriptions .text-gray-300 { color: #D4D4D8 !important; }
  .alpha-subscriptions ::-webkit-scrollbar { width: 7px; height: 7px; }
  .alpha-subscriptions ::-webkit-scrollbar-thumb { background: rgba(225,29,72,.42); border-radius: 20px; }
  .alpha-subscriptions ::-webkit-scrollbar-track { background: #09090B; }
  @media (max-width: 640px) {
    .alpha-subscriptions .card-hover-effect { padding: 1.25rem !important; }
    .alpha-subscriptions .grid { gap: 1rem; }
    .alpha-subscriptions [class*="flex items-center justify-between"] { gap: .75rem; }
    .alpha-subscriptions [class*="max-w-2xl"],
    .alpha-subscriptions [class*="max-w-md"] { max-height: 92vh; overflow-y: auto; }
  }

`;

interface SubscriptionsProps {
  selectedBranch?: string;
  onAccessDeniedChange?: (isAccessDenied: boolean) => void;
  onAccessibleBranchesChange?: (branches: string[]) => void;
}

const Subscriptions: React.FC<SubscriptionsProps> = ({ selectedBranch: propSelectedBranch = 'All Branches', onAccessDeniedChange, onAccessibleBranchesChange }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [selectedBranch, setSelectedBranch] = useState(propSelectedBranch);
  const [subscriptionPlans, setSubscriptionPlans] = useState<any[]>([]);
  const [isLoadingSubscriptions, setIsLoadingSubscriptions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [animateNumbers, setAnimateNumbers] = useState(false);
  const [filterBy, setFilterBy] = useState('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [planToToggle, setPlanToToggle] = useState<any>(null);
  
  // Branch data state
  const [branches, setBranches] = useState<{id: number, name: string}[]>([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(false);
  
  // Modal form state
  const [modalFeatures, setModalFeatures] = useState<string[]>([]);
  const [newFeature, setNewFeature] = useState('');
  const [modalSelectedBranch, setModalSelectedBranch] = useState('');
  const [modalPrice, setModalPrice] = useState<number | ''>('');
  const [modalPlanCount, setModalPlanCount] = useState<number | ''>('');
  const [modalPlanType, setModalPlanType] = useState('');
  const [modalDescription, setModalDescription] = useState('');
  const [modalIsActive, setModalIsActive] = useState(true);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  
  // Toast notification state
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    type: 'success' as 'success' | 'error' | 'info'
  });

  // Reset modal form when modal opens/closes
  useEffect(() => {
    if (showCreateModal || selectedPlan) {
      // Set all form fields based on the selected plan or defaults
      setModalFeatures(selectedPlan?.features || []);
      setNewFeature('');
      setModalPrice(selectedPlan?.originalPrice || selectedPlan?.price || '');
      setModalPlanCount(selectedPlan?.planCount || '');
      setModalPlanType(selectedPlan?.planType || '');
      setModalDescription(selectedPlan?.description || '');
      setModalIsActive(selectedPlan?.isActive !== false);
      
      // Only set branch name if we have a selected plan with a branch name
      if (selectedPlan?.branchName) {
        console.log('Setting branch name from selected plan:', selectedPlan.branchName);
        setModalSelectedBranch(selectedPlan.branchName);
      }
    }
  }, [showCreateModal, selectedPlan]);

  // Function to fetch branches from API
  const fetchBranches = async () => {
    setIsLoadingBranches(true);
    try {
      const response = await fetch(buildApiUrl(API_CONFIG.ENDPOINTS.BRANCHES), createFetchOptions('GET'));
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.statusCode === 200 && Array.isArray(data.branches)) {
        setBranches(data.branches);
        console.log('Branches fetched successfully:', data.branches);
      } else {
        console.error('Failed to fetch branches:', data.message);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    } finally {
      setIsLoadingBranches(false);
    }
  };

  // Auto-select branch when only one branch is available
  useEffect(() => {
    if (branches.length === 1 && (showCreateModal || selectedPlan) && !modalSelectedBranch) {
      const singleBranch = branches[0];
      setModalSelectedBranch(singleBranch.name);
      console.log('Auto-selected single branch:', singleBranch.name);
    }
  }, [branches, showCreateModal, selectedPlan, modalSelectedBranch]);

  // Fetch branches when component mounts or modal opens
  useEffect(() => {
    // Only fetch branches if we need to (modal is open)
    if (showCreateModal || selectedPlan) {
      // Check if we already have branches loaded to avoid unnecessary refetching
      if (branches.length === 0) {
        console.log('Fetching branches for modal');
        fetchBranches();
      } else {
        console.log('Using existing branches data');
      }
    }
  }, [showCreateModal, selectedPlan]);

  // Function to fetch subscriptions from API
  const loadSubscriptions = async () => {
    setIsLoadingSubscriptions(true);
    setError(null);
    try {
      // Always use the main subscriptions endpoint, never the branch-specific one
      const response = await fetchSubscriptions();
      console.log('Subscriptions API response:', response);
      
      // Check for 403 access denied response
      if (response.statusCode === 403 && response.message && response.message.includes("You do not have permission to access subscription plans")) {
        setError("You don't have permission to view Subscriptions");
        if (onAccessDeniedChange) {
          onAccessDeniedChange(true);
        }
        setSubscriptionPlans([]);
        return;
      }
      
      // Check for a 404 "No subscriptions found" response, which we'll treat silently
      if (response.statusCode === 404 && response.message && response.message.toLowerCase().includes('no subscriptions found')) {
        console.log('No subscriptions found. Setting empty array.');
        setSubscriptionPlans([]);
      } else if (response.statusCode === 200 && Array.isArray(response.subscriptions)) {
        // Filter subscriptions by branch if a specific branch is selected
        const filteredSubscriptions = selectedBranch !== 'All Branches'
          ? response.subscriptions.filter((sub: any) => sub.branchName === selectedBranch)
          : response.subscriptions;
        
        // Map the API response to match our component structure
        const mappedSubscriptions = filteredSubscriptions.map((subscription: any) => ({
          id: subscription.id,
          name: `${subscription.planCount} ${subscription.planType} Plan`,
          description: subscription.description,
          price: subscription.price,
          planType: subscription.planType,
          planCount: subscription.planCount,
          duration: `${subscription.planCount} ${subscription.planType}`,
          features: subscription.features ? subscription.features.map((f: any) => f.featureName) : [],
          isActive: subscription.isActive,
          subscribers: subscription.memberCount || 0,
          color: subscription.planType.toLowerCase() === 'days' ? 'border-gray-300' :
                 subscription.planType.toLowerCase() === 'weeks' ? 'border-[#E11D48]' :
                 subscription.planType.toLowerCase() === 'months' ? 'border-[#E11D48]' :
                 'border-[#29292F]',
          branchName: subscription.branchName,
          branchId: subscription.branchId
        }));
        
        setSubscriptionPlans(mappedSubscriptions);
        
        // Track accessible branches for navbar dropdown visibility
        if (onAccessibleBranchesChange) {
          const branchNames = response.subscriptions
            .map((sub: any) => sub.branchName)
            .filter((name: any) => Boolean(name) && typeof name === 'string') as string[];
          const uniqueBranches = [...new Set(branchNames)];
          onAccessibleBranchesChange(uniqueBranches);
        }
        
        if (onAccessDeniedChange) {
          onAccessDeniedChange(false);
        }
        console.log('Subscriptions loaded successfully:', mappedSubscriptions);
      } else {
        console.error('Failed to load subscriptions:', response.message);
        setSubscriptionPlans([]);
      }
    } catch (error) {
      // Check if this is a 404 "No subscriptions found" error that we want to handle silently
      const errorMessage = error?.toString() || '';
      if (!(errorMessage.includes('404') && errorMessage.toLowerCase().includes('subscriptions'))) {
        console.error('Error fetching subscriptions:', error);
      } else {
        console.log('No subscriptions found (404 error). Setting empty array.');
        setSubscriptionPlans([]);
      }
    } finally {
      setIsLoadingSubscriptions(false);
    }
  };

  // Load subscriptions when component mounts
  useEffect(() => {
    loadSubscriptions();
  }, []);
  
  // Update internal selectedBranch when prop changes
  useEffect(() => {
    if (propSelectedBranch !== selectedBranch) {
      setSelectedBranch(propSelectedBranch);
    }
  }, [propSelectedBranch]);

  // Reload subscriptions when selected branch changes
  useEffect(() => {
    if (selectedBranch) {
      loadSubscriptions();
    }
  }, [selectedBranch]);

  // Function to prepare subscription plan data
  const prepareSubscriptionData = () => {
    const price = typeof modalPrice === 'string' ? (modalPrice === '' ? 0 : parseFloat(modalPrice)) : modalPrice;
    const planCount = typeof modalPlanCount === 'string' ? (modalPlanCount === '' ? 0 : parseInt(modalPlanCount)) : modalPlanCount;

    // Find the selected branch ID
    const selectedBranchData = branches.find(branch => branch.name === modalSelectedBranch);
    if (!selectedBranchData) {
      setToast({
        visible: true,
        message: 'Selected branch not found',
        type: 'error'
      });
      return null;
    }

    return {
      branchId: selectedBranchData.id,
      planType: modalPlanType,
      planCount: planCount,
      price: price,
      discount: 0,
      finalPrice: price,
      description: modalDescription || `${planCount} ${modalPlanType} membership plan`,
      isActive: modalIsActive,
      features: modalFeatures.map(featureName => ({
        featureName: featureName
      }))
    };
  };

  // Function to create subscription plan
  const createSubscriptionPlan = async () => {
    const price = typeof modalPrice === 'string' ? (modalPrice === '' ? 0 : parseFloat(modalPrice)) : modalPrice;
    const planCount = typeof modalPlanCount === 'string' ? (modalPlanCount === '' ? 0 : parseInt(modalPlanCount)) : modalPlanCount;
    
    if (!modalSelectedBranch || !modalPlanType || !planCount || !price) {
      setToast({
        visible: true,
        message: 'Please fill in all required fields',
        type: 'error'
      });
      return;
    }

    const requestBody = prepareSubscriptionData();
    if (!requestBody) return;

    setIsCreatingPlan(true);
    try {
      console.log('Creating subscription plan with data:', requestBody);

      // Use the createSubscription function from apiConfig.ts to make the POST request
      // This will send the data to /api/subscriptions endpoint
      const data = await createSubscription(requestBody);

      if (data.statusCode === 201) {
        console.log('Subscription plan created successfully:', data);
        
        // Show success toast with message from API response
        setToast({
          visible: true,
          message: data.message || 'Subscription plan created successfully!',
          type: 'success'
        });
        
        // Close modal and reset form
        setShowCreateModal(false);
        setSelectedPlan(null);
        
        // Reset all form fields
        setModalFeatures([]);
        setModalSelectedBranch('');
        setModalPrice('');
        setModalPlanCount('');
        setModalPlanType('');
        setModalDescription('');
        setModalIsActive(true);
        setNewFeature('');

        // Refresh the subscription plans after successful creation
        loadSubscriptions();
      } else if (data.statusCode === 403) {
        console.error('Permission denied when creating subscription plan:', data);
        setToast({
          visible: true,
          message: data.message, // Display exact message from API
          type: 'error'
        });
      } else {
        console.error('Failed to create subscription plan:', data);
        setToast({
          visible: true,
          message: data.message || 'Failed to create subscription plan',
          type: 'error'
        });
      }
    } catch (error: any) {
      console.error('Error creating subscription plan:', error);
      
      // Check if error contains a statusCode property
      if (error && error.statusCode === 403) {
        setToast({
          visible: true,
          message: error.message, // Display exact message from API
          type: 'error'
        });
      } else {
        setToast({
          visible: true,
          message: error?.message || 'An error occurred while creating the subscription plan',
          type: 'error'
        });
      }
    } finally {
      setIsCreatingPlan(false);
    }
  };

  // Feature management functions
  const addFeature = () => {
    const trimmedFeature = newFeature.trim();
    if (trimmedFeature && !modalFeatures.includes(trimmedFeature)) {
      setModalFeatures([...modalFeatures, trimmedFeature]);
      setNewFeature('');
    }
  };

  const removeFeature = (featureToRemove: string) => {
    setModalFeatures(modalFeatures.filter(feature => feature !== featureToRemove));
  };

  const handleFeatureKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addFeature();
    }
  };



  // Function to update subscription plan
  const updateSubscriptionPlan = async () => {
    if (!selectedPlan) {
      setToast({
        visible: true,
        message: 'No plan selected for update',
        type: 'error'
      });
      return;
    }

    const requestBody = prepareSubscriptionData();
    if (!requestBody) return;

    setIsCreatingPlan(true);
    try {
      console.log(`Updating subscription plan ${selectedPlan.id} with data:`, requestBody);

      // Use the updateSubscription function from apiConfig.ts to make the PUT request
      // This will send the data to /api/subscriptions/{id} endpoint
      const data = await updateSubscription(selectedPlan.id, requestBody);

      if (data.statusCode === 200) {
        console.log('Subscription plan updated successfully:', data);
        
        // Show success toast with message from API response
        setToast({
          visible: true,
          message: data.message || 'Subscription plan updated successfully!',
          type: 'success'
        });
        
        // Close modal and reset form
        setShowCreateModal(false);
        setSelectedPlan(null);
        
        // Reset all form fields
        setModalFeatures([]);
        setModalSelectedBranch('');
        setModalPrice('');
        setModalPlanCount('');
        setModalPlanType('');
        setModalDescription('');
        setModalIsActive(true);
        setNewFeature('');

        // Refresh the subscription plans after successful update
        loadSubscriptions();
      } else if (data.statusCode === 403) {
        console.error('Permission denied when updating subscription plan:', data);
        setToast({
          visible: true,
          message: data.message, // Display exact message from API
          type: 'error'
        });
      } else {
        console.error('Failed to update subscription plan:', data);
        setToast({
          visible: true,
          message: data.message || 'Failed to update subscription plan',
          type: 'error'
        });
      }
    } catch (error: any) {
      console.error('Error updating subscription plan:', error);
      
      // Check if error contains a statusCode property
      if (error && error.statusCode === 403) {
        setToast({
          visible: true,
          message: error.message, // Display exact message from API
          type: 'error'
        });
      } else {
        setToast({
          visible: true,
          message: error?.message || 'An error occurred while updating the subscription plan',
          type: 'error'
        });
      }
    } finally {
      setIsCreatingPlan(false);
    }
  };

  // Toggle plan active status
  const togglePlanStatus = (planId: number) => {
    const plan = subscriptionPlans.find(p => p.id === planId);
    if (plan) {
      setPlanToToggle(plan);
      setShowConfirmModal(true);
    }
  };

  // Confirm status toggle
  const confirmToggle = async () => {
    if (planToToggle) {
      setIsTogglingStatus(true);
      try {
        const newActiveStatus = !planToToggle.isActive;
        
        // Prepare complete subscription data with updated active status
        // Convert the UI representation to the API format
        const updateData = {
          branchId: planToToggle.branchId,
          planType: planToToggle.duration === '1 month' ? 'Monthly' :
                   planToToggle.duration === '3 months' ? 'Quarterly' :
                   planToToggle.duration === '6 months' ? 'Half-Yearly' :
                   planToToggle.duration === '1 year' ? 'Yearly' : planToToggle.duration,
          price: planToToggle.originalPrice || planToToggle.price,
          discount: planToToggle.discount || 0,
          finalPrice: planToToggle.price,
          description: planToToggle.description,
          isActive: newActiveStatus,
          features: (planToToggle.features || []).map((feature: string) => ({
            featureName: feature
          }))
        };
        
        console.log(`Updating subscription plan ${planToToggle.id} with all fields and active status to: ${newActiveStatus}`, updateData);
        
        // Call the API to update the plan with all fields
        const result = await updateSubscription(planToToggle.id, updateData);
        
        if (result.statusCode === 200) {
          // Update the local state to reflect the change
          setSubscriptionPlans(prevPlans => 
            prevPlans.map(plan => 
              plan.id === planToToggle.id 
                ? { ...plan, isActive: newActiveStatus }
                : plan
            )
          );
          
          // Show success toast with message from API response
          setToast({
            visible: true,
            message: result.message || `Plan ${newActiveStatus ? 'activated' : 'deactivated'} successfully!`,
            type: 'success'
          });
        } else if (result.statusCode === 403) {
          console.error('Permission denied when updating plan status:', result);
          setToast({
            visible: true,
            message: result.message, // Display exact message from API
            type: 'error'
          });
        } else {
          console.error('Failed to update plan status:', result);
          setToast({
            visible: true,
            message: result.message || 'Failed to update plan status',
            type: 'error'
          });
        }
      } catch (error: any) {
        console.error('Error updating plan status:', error);
        
        // Check if error contains a statusCode property
        if (error && error.statusCode === 403) {
          setToast({
            visible: true,
            message: error.message, // Display exact message from API
            type: 'error'
          });
        } else {
          setToast({
            visible: true,
            message: error?.message || 'An error occurred while updating the plan status',
            type: 'error'
          });
        }
      } finally {
        setIsTogglingStatus(false);
        setShowConfirmModal(false);
        setPlanToToggle(null);
      }
    }
  };

  // Cancel status toggle
  const cancelToggle = () => {
    setShowConfirmModal(false);
    setPlanToToggle(null);
  };

  // Inject custom styles
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = customStyles;
    document.head.appendChild(styleElement);
    
    return () => {
      if (document.head.contains(styleElement)) {
        document.head.removeChild(styleElement);
      }
    };
  }, []);

  // Trigger number animation when branch changes
  useEffect(() => {
    setAnimateNumbers(false);
    const timer = setTimeout(() => setAnimateNumbers(true), 100);
    return () => clearTimeout(timer);
  }, [selectedBranch]);

  // Update local branch when prop changes
  useEffect(() => {
    setSelectedBranch(propSelectedBranch);
  }, [propSelectedBranch]);

  // Close filter dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Element;
      if (!target.closest('.filter-dropdown')) {
        setShowFilterDropdown(false);
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);












const getDurationCategory = (plan: any): string => {
  const type = String(plan.planType || '')
    .trim()
    .toLowerCase()
    .replace(/s$/, '');

  const count = Number(plan.planCount) || 0;

  switch (type) {
    case 'day':
      if (count <= 6) return 'Days';
      if (count <= 28) return 'Weeks';
      return 'Months';

    case 'week':
      return count <= 4 ? 'Weeks' : 'Months';

    case 'month':
      return count >= 12 && count % 12 === 0 ? 'Years' : 'Months';

    case 'year':
      return 'Years';

    default:
      return 'Months';
  }
};

// Filter plans based on selected filter
const getFilteredPlans = () => {
  let filtered;

  if (filterBy === 'all') {
    filtered = [...subscriptionPlans];
  } else {
    filtered = subscriptionPlans.filter(plan => {
      switch (filterBy) {
        case 'days':
          return getDurationCategory(plan) === 'Days';

        case 'weeks':
          return getDurationCategory(plan) === 'Weeks';

        case 'months':
          return getDurationCategory(plan) === 'Months';

        case 'years':
          return getDurationCategory(plan) === 'Years';

        case 'discounted':
          return plan.discount > 0;

        case 'active':
          return plan.isActive;

        case 'inactive':
          return !plan.isActive;

        default:
          return true;
      }
    });
  }

  return filtered.sort((a, b) => {
    if (a.isActive === b.isActive) return 0;
    return a.isActive ? -1 : 1;
  });
};

const filteredPlans = getFilteredPlans();

const getSubscriptionStats = () => {
  const totalPlans = subscriptionPlans.length;
  const activePlans = subscriptionPlans.filter(plan => plan.isActive).length;

  const totalSubscribers = subscriptionPlans.reduce(
    (sum, plan) => sum + (Number(plan.subscribers) || 0),
    0
  );

  const categories = ['Days', 'Weeks', 'Months', 'Years'];

  const breakdown = categories.map(type => {
    const count = subscriptionPlans
      .filter(plan => getDurationCategory(plan) === type)
      .reduce(
        (sum, plan) => sum + (Number(plan.subscribers) || 0),
        0
      );

    return {
      type,
      count,
      percentage: totalSubscribers > 0
        ? (count / totalSubscribers) * 100
        : 0,
      color:
        type === 'Days' || type === 'Weeks'
          ? 'bg-[#E11D48]'
          : type === 'Months'
            ? 'bg-[#E11D48]'
            : 'bg-[#BE123C]'
    };
  });

  return {
    totalPlans,
    activePlans,
    totalSubscribers,
    breakdown
  };
};

  const stats = getSubscriptionStats();

  return (
    <div className="alpha-subscriptions space-y-6">
      {/* Toast notification */}
      <Toast 
        isVisible={toast.visible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast(prev => ({ ...prev, visible: false }))}
      />
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div></div>
      </div>

      {/* Loading State */}
      {isLoadingSubscriptions && !error && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E11D48]"></div>
          <p className="ml-4 text-gray-400">Loading subscriptions...</p>
        </div>
      )}

      {/* Access Denied Error */}
      {error === "You don't have permission to view Subscriptions" && (
        <AccessDenied 
          message="You don't have permission to view Subscriptions"
          icon={<Package className="h-8 w-8 text-[#FB7185]" />}
        />
      )}

      {/* Only show content when not loading and no access denied error */}
      {!isLoadingSubscriptions && error !== "You don't have permission to view Subscriptions" && (
        <>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Total Plans Card */}
        <div className="bg-gradient-to-br from-[#111114] via-[#19191D] to-[#050505] rounded-2xl shadow-2xl border border-[#29292F] p-6 hover:shadow-3xl transition-all duration-300 hover:scale-105 hover:border-[#E11D48]/30 group">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-2 h-2 bg-[#E11D48] rounded-full animate-pulse"></div>
                <p className="text-gray-300 text-sm font-semibold tracking-wide uppercase">Total Plans</p>
              </div>
              <p className={`text-3xl font-black text-white mb-2 leading-none ${animateNumbers ? 'animate-number' : ''}`}>
                {stats.totalPlans}
              </p>
              <p className="text-xs text-gray-400 font-medium">Active subscription types</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-[#E11D48] to-[#FB7185] rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Package className="h-5 w-5 text-black" />
            </div>
          </div>
        </div>
        
        {/* Subscription Duration Breakdown Card */}
        <div className="bg-gradient-to-br from-[#111114] via-[#19191D] to-[#050505] rounded-2xl shadow-2xl border border-[#29292F] p-6 hover:shadow-3xl transition-all duration-300 hover:scale-105 hover:border-[#E11D48]/30 group">
          <div className="mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-2 h-2 bg-[#E11D48] rounded-full animate-pulse"></div>
              <h3 className="text-gray-300 text-sm font-semibold tracking-wide uppercase">Subscription Breakdown</h3>
            </div>
            <p className="text-xs text-gray-400 font-medium">Distribution by duration</p>
          </div>
          
          <div className="space-y-3">
            {stats.breakdown.map((item, index) => {
              const maxPercentage = Math.max(...stats.breakdown.map(b => b.percentage));
              const barWidth = maxPercentage > 0 ? (item.percentage / maxPercentage) * 100 : 0;
              
              return (
                <div key={index} className="group/bar">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-1">
                      <span className="text-xs font-medium text-gray-300">{item.type}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-white">{item.count}</span>
                      <span className="text-xs text-gray-400 ml-1">({item.percentage.toFixed(1)}%)</span>
                    </div>
                  </div>
                  
                  <div className="relative h-2 bg-gray-700/50 rounded-full overflow-hidden">
                    <div 
                      className={`absolute left-0 top-0 h-full ${item.color} rounded-full transition-all duration-700 ease-out group-hover/bar:brightness-110`}
                      style={{ width: `${barWidth}%` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 rounded-full"></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Total Subscribers Card */}
        <div className="bg-gradient-to-br from-[#111114] via-[#19191D] to-[#050505] rounded-2xl shadow-2xl border border-[#29292F] p-6 hover:shadow-3xl transition-all duration-300 hover:scale-105 hover:border-[#E11D48]/30 group">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-2 h-2 bg-[#E11D48] rounded-full animate-pulse"></div>
                <p className="text-gray-300 text-sm font-semibold tracking-wide uppercase">Total Subscribers</p>
              </div>
              <p className={`text-3xl font-black text-white mb-2 leading-none ${animateNumbers ? 'animate-number' : ''}`}>
                {stats.totalSubscribers}
              </p>
              <p className="text-xs text-gray-400 font-medium">Across all plans</p>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #E11D48 0%, #FB7185 100%)' }} className="p-3 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Users style={{ color: 'black' }} className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Plans Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">
            {selectedBranch === 'All Branches' ? 'All Branch Plans' : `${selectedBranch} Plans`}
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Showing {filteredPlans.length} subscription plan{filteredPlans.length !== 1 ? 's' : ''}
            {selectedBranch === 'All Branches' && ` across ${branches.length} branches`}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Filter Dropdown */}
          <div className="relative filter-dropdown">
            <button
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="flex items-center space-x-2 px-4 py-2 bg-[#111114] text-gray-300 rounded-lg hover:bg-[#29292F] transition-all duration-200 border border-[#29292F]"
            >
              <Filter className="h-4 w-4" />
              <span>Filter</span>
              <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${showFilterDropdown ? 'rotate-180' : ''}`} />
            </button>
            
            {showFilterDropdown && (
              <div className="absolute right-0 z-50 mt-2 w-48 rounded-lg shadow-xl bg-[#111114] ring-1 ring-gray-600 overflow-hidden">
                <div className="py-1">
                  {[
                    { value: 'all', label: 'All Plans' },
                    { value: 'days', label: 'Days Plans' },
                    { value: 'weeks', label: 'Weeks Plans' },
                    { value: 'months', label: 'Months Plans' },
                    { value: 'years', label: 'Years Plans' },
                    { value: 'active', label: 'Active Plans' },
                    { value: 'inactive', label: 'Inactive Plans' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setFilterBy(option.value);
                        setShowFilterDropdown(false);
                      }}
                      className={`block px-4 py-3 text-sm w-full text-left transition-all duration-200 ${
                        filterBy === option.value 
                          ? 'bg-[#E11D48] text-black font-medium' 
                          : 'text-gray-300 hover:bg-[#29292F] hover:text-[#E11D48]'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-[#E11D48] to-[#FB7185] hover:from-[#FB7185] hover:to-[#BE123C] text-black px-8 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
          >
            <Plus className="h-5 w-5" />
            <span>Create New Plan</span>
          </button>
        </div>
      </div>

      {/* Enhanced Subscription Plans Grid */}
      {isLoadingSubscriptions ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-[#111114] rounded-xl border border-[#29292F] p-8 animate-pulse">
              <div className="flex items-center justify-between mb-6">
                <div className="flex-1">
                  <div className="h-6 bg-gray-700 rounded mb-2 w-3/4"></div>
                  <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                </div>
                <div className="h-8 bg-gray-700 rounded-full w-20"></div>
              </div>
              <div className="space-y-3 mb-6">
                <div className="h-4 bg-gray-700 rounded w-full"></div>
                <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
              </div>
              <div className="h-12 bg-gray-700 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredPlans.map((plan) => {
          return (
            <div 
              key={plan.id} 
              className={`bg-[#111114] rounded-xl shadow-lg border border-[#29292F] p-8 card-hover-effect relative overflow-hidden transition-all duration-300 hover:border-[#E11D48] hover:shadow-xl ${!plan.isActive ? 'opacity-60' : ''}`}
            >
              {/* Plan Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  {plan.branchName && selectedBranch === 'All Branches' && (
                    <div className="flex items-center space-x-2 mb-2">
                      <MapPin className="h-4 w-4 text-[#E11D48]" />
                      <span className="text-[#E11D48] text-sm font-medium">{plan.branchName} Branch</span>
                    </div>
                  )}
                  <p className="text-gray-400 text-sm">{plan.description}</p>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  plan.isActive 
                    ? 'bg-[#E11D48] bg-opacity-20 text-[#E11D48] border border-[#E11D48]' 
                    : 'bg-gray-700 text-gray-300 border border-[#29292F]'
                }`}>
                  {plan.isActive ? '✓ Active' : '○ Inactive'}
                </span>
              </div>

              {/* Pricing Section */}
              <div className="mb-8">
                <div className="flex items-baseline space-x-4 mb-3">
                  <span className="text-4xl font-bold text-white">₹{plan.price.toLocaleString()}</span>
                  <span className="text-gray-400 text-lg">/ {plan.duration}</span>
                </div>
              </div>

              {/* Features */}
              <div className="mb-8">
                <h4 className="font-semibold text-white mb-4 text-lg">Plan Features</h4>
                {plan.features && plan.features.length > 0 ? (
                  <ul className="space-y-3">
                    {plan.features.map((feature: string, featureIndex: number) => (
                      <li key={featureIndex} className="text-gray-300 flex items-center space-x-3">
                        <div className="w-2 h-2 bg-[#E11D48] rounded-full flex-shrink-0"></div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-gray-400 text-center py-4 italic">
                    No features available
                  </div>
                )}
              </div>

              {/* Subscribers Info */}
              <div className="mb-6 p-4 bg-black bg-opacity-30 rounded-lg border border-[#29292F]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="h-5 w-5 text-[#E11D48]" />
                    <span className="text-gray-400 text-sm">Active Subscribers</span>
                  </div>
                  <span className="font-bold text-white text-lg">{plan.subscribers}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-[#29292F]">
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => setSelectedPlan(plan)}
                    className="group flex items-center justify-center p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white rounded-lg transition-all duration-200 hover:shadow-md"
                    title="Edit Plan"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => togglePlanStatus(plan.id)}
                    disabled={isTogglingStatus && planToToggle?.id === plan.id}
                    className={`group flex items-center justify-center p-2 rounded-lg transition-all duration-200 hover:shadow-md ${
                      isTogglingStatus && planToToggle?.id === plan.id
                        ? 'opacity-80 cursor-not-allowed transform scale-95'
                        : plan.isActive 
                          ? 'bg-zinc-300 hover:bg-zinc-400 hover:scale-105 text-white' 
                          : 'bg-[#E11D48] hover:bg-[#FB7185] hover:scale-105 text-black'
                    }`}
                    title={plan.isActive ? 'Deactivate Plan' : 'Activate Plan'}
                  >
                    {isTogglingStatus && planToToggle?.id === plan.id ? (
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                    ) : plan.isActive ? (
                      <span className="text-xs font-medium px-2">Inactive</span>
                    ) : (
                      <span className="text-xs font-medium px-2">Active</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* Create/Edit Plan Modal */}
      {(showCreateModal || selectedPlan) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-[#111114] rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#29292F]">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-[#E11D48] rounded-lg">
                    <Plus className="h-6 w-6 text-black" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">
                    {selectedPlan ? 'Edit Plan' : 'Create New Plan'}
                  </h2>
                </div>
                <button 
                  onClick={() => {
                    setShowCreateModal(false);
                    setSelectedPlan(null);
                  }}
                  className="text-gray-400 hover:text-gray-300 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Plan Count *</label>
                  <input
                    type="number"
                    value={modalPlanCount}
                    onChange={(e) => setModalPlanCount(e.target.value === '' ? '' : Number(e.target.value))}
                    onFocus={(e) => e.target.value === '0' && setModalPlanCount('')}
                    className="w-full px-4 py-3 bg-[#19191D] text-white border border-[#29292F] rounded-lg focus:ring-2 focus:ring-[#E11D48] focus:border-transparent"
                    placeholder="0"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Plan Type *</label>
                  <select 
                    value={modalPlanType}
                    onChange={(e) => setModalPlanType(e.target.value)}
                    className="w-full px-4 py-3 bg-[#19191D] text-white border border-[#29292F] rounded-lg focus:ring-2 focus:ring-[#E11D48] focus:border-transparent"
                    required
                  >
                    <option value="">Select type</option>
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </select>
                </div>
                {/* Branch Selection - Hidden when only one branch */}
                {branches.length > 1 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Branch *</label>
                    <select 
                      value={modalSelectedBranch}
                      onChange={(e) => setModalSelectedBranch(e.target.value)}
                      disabled={isLoadingBranches}
                      className="w-full px-4 py-3 bg-[#19191D] text-white border border-[#29292F] rounded-lg focus:ring-2 focus:ring-[#E11D48] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                      required
                    >
                      {isLoadingBranches ? (
                        <option value="">Loading branches...</option>
                      ) : branches.length === 0 ? (
                        <option value="">No branches available</option>
                      ) : (
                        <>
                          <option value="">Please select the branch</option>
                          {branches.map((branch) => (
                            <option key={branch.id} value={branch.name}>{branch.name}</option>
                          ))}
                        </>
                      )}
                    </select>
                    {isLoadingBranches && (
                      <p className="text-xs text-gray-500 mt-1">Fetching available branches...</p>
                    )}
                  </div>
                )}
                {/* Hidden input to maintain branch value when dropdown is hidden */}
                {branches.length === 1 && (
                  <input type="hidden" name="modalSelectedBranch" value={modalSelectedBranch} />
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Price (₹) *</label>
                  <input
                    type="number"
                    value={modalPrice}
                    onChange={(e) => setModalPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-4 py-3 bg-[#19191D] text-white border border-[#29292F] rounded-lg focus:ring-2 focus:ring-[#E11D48] focus:border-transparent"
                    placeholder="Enter price"
                    required
                  />
                </div>
              </div>
              
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                <textarea
                  rows={3}
                  value={modalDescription}
                  onChange={(e) => setModalDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-[#19191D] text-white border border-[#29292F] rounded-lg focus:ring-2 focus:ring-[#E11D48] focus:border-transparent"
                  placeholder="Enter plan description"
                />
              </div>

              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-400 mb-2">Features</label>
                
                {/* Feature Input */}
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyPress={handleFeatureKeyPress}
                    className="flex-1 px-4 py-3 bg-[#19191D] text-white border border-[#29292F] rounded-lg focus:ring-2 focus:ring-[#E11D48] focus:border-transparent"
                    placeholder="Enter a feature name..."
                  />
                  <button
                    type="button"
                    onClick={addFeature}
                    className="px-6 py-3 bg-[#E11D48] hover:bg-[#FB7185] text-black rounded-lg transition-colors duration-200 font-medium"
                  >
                    Add Feature
                  </button>
                </div>

                {/* Feature Tags */}
                <div className="flex flex-wrap gap-2 min-h-[60px] p-3 bg-[#19191D] border border-[#29292F] rounded-lg">
                  {modalFeatures.length === 0 ? (
                    <span className="text-gray-500 text-sm italic">No features added yet. Add features using the input above.</span>
                  ) : (
                    modalFeatures.map((feature, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-2 px-3 py-1 bg-[#E11D48] text-black text-sm font-medium rounded-full"
                      >
                        {feature}
                        <button
                          type="button"
                          onClick={() => removeFeature(feature)}
                          className="text-black hover:text-zinc-300 transition-colors duration-200"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={modalIsActive}
                  onChange={(e) => setModalIsActive(e.target.checked)}
                  className="rounded border-[#29292F] bg-[#19191D] text-[#E11D48] focus:ring-[#E11D48]"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-400">
                  Plan is active and available for subscription
                </label>
              </div>

              <div className="mt-8 flex justify-end space-x-4">
                <button 
                  onClick={() => {
                    setShowCreateModal(false);
                    setSelectedPlan(null);
                  }}
                  className="px-6 py-3 border border-[#29292F] text-gray-300 rounded-lg hover:bg-[#19191D] transition-colors duration-200"
                  disabled={isCreatingPlan}
                >
                  Cancel
                </button>
                <button 
                  onClick={selectedPlan ? updateSubscriptionPlan : createSubscriptionPlan}
                  disabled={isCreatingPlan}
                  className={`px-6 py-3 bg-[#E11D48] text-black rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                    isCreatingPlan 
                      ? 'opacity-80 cursor-not-allowed transform scale-95' 
                      : 'hover:bg-[#FB7185] hover:scale-105'
                  }`}
                >
                  {isCreatingPlan && (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent"></div>
                  )}
                  {isCreatingPlan ? (
                    selectedPlan ? 'Updating...' : 'Creating...'
                  ) : (
                    selectedPlan ? 'Update Plan' : 'Create Plan'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && planToToggle && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-[#111114] rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-[#29292F] mb-4">
                  <svg className="h-6 w-6 text-[#E11D48]" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-white mb-2">
                  {planToToggle.isActive ? 'Deactivate Plan' : 'Activate Plan'}
                </h3>
                <p className="text-sm text-gray-400 mb-6">
                  Are you sure you want to {planToToggle.isActive ? 'deactivate' : 'activate'} the "{planToToggle.name}" subscription plan?
                  {planToToggle.isActive && (
                    <span className="block mt-2 text-[#FB7185]">
                      Deactivating will prevent new subscriptions to this plan.
                    </span>
                  )}
                </p>
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={cancelToggle}
                  className="flex-1 px-4 py-2 border border-[#29292F] text-gray-300 rounded-lg hover:bg-[#19191D] transition-colors duration-200"
                  disabled={isTogglingStatus}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmToggle}
                  disabled={isTogglingStatus}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                    isTogglingStatus
                      ? 'opacity-80 cursor-not-allowed transform scale-95'
                      : planToToggle.isActive
                        ? 'bg-zinc-300 hover:bg-zinc-400 hover:scale-105 text-white'
                        : 'bg-[#E11D48] hover:bg-[#FB7185] hover:scale-105 text-black'
                  }`}
                >
                  {isTogglingStatus && (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  )}
                  {isTogglingStatus 
                    ? (planToToggle.isActive ? 'Deactivating...' : 'Activating...') 
                    : (planToToggle.isActive ? 'Deactivate' : 'Activate')
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};

export default Subscriptions;
