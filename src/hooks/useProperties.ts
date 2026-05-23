import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Property, PropertyInsert, PropertyUpdate } from '../types/database';

export function useProperties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setProperties(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const createProperty = async (input: PropertyInsert): Promise<Property | null> => {
    const { data, error: err } = await supabase
      .from('properties')
      .insert(input)
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    setProperties(prev => [data, ...prev]);
    return data;
  };

  const updateProperty = async (id: string, input: PropertyUpdate): Promise<Property | null> => {
    const { data, error: err } = await supabase
      .from('properties')
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    setProperties(prev => prev.map(p => p.id === id ? data : p));
    return data;
  };

  const deleteProperty = async (id: string): Promise<boolean> => {
    const { error: err } = await supabase.from('properties').delete().eq('id', id);
    if (err) { setError(err.message); return false; }
    setProperties(prev => prev.filter(p => p.id !== id));
    return true;
  };

  return { properties, loading, error, fetchProperties, createProperty, updateProperty, deleteProperty };
}
