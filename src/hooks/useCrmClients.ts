import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { CrmClient, CrmClientInsert, CrmClientUpdate } from '../types/database';

export function useCrmClients() {
  const [clients, setClients] = useState<CrmClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('crm_clients')
      .select('*')
      .order('transaction_score', { ascending: false });
    if (err) setError(err.message);
    else setClients(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  const createClient = async (input: CrmClientInsert): Promise<CrmClient | null> => {
    const { data, error: err } = await supabase
      .from('crm_clients')
      .insert(input)
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    setClients(prev => [data, ...prev]);
    return data;
  };

  const updateClient = async (id: string, input: CrmClientUpdate): Promise<CrmClient | null> => {
    const { data, error: err } = await supabase
      .from('crm_clients')
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (err) { setError(err.message); return null; }
    setClients(prev => prev.map(c => c.id === id ? data : c));
    return data;
  };

  const deleteClient = async (id: string): Promise<boolean> => {
    const { error: err } = await supabase.from('crm_clients').delete().eq('id', id);
    if (err) { setError(err.message); return false; }
    setClients(prev => prev.filter(c => c.id !== id));
    return true;
  };

  return { clients, loading, error, fetchClients, createClient, updateClient, deleteClient };
}
