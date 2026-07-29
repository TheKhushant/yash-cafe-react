import { create } from "zustand";

interface SuperAdminScopeState {
  selectedAdminId: string | null;
  selectedVenueId: string | null;
  fromDate: string;
  toDate: string;

  setSelectedAdminId: (adminId: string | null) => void;
  setSelectedVenueId: (venueId: string | null) => void;
  setDateRange: (fromDate: string, toDate: string) => void;
  resetScope: () => void;
}

export const useSuperAdminScopeStore = create<SuperAdminScopeState>((set) => ({
  selectedAdminId: null,
  selectedVenueId: null,
  fromDate: "",
  toDate: "",

  setSelectedAdminId: (selectedAdminId) => set({ selectedAdminId }),

  setSelectedVenueId: (selectedVenueId) => set({ selectedVenueId }),

  setDateRange: (fromDate, toDate) =>
    set({
      fromDate,
      toDate,
    }),

  resetScope: () =>
    set({
      selectedAdminId: null,
      selectedVenueId: null,
      fromDate: "",
      toDate: "",
    }),
}));