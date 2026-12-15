import { TOP_NAV_LINKS } from '@/lib/types/model';
import { create } from 'zustand';

/**
 * This file defines a Zustand store for managing navigation UI state.
 * Theme and energy preferences are managed internally by `get-elementa-ui`.
 */
interface UIState {
    currentPage: TOP_NAV_LINKS | string | null;
}

interface UIActions {
    actions: {
        setCurrentPage: (page: TOP_NAV_LINKS | string) => void;
    };
}

const useUIStore = create<UIState & UIActions>((set) => ({
    currentPage: null,
    actions: {
        setCurrentPage: (page: TOP_NAV_LINKS | string) =>
            set({ currentPage: page })
    }
}));

export default useUIStore;
