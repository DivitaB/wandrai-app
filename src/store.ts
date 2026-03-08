import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Trip {
  id: string;
  destination: string;
  duration: number;
  budget: string;
  interests: string[];
  itinerary: string;
  createdAt: string;
}

interface AppState {
  savedTrips: Trip[];
  saveTrip: (trip: Trip) => void;
  deleteTrip: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      savedTrips: [],
      saveTrip: (trip) =>
        set((state) => ({ savedTrips: [trip, ...state.savedTrips] })),
      deleteTrip: (id) =>
        set((state) => ({
          savedTrips: state.savedTrips.filter((t) => t.id !== id),
        })),
    }),
    {
      name: 'wandr-storage',
    }
  )
);
