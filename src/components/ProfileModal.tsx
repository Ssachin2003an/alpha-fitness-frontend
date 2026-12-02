
import React, { useState, memo, useEffect } from 'react';
import { X, Save, Edit, User, AlertCircle, Mail, Phone, MapPin, CalendarDays, ShieldCheck } from 'lucide-react';
import Toast from './ui/Toast';
import CustomCalendar from './ui/CustomCalendar';
import { fetchCurrentUser, updateMe } from '../utils/apiConfig';

interface UserDetails {
  id: number;
  fullName: string;
  gender: string;
  email: string;
  phone: string;
  role: string;
  branchName: string;
  dob: string;
  createdAt: string;
  roleTitle?: string;
  joinDate?: string;
}

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserUpdated?: () => void;
  user?: {
    id: number;
    fullName: string;
    gender?: string;
    email?: string;
    phone?: string;
    role?: string;
    roleTitle?: string;
    branchName?: string;
    dob?: string;
    joinDate?: string;
    createdDate?: string;
    dateOfBirth?: string;
  };
}

const defaultUser: UserDetails = {
  id: 1,
  fullName: '',
  gender: '',
  email: '',
  phone: '',
  role: '',
  branchName: '',
  dob: '',
  createdAt: '',
  roleTitle: ''
};

const inputClass =
  'w-full min-h-[46px] rounded-xl border border-[#303030] bg-[#090909] px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-[#666666] focus:border-[#E11D48] focus:ring-2 focus:ring-white/10 disabled:opacity-50';

const labelClass =
  'mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E11D48]';

const ProfileModal: React.FC<ProfileModalProps> = memo(
  ({ isOpen, onClose, onUserUpdated, user: userProp }) => {
    const [user, setUser] = useState<UserDetails>(defaultUser);
    const [isEditing, setIsEditing] = useState(false);
    const [editableUser, setEditableUser] = useState<UserDetails>(defaultUser);
    const [isLoading, setIsLoading] = useState(false);
    const [animateIn, setAnimateIn] = useState(false);
    const [toastConfig, setToastConfig] = useState({
      message: '',
      type: 'success' as 'success' | 'error' | 'info',
      isVisible: false
    });
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      if (userProp) {
        const mappedUser: UserDetails = {
          id: userProp.id || 0,
          fullName: userProp.fullName || '',
          gender: userProp.gender || '',
          email: userProp.email || '',
          phone: userProp.phone || '',
          role: userProp.role || '',
          roleTitle: userProp.roleTitle || '',
          branchName: userProp.branchName || '',
          dob: userProp.dateOfBirth || userProp.dob || '',
          createdAt: userProp.createdDate || userProp.joinDate || ''
        };

        setUser(mappedUser);
        setEditableUser(mappedUser);
      }
    }, [userProp]);

    useEffect(() => {
      if (isOpen) {
        setAnimateIn(true);

        if (!userProp) {
          loadUserDetails();
        }
      } else {
        setAnimateIn(false);
        setIsEditing(false);
        setError(null);
      }
    }, [isOpen, userProp]);

    useEffect(() => {
      setEditableUser({ ...user });
    }, [user]);

    useEffect(() => {
      if (!isOpen) return;

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && !isLoading) {
          onClose();
        }
      };

      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';

      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = '';
      };
    }, [isOpen, isLoading, onClose]);

    const loadUserDetails = async () => {
      if (userProp) return;

      setIsLoading(true);
      setError(null);

      try {
        const responseData = await fetchCurrentUser();

        if (responseData.success && responseData.data) {
          const userData: UserDetails = {
            id: responseData.data.id || 1,
            fullName: responseData.data.fullName || '',
            role: responseData.data.role || '',
            email: responseData.data.email || '',
            phone: responseData.data.phone || '',
            gender: responseData.data.gender || '',
            dob: responseData.data.dob || '',
            branchName: responseData.data.branchName || '',
            createdAt: responseData.data.createdAt || '',
            roleTitle: responseData.data.role || '',
            joinDate: responseData.data.createdAt || ''
          };

          setUser(userData);
        } else {
          throw new Error(responseData.message || 'Failed to retrieve user details');
        }
      } catch (error: any) {
        console.error('Error fetching user details:', error);

        const message =
          error.message || 'An error occurred while fetching your profile';

        setError(message);
        setToastConfig({
          message,
          type: 'error',
          isVisible: true
        });
      } finally {
        setIsLoading(false);
      }
    };

    const fetchAndUpdateUserDetails = async () => {
      setError(null);

      try {
        const responseData = await fetchCurrentUser();

        if (responseData.success && responseData.data) {
          const userData: UserDetails = {
            id: responseData.data.id || 1,
            fullName: responseData.data.fullName || '',
            role: responseData.data.role || '',
            email: responseData.data.email || '',
            phone: responseData.data.phone || '',
            gender: responseData.data.gender || '',
            dob: responseData.data.dob || '',
            branchName: responseData.data.branchName || '',
            createdAt: responseData.data.createdAt || '',
            roleTitle: responseData.data.role || '',
            joinDate: responseData.data.createdAt || ''
          };

          setUser(userData);
        } else {
          throw new Error(
            responseData.message || 'Failed to retrieve updated user details'
          );
        }
      } catch (error: any) {
        console.error('Error fetching updated user details:', error);
      }
    };

    const handleInputChange = (
      e: React.ChangeEvent<HTMLInputElement>
    ) => {
      const { name, value } = e.target;

      setEditableUser(prev => ({
        ...prev,
        [name]: value
      }));

      if (error) setError(null);
    };

    const handleSave = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const updateData: any = {};

        if (editableUser.email !== user.email) {
          updateData.email = editableUser.email;
        }

        if (editableUser.phone !== user.phone) {
          updateData.phone = editableUser.phone;
        }

        if (editableUser.gender !== user.gender) {
          updateData.gender = editableUser.gender;
        }

        if (editableUser.dob !== user.dob) {
          updateData.dob = editableUser.dob;
        }

        if (Object.keys(updateData).length === 0) {
          setToastConfig({
            message: 'No changes detected to save',
            type: 'info',
            isVisible: true
          });

          setIsLoading(false);
          return;
        }

        const response = await updateMe(updateData);

        if (response.success) {
          await fetchAndUpdateUserDetails();

          if (onUserUpdated) {
            onUserUpdated();
          }

          setToastConfig({
            message: response.message || 'Profile updated successfully',
            type: 'success',
            isVisible: true
          });

          setIsEditing(false);
        } else {
          throw new Error(response.message || 'Failed to update profile');
        }
      } catch (error: any) {
        console.error('Error updating profile:', error);

        const errorMessage =
          error.message || 'An error occurred while updating your profile';

        const isEmailConflictError =
          errorMessage === 'Email already exists for another user';

        setError(errorMessage);

        setToastConfig({
          message: errorMessage,
          type: 'error',
          isVisible: true
        });

        if (isEmailConflictError) {
          try {
            await fetchAndUpdateUserDetails();
          } catch (refreshError) {
            console.error(
              'Failed to refresh user data after email conflict:',
              refreshError
            );
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    const formatDate = (date: string) => {
      if (!date) return '-';

      const parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) return '-';

      return parsedDate.toLocaleDateString();
    };

    const getInitial = () => {
      return user.fullName?.trim().charAt(0).toUpperCase() || 'U';
    };

    const getRoleStyle = () => {
      return user.role === 'Trainer'
        ? 'border-[#FDA4AF]/30 bg-[#FDA4AF]/10 text-[#FBC0CB]'
        : user.role === 'Admin'
          ? 'border-white/15 bg-white/10 text-white'
          : 'border-[#303030] bg-[#1B1B1B] text-[#E11D48]';
    };

    if (!isOpen) return null;

    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-md sm:p-5"
        onMouseDown={e => {
          if (e.target === e.currentTarget && !isLoading) {
            onClose();
          }
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
          className={`relative my-auto flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#303030] bg-[#121212] shadow-[0_30px_100px_rgba(0,0,0,0.7)] transition-all duration-300 sm:rounded-3xl ${
            animateIn
              ? 'translate-y-0 scale-100 opacity-100'
              : 'translate-y-4 scale-[0.98] opacity-0'
          }`}
        >
          {/* Accent line */}
          <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-[#FDA4AF] to-transparent" />

          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-[#303030] px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FDA4AF]/25 bg-[#FDA4AF]/10">
                <User className="h-5 w-5 text-[#FDA4AF]" />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FDA4AF]">
                  ALPHA FITNESS
                </p>
                <h2
                  id="profile-modal-title"
                  className="mt-0.5 text-xl font-bold tracking-tight text-white sm:text-2xl"
                >
                  My Profile
                </h2>
              </div>
            </div>

            <button
              onClick={onClose}
              disabled={isLoading}
              aria-label="Close profile"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#303030] bg-[#1B1B1B] text-[#E11D48] transition-all hover:border-[#FDA4AF]/50 hover:bg-[#FDA4AF]/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7 sm:py-7">
            <p className="mb-6 text-sm leading-relaxed text-[#858585]">
              {isEditing
                ? 'Update your personal information below.'
                : 'View and manage your personal information.'}
            </p>

            {/* Loading */}
            {isLoading && !error && (
              <div className="flex min-h-[260px] flex-col items-center justify-center gap-4">
                <div className="relative flex h-12 w-12 items-center justify-center">
                  <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#303030] border-t-[#FDA4AF]" />
                  <div className="h-2 w-2 rounded-full bg-[#FDA4AF]" />
                </div>

                <p className="text-sm font-medium text-[#E11D48]">
                  Loading profile data...
                </p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-[#666666] bg-[#1B1B1B] p-4">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FDA4AF]" />
                <div>
                  <p className="text-sm font-semibold text-[#FDA4AF]">
                    Unable to complete request
                  </p>
                  <p className="mt-1 break-words text-sm text-[#E11D48]">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {!isLoading && !error && (
              <>
                {/* Profile identity */}
                <div className="relative mb-7 overflow-hidden rounded-2xl border border-[#303030] bg-[#090909] p-5 sm:p-6">
                  <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-[#FDA4AF]/[0.07] blur-3xl" />

                  <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#FDA4AF]/30 bg-gradient-to-br from-[#FDA4AF]/25 to-[#1B1B1B] shadow-lg shadow-black/30">
                      <span className="text-3xl font-black text-white">
                        {getInitial()}
                      </span>
                      <span className="absolute -bottom-1.5 -right-1.5 h-4 w-4 rounded-full border-[3px] border-[#090909] bg-[#FDA4AF]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#858585]">
                        PROFILE OVERVIEW
                      </p>

                      <h3 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl">
                        {user.fullName || 'User'}
                      </h3>

                      <p className="mt-1 break-all text-sm text-[#E11D48]">
                        {user.email || 'No email available'}
                      </p>

                      <div className="mt-3 flex justify-center sm:justify-start">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${getRoleStyle()}`}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {user.role || 'Member'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div>
                  <div className="mb-4 flex items-center gap-3">
                    <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-white">
                      Personal Information
                    </h3>
                    <div className="h-px flex-1 bg-[#303030]" />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Gender */}
                    <div>
                      <label className={labelClass}>Gender</label>

                      {isEditing ? (
                        <select
                          name="gender"
                          value={editableUser.gender}
                          onChange={e =>
                            setEditableUser({
                              ...editableUser,
                              gender: e.target.value
                            })
                          }
                          className={inputClass}
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      ) : (
                        <div className="flex min-h-[46px] items-center rounded-xl border border-[#303030] bg-[#090909] px-4 py-3 text-sm text-white">
                          {user.gender || '-'}
                        </div>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className={labelClass}>Email Address</label>

                      {isEditing ? (
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858585]" />
                          <input
                            type="email"
                            name="email"
                            value={editableUser.email}
                            onChange={handleInputChange}
                            className={`${inputClass} pl-10`}
                            placeholder="Enter email address"
                          />
                        </div>
                      ) : (
                        <div className="flex min-h-[46px] items-center gap-3 rounded-xl border border-[#303030] bg-[#090909] px-4 py-3">
                          <Mail className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
                          <span className="break-all text-sm text-white">
                            {user.email || '-'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className={labelClass}>Phone Number</label>

                      {isEditing ? (
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858585]" />
                          <input
                            type="text"
                            name="phone"
                            value={editableUser.phone}
                            onChange={handleInputChange}
                            className={`${inputClass} pl-10`}
                            placeholder="Enter phone number"
                          />
                        </div>
                      ) : (
                        <div className="flex min-h-[46px] items-center gap-3 rounded-xl border border-[#303030] bg-[#090909] px-4 py-3">
                          <Phone className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
                          <span className="text-sm text-white">
                            {user.phone || '-'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Branch */}
                    <div>
                      <label className={labelClass}>Branch</label>

                      <div className="flex min-h-[46px] items-center gap-3 rounded-xl border border-[#303030] bg-[#090909] px-4 py-3">
                        <MapPin className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
                        <span className="text-sm text-white">
                          {user.branchName || '-'}
                        </span>
                      </div>
                    </div>

                    {/* Joining Date */}
                    <div>
                      <label className={labelClass}>Date of Joining</label>

                      <div className="flex min-h-[46px] items-center gap-3 rounded-xl border border-[#303030] bg-[#090909] px-4 py-3">
                        <CalendarDays className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
                        <span className="text-sm text-white">
                          {formatDate(user.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Date of Birth */}
                    <div>
                      <label className={labelClass}>Date of Birth</label>

                      {isEditing ? (
                        <CustomCalendar
                          value={
                            editableUser.dob
                              ? editableUser.dob.split('T')[0]
                              : ''
                          }
                          onChange={date =>
                            handleInputChange({
                              target: {
                                name: 'dob',
                                value: date
                              }
                            } as any)
                          }
                          placeholder="Select date of birth"
                        />
                      ) : (
                        <div className="flex min-h-[46px] items-center gap-3 rounded-xl border border-[#303030] bg-[#090909] px-4 py-3">
                          <CalendarDays className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
                          <span className="text-sm text-white">
                            {formatDate(user.dob)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Role */}
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Account Role</label>

                      <div className="flex min-h-[46px] items-center gap-3 rounded-xl border border-[#303030] bg-[#090909] px-4 py-3">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-[#FDA4AF]" />
                        <span className="text-sm text-white">
                          {user.role || '-'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer actions */}
          {!isLoading && !error && (
            <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-[#303030] bg-[#090909] px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
              {isEditing ? (
                <>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditableUser({ ...user });
                    }}
                    disabled={isLoading}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#303030] bg-[#1B1B1B] px-5 py-3 text-sm font-semibold text-[#E11D48] transition-all hover:border-white/20 hover:bg-[#222226] hover:text-white disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </button>

                  <button
                    onClick={handleSave}
                    disabled={isLoading}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#FDA4AF] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FDA4AF]/15 transition-all hover:bg-[#FFFFFF] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#FDA4AF] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FDA4AF]/15 transition-all hover:bg-[#FFFFFF] active:scale-[0.98]"
                >
                  <Edit className="h-4 w-4" />
                  Edit Profile
                </button>
              )}
            </div>
          )}
        </div>

        <Toast
          message={toastConfig.message}
          type={toastConfig.type}
          isVisible={toastConfig.isVisible}
          onClose={() =>
            setToastConfig(prev => ({
              ...prev,
              isVisible: false
            }))
          }
        />
      </div>
    );
  }
);

export default ProfileModal;
