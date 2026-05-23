import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { AnalyticRecord } from '../types/database';

export interface MetricSeries {
  name: string;
  data: { label: string; value: number }[];
}

export function useAnalytics() {
  const [records, setRecords] = useState<AnalyticRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('analytics')
      .select('*')
      .order('timestamp', { ascending: true });
    if (err) setError(err.message);
    else setRecords(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  const getMetricSeries = (metricName: string): MetricSeries => {
    const filtered = records.filter(r => r.metric_name === metricName);
    return {
      name: metricName,
      data: filtered.map(r => ({
        label: new Date(r.timestamp).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        value: r.metric_value,
      })),
    };
  };

  const getLatestMetric = (metricName: string): number => {
    const filtered = records
      .filter(r => r.metric_name === metricName)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return filtered[0]?.metric_value ?? 0;
  };

  const getPreviousMetric = (metricName: string): number => {
    const filtered = records
      .filter(r => r.metric_name === metricName)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return filtered[1]?.metric_value ?? 0;
  };

  return { records, loading, error, fetchAnalytics, getMetricSeries, getLatestMetric, getPreviousMetric };
}
