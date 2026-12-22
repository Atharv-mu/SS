import React, { createContext, useState, useEffect, useContext } from 'react';
import { Platform } from 'react-native';

const API_BASE_URL = 'http://localhost:5001/api';

export type ScreenType =
  | 'LOGIN'
  | 'DONOR_HOME'
  | 'DONOR_POST'
  | 'DONOR_SCHEDULE'
  | 'DONOR_HISTORY'
  | 'NGO_HOME'
  | 'NGO_SEARCH'
  | 'NGO_MAP'
  | 'NGO_DETAILS'
  | 'NGO_CLAIMS'
  | 'NGO_HISTORY';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'donor' | 'ngo';
  phone: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface Donation {
  id: string;
  donor_id: string;
  donor_name?: string;
  donor_phone?: string;
  donor_email?: string;
  donor_address?: string;
  donor_latitude?: number;
  donor_longitude?: number;
  category: string;
  weight: number;
  fresh_for: number;
  packaging: number;
  image_url: string;
  pickup_date: string;
  pickup_time: string;
  gate_instructions?: string;
  recurrence?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  created_at?: string;
}

export interface Claim {
  id: string;
  donation_id: string;
  ngo_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  created_at?: string;
  category?: string;
  weight?: number;
  fresh_for?: number;
  pickup_date?: string;
  pickup_time?: string;
  gate_instructions?: string;
  donation_status?: string;
  image_url?: string;
  donor_name?: string;
  donor_address?: string;
  donor_phone?: string;
  ngo_name?: string;
  ngo_phone?: string;
}

interface AppContextProps {
  user: User | null;
  token: string | null;
  donations: Donation[];
  claims: Claim[];
  isLoading: boolean;
  isBackendConnected: boolean;
  currentScreen: ScreenType;
  selectedDonationId: string | null;
  searchQuery: string;
  selectedCategory: string | null;
  activeTabNGOClaims: string;
  
  // Navigation & UI Actions
  navigateTo: (screen: ScreenType) => void;
  setSelectedDonationId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  setActiveTabNGOClaims: (tab: string) => void;

  // Business Actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (userData: Omit<User, 'id'> & { password: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  fetchDonations: () => Promise<void>;
  createDonation: (donationData: Omit<Donation, 'id' | 'donor_id' | 'status'>) => Promise<boolean>;
  submitClaimRequest: (donationId: string) => Promise<{ success: boolean; error?: string }>;
  fetchClaims: () => Promise<void>;
  updateClaimStatus: (claimId: string, status: 'approved' | 'rejected' | 'completed') => Promise<void>;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

// Local Mock Data representing Figma screens
const MOCK_DONORS = [
  { id: 'user-donor-1', name: 'ABC Bakery', phone: '9876543210', address: 'Okhla Phase 2, Delhi', latitude: 28.5355, longitude: 77.2638 },
  { id: 'user-donor-2', name: 'XYZ Bakery', phone: '9866488290', address: 'Connaught Place, Delhi', latitude: 28.6299, longitude: 77.2183 },
  { id: 'user-donor-3', name: 'ABC Cafe', phone: '9888877777', address: 'Saket District Centre, Delhi', latitude: 28.5222, longitude: 77.2144 }
];

const INITIAL_DONATIONS: Donation[] = [
  {
    id: 'don-1',
    donor_id: 'user-donor-2',
    donor_name: 'XYZ Bakery',
    donor_phone: '9866488290',
    donor_address: 'Connaught Place, Delhi',
    donor_latitude: 28.6299,
    donor_longitude: 77.2183,
    category: 'BAKERY/GRAINS',
    weight: 12,
    fresh_for: 1,
    packaging: 1,
    image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600',
    pickup_date: '2026-05-22',
    pickup_time: '13:00-14:00',
    gate_instructions: 'Bring large baskets. Enter from parking gate.',
    recurrence: 'none',
    status: 'pending'
  },
  {
    id: 'don-2',
    donor_id: 'user-donor-3',
    donor_name: 'ABC Cafe',
    donor_phone: '9888877777',
    donor_address: 'Saket District Centre, Delhi',
    donor_latitude: 28.5222,
    donor_longitude: 77.2144,
    category: 'MEAT/PROTEIN',
    weight: 2,
    fresh_for: 2,
    packaging: 1,
    image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600',
    pickup_date: '2026-05-22',
    pickup_time: '13:00-14:00',
    gate_instructions: 'Packaging is included, keep refrigerated.',
    recurrence: 'none',
    status: 'pending'
  },
  {
    id: 'don-3',
    donor_id: 'user-donor-1',
    donor_name: 'ABC Bakery',
    donor_phone: '9876543210',
    donor_address: 'Okhla Phase 2, Delhi',
    donor_latitude: 28.5355,
    donor_longitude: 77.2638,
    category: 'PREPARED MEAL',
    weight: 3,
    fresh_for: 1,
    packaging: 1,
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
    pickup_date: '2026-05-21',
    pickup_time: '11:00-13:00',
    gate_instructions: 'Gate 2. Ask for Kitchen lead.',
    recurrence: 'daily',
    status: 'approved'
  }
];

const INITIAL_CLAIMS: Claim[] = [
  {
    id: 'claim-1',
    donation_id: 'don-3',
    ngo_id: 'user-ngo-1',
    status: 'approved',
    category: 'PREPARED MEAL',
    weight: 3,
    pickup_date: '2026-05-21',
    pickup_time: '11:00-13:00',
    donor_name: 'ABC Bakery',
    donor_address: 'Okhla Phase 2, Delhi',
    donor_phone: '9876543210',
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'
  }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [donations, setDonations] = useState<Donation[]>(INITIAL_DONATIONS);
  const [claims, setClaims] = useState<Claim[]>(INITIAL_CLAIMS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('LOGIN');
  const [selectedDonationId, setSelectedDonationId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeTabNGOClaims, setActiveTabNGOClaims] = useState<string>('all');

  // Test backend connection on startup
  useEffect(() => {
    const testConnection = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/donations`, {
          headers: { 'Authorization': 'Bearer test' }
        });
        // Connect succeeds even if unauthorized
        console.log('Connected to backend API successfully.');
        setIsBackendConnected(true);
      } catch (err) {
        console.log('Backend not detected. Using optimized local mock state fallback.');
        setIsBackendConnected(false);
      }
    };
    testConnection();
  }, []);

  const navigateTo = (screen: ScreenType) => {
    setCurrentScreen(screen);
  };

  // Auth Operations
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        setIsLoading(false);
        if (res.ok) {
          setToken(data.token);
          setUser(data.user);
          navigateTo(data.user.role === 'donor' ? 'DONOR_HOME' : 'NGO_HOME');
          return { success: true };
        } else {
          return { success: false, error: data.error || 'Login failed' };
        }
      } catch (err) {
        console.log('Backend login failed, using local mock verification.', err);
      }
    }

    // Mock Login
    setIsLoading(false);
    if (email.includes('donor')) {
      const mockUser: User = {
        id: 'user-donor-1',
        name: 'ABC Bakery',
        email: email,
        role: 'donor',
        phone: '9876543210',
        address: 'Okhla Phase 2, Delhi',
        latitude: 28.5355,
        longitude: 77.2638
      };
      setUser(mockUser);
      setToken('mock-jwt-donor');
      navigateTo('DONOR_HOME');
      return { success: true };
    } else if (email.includes('ngo') || email.includes('charity')) {
      const mockUser: User = {
        id: 'user-ngo-1',
        name: 'Feed The Need NGO',
        email: email,
        role: 'ngo',
        phone: '9999888877',
        address: 'Okhla Extension, Delhi',
        latitude: 28.5484,
        longitude: 77.2882
      };
      setUser(mockUser);
      setToken('mock-jwt-ngo');
      navigateTo('NGO_HOME');
      return { success: true };
    }
    return { success: false, error: 'User not found. Use "donor@surplus.com" or "ngo@surplus.com" to test!' };
  };

  const register = async (userData: Omit<User, 'id'> & { password: string }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData)
        });
        const data = await res.json();
        setIsLoading(false);
        if (res.ok) {
          setToken(data.token);
          setUser(data.user);
          navigateTo(data.user.role === 'donor' ? 'DONOR_HOME' : 'NGO_HOME');
          return { success: true };
        } else {
          return { success: false, error: data.error || 'Registration failed' };
        }
      } catch (err) {
        console.log('Backend signup failed, using local mock.', err);
      }
    }

    // Mock Registration
    setIsLoading(false);
    const mockUser: User = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      ...userData
    };
    setUser(mockUser);
    setToken('mock-jwt-token');
    navigateTo(mockUser.role === 'donor' ? 'DONOR_HOME' : 'NGO_HOME');
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    navigateTo('LOGIN');
  };

  // Donations Operations
  const fetchDonations = async () => {
    if (!token) return;
    setIsLoading(true);
    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE_URL}/donations`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setDonations(data);
        }
      } catch (err) {
        console.error('Fetch donations error:', err);
      }
    }
    setIsLoading(false);
  };

  const createDonation = async (donationData: Omit<Donation, 'id' | 'donor_id' | 'status'>): Promise<boolean> => {
    if (!user || !token) return false;
    setIsLoading(true);

    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE_URL}/donations`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(donationData)
        });
        setIsLoading(false);
        if (res.ok) {
          await fetchDonations();
          return true;
        }
        return false;
      } catch (err) {
        console.error('Create donation error:', err);
      }
    }

    // Mock Create
    const newDon: Donation = {
      id: 'don_' + Math.random().toString(36).substr(2, 9),
      donor_id: user.id,
      donor_name: user.name,
      donor_phone: user.phone,
      donor_address: user.address,
      donor_latitude: user.latitude,
      donor_longitude: user.longitude,
      status: 'pending',
      ...donationData
    };

    setDonations(prev => [newDon, ...prev]);
    setIsLoading(false);
    return true;
  };

  // Claims Operations
  const fetchClaims = async () => {
    if (!token) return;
    setIsLoading(true);
    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE_URL}/claims/my-claims`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setClaims(data);
        }
      } catch (err) {
        console.error('Fetch claims error:', err);
      }
    }
    setIsLoading(false);
  };

  const submitClaimRequest = async (donationId: string): Promise<{ success: boolean; error?: string }> => {
    if (!user || !token) return { success: false, error: 'Unauthorized' };
    setIsLoading(true);

    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE_URL}/claims`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ donation_id: donationId })
        });
        const data = await res.json();
        setIsLoading(false);
        if (res.ok) {
          await fetchClaims();
          return { success: true };
        } else {
          return { success: false, error: data.error };
        }
      } catch (err) {
        console.error('Submit claim error:', err);
      }
    }

    // Mock Claim
    const exists = claims.some(c => c.donation_id === donationId && c.ngo_id === user.id);
    if (exists) {
      setIsLoading(false);
      return { success: false, error: 'You have already claimed this item!' };
    }

    const donation = donations.find(d => d.id === donationId);
    if (!donation) {
      setIsLoading(false);
      return { success: false, error: 'Donation not found' };
    }

    const newClaim: Claim = {
      id: 'claim_' + Math.random().toString(36).substr(2, 9),
      donation_id: donationId,
      ngo_id: user.id,
      status: 'pending',
      category: donation.category,
      weight: donation.weight,
      pickup_date: donation.pickup_date,
      pickup_time: donation.pickup_time,
      image_url: donation.image_url,
      donor_name: donation.donor_name,
      donor_address: donation.donor_address,
      donor_phone: donation.donor_phone
    };

    setClaims(prev => [newClaim, ...prev]);
    
    // Update donation status to show requested
    setDonations(prev =>
      prev.map(d => (d.id === donationId ? { ...d, status: 'approved' } : d))
    );

    setIsLoading(false);
    return { success: true };
  };

  const updateClaimStatus = async (claimId: string, status: 'approved' | 'rejected' | 'completed') => {
    if (!token) return;
    setIsLoading(true);

    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE_URL}/claims/${claimId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        });
        if (res.ok) {
          await fetchClaims();
          await fetchDonations();
        }
      } catch (err) {
        console.error('Update claim status error:', err);
      }
    } else {
      // Mock update
      setClaims(prev =>
        prev.map(c => (c.id === claimId ? { ...c, status } : c))
      );
      
      const claim = claims.find(c => c.id === claimId);
      if (claim && status === 'approved') {
        setDonations(prev =>
          prev.map(d => (d.id === claim.donation_id ? { ...d, status: 'approved' } : d))
        );
      }
    }
    setIsLoading(false);
  };

  // Sync state on login
  useEffect(() => {
    if (token) {
      fetchDonations();
      fetchClaims();
    }
  }, [token, isBackendConnected]);

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        donations,
        claims,
        isLoading,
        isBackendConnected,
        currentScreen,
        selectedDonationId,
        searchQuery,
        selectedCategory,
        activeTabNGOClaims,
        navigateTo,
        setSelectedDonationId,
        setSearchQuery,
        setSelectedCategory,
        setActiveTabNGOClaims,
        login,
        register,
        logout,
        fetchDonations,
        createDonation,
        submitClaimRequest,
        fetchClaims,
        updateClaimStatus
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
