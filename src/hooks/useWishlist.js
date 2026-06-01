import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getWishlist, toggleWishlist } from "../lib/api";

// Manages the current user's wishlist (favorites) IDs.
export function useWishlist() {
  const {
    user
  } = useAuth();
  const [ids, setIds] = useState([]);
  
  useEffect(() => {
    if (user) {
      getWishlist(user.id)
        .then(setIds)
        .catch(() => setIds([]));
    } else {
      setIds([]);
    }
  }, [user]);

  const toggle = useCallback(bookId => {
    if (!user) return false;
    
    const alreadyWishlisted = ids.includes(bookId);
    const updatedIds = alreadyWishlisted 
      ? ids.filter(id => id !== bookId) 
      : [...ids, bookId];
      
    setIds(updatedIds);
    
    // Background API call with rollback on failure
    toggleWishlist(user.id, bookId).catch(err => {
      console.error("Failed to toggle wishlist in backend:", err);
      // Rollback
      setIds(prev => prev.includes(bookId) ? prev.filter(id => id !== bookId) : [...prev, bookId]);
    });

    return !alreadyWishlisted;
  }, [user, ids]);

  return {
    ids,
    toggle,
    has: id => ids.includes(id)
  };
}
