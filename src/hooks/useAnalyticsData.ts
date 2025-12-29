// src/hooks/useAnalyticsData.ts
import { useState, useEffect, useMemo, useCallback } from "react";
import { fetchAnalyticsData, type AnalyticsFilters } from "../services/adminAnalysticsService";

export default function useAnalyticsData() {
  const [filters, setFilters] = useState({
    dateRange: "week",
    dateFrom: "",
    dateTo: "",
    telecaller: null,
  });
  const [overall, setOverall] = useState<any>(null);
  const [detailed, setDetailed] = useState<any[]>([]);
  const [telecallers, setTelecallers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ROWS_PER_PAGE = 7;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAnalyticsData(filters as AnalyticsFilters);
      setOverall(data.overall ?? null);
      setDetailed(data.detailed ?? []);
      setTelecallers(
        Array.from(
          new Set(data.detailed?.map((d: any) => d.telecaller).filter(Boolean))
        )
      );
    } catch (err) {
      // handle error
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [filters, loadData]);

  const totals = overall || {
    total_leads: 0,
    called: 0,
    picked: 0,
    not_picked: 0,
    interested: 0,
    not_interested: 0,
    conversion_rate: 0,
  };

  const pieData = totals.picked + totals.not_picked > 0
    ? [
        { name: "Picked", value: totals.picked, color: "#10b981" },
        { name: "Not Picked", value: totals.not_picked, color: "#ef4444" },
      ]
    : [{ name: "No Data", value: 1, color: "#e5e7eb" }];
  const interestData = totals.interested + totals.not_interested > 0
    ? [
        { name: "Interested", value: totals.interested, color: "#3b82f6" },
        { name: "Not Interested", value: totals.not_interested, color: "#6b7280" },
      ]
    : [{ name: "No Data", value: 1, color: "#e5e7eb" }];

  const trendData = useMemo(() => {
    if (detailed.length === 0) {
      return [{ date: "No Data", leads: 0, called: 0, picked: 0, interested: 0 }];
    }
    return detailed.map(d => ({
      date: new Date(d.lead_date || d.call_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      leads: d.total_leads,
      called: d.called,
      picked: d.picked,
      interested: d.interested,
    }));
  }, [detailed]);

  const telecallerData = telecallers.length > 0
    ? telecallers.map(tc => {
        const items = detailed.filter(d => d.telecaller === tc);
        const sums = items.reduce((sum, d) => ({
          totalLeads: sum.totalLeads + d.total_leads,
          called: sum.called + d.called,
          picked: sum.picked + d.picked,
          interested: sum.interested + d.interested,
        }), { totalLeads: 0, called: 0, picked: 0, interested: 0 });
        return {
          name: tc,
          ...sums,
          pickRate: sums.called ? (sums.picked / sums.called) * 100 : 0,
          interestRate: sums.picked ? (sums.interested / sums.picked) * 100 : 0,
        };
      })
    : [{ name: "No Data", totalLeads: 0, called: 0, picked: 0, interested: 0, pickRate: 0, interestRate: 0 }];

  const totalPages = Math.ceil(detailed.length / ROWS_PER_PAGE);
  const paginatedData = detailed.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);

  const resetFilters = useCallback(() => {
    setFilters({
      dateRange: "week",
      dateFrom: "",
      dateTo: "",
      telecaller: null,
    });
    setCurrentPage(1);
  }, []);

  const handleFilterChange = useCallback((key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    if (key !== "telecaller") setCurrentPage(1);
  }, []);

  const formatDateForDisplay = (dateString: string | null) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
    } catch {
      return "-";
    }
  };

  return {
    filters, setFilters, telecallers, loading, totals,
    trendData, pieData, interestData, telecallerData,
    detailed, currentPage, setCurrentPage, totalPages, paginatedData,
    resetFilters, handleFilterChange, formatDateForDisplay,
  };
}
