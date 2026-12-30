import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { readHotelData, resetHotelData, writeHotelData } from '../lib/localStore';

const HotelDataContext = createContext(null);

export function HotelDataProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState('');
  const dataRef = useRef(null);

  useEffect(() => {
    try {
      const saved = readHotelData();
      dataRef.current = saved;
      setData(saved);
    } catch (error) {
      setStorageError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateData = useCallback((updater) => {
    if (!dataRef.current) throw new Error('Demo data is unavailable. Reset the demo to continue.');
    const next = typeof updater === 'function' ? updater(dataRef.current) : updater;
    writeHotelData(next);
    dataRef.current = next;
    setData(next);
    setStorageError('');
    return next;
  }, []);

  const resetData = useCallback(() => {
    const fresh = resetHotelData();
    dataRef.current = fresh;
    setData(fresh);
    setStorageError('');
    return fresh;
  }, []);

  return (
    <HotelDataContext.Provider value={{ data, loading, storageError, updateData, resetData }}>
      {children}
    </HotelDataContext.Provider>
  );
}

export function useHotelData() {
  const context = useContext(HotelDataContext);
  if (!context) throw new Error('useHotelData must be used within HotelDataProvider');
  return context;
}
