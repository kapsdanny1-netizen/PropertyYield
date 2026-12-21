"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface WishlistState {
  ids: string[];
  setIds: (ids: string[]) => void;
  toggleLocal: (id: string) => boolean; // returns new wishlisted boolean
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      setIds: (ids) => set({ ids: Array.from(new Set(ids)) }),
      toggleLocal: (id) => {
        const has = get().ids.includes(id);
        const next = has ? get().ids.filter((x) => x !== id) : [...get().ids, id];
        set({ ids: next });
        return !has;
      },
    }),
    {
      name: "py-wishlist",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
