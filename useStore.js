import { create } from 'zustand';

const useStore = create((set) => ({
  // Auth State
  user: null,
  token: localStorage.getItem('deepshield_token') || null,
  isAuthenticated: !!localStorage.getItem('deepshield_token'),
  login: (userData, token) => {
    localStorage.setItem('deepshield_token', token);
    set({ user: userData, token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('deepshield_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  // App State
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),

  loadingText: 'Analyzing with AI...',
  setLoadingText: (text) => set({ loadingText: text }),

  // Results State
  currentScan: null,
  setCurrentScan: (scanData) => set({ currentScan: scanData }),
  
  // Dashboard State
  dashboardStats: null,
  setDashboardStats: (stats) => set({ dashboardStats: stats }),
}));

export default useStore;
