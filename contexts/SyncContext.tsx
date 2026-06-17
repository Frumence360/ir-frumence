import React, { createContext, useContext, useEffect, useState } from 'react';

interface SyncContextType {
  isOnline: boolean;
  syncPendingData: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType>({ isOnline: true, syncPendingData: async () => {} });

export const useSync = () => useContext(SyncContext);

export const SyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);

  // Firestore handles offline mutations automatically if initialized with local cache.
  // This simple wrapper provides an interface for explicit offline syncing metrics or checks if needed.
  
  useEffect(() => {
    // Polling or NetInfo listener could go here
    setIsOnline(true);
  }, []);

  const syncPendingData = async () => {
    // Explicit queue processing goes here if not relying on Firestore background threads
    console.log("Synchronisation des données...");
  };

  return (
    <SyncContext.Provider value={{ isOnline, syncPendingData }}>
      {children}
    </SyncContext.Provider>
  );
};
