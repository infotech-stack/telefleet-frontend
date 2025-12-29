// src/services/dashboardService.ts
import api from "./headerApi"; // centralized axios instance with interceptors

// src/services/dashboardService.ts
export interface AnalyticsFilters {
  dateRange?: "today" | "yesterday" | "week" | "month" | "year" | "custom" | null |any;
  dateFrom?: string;
  dateTo?: string;
  telecaller?: string | null;   // use name instead of id
}
// Types
export interface OverallData {
  total_leads: number;
  called: number;
  picked: number;
  not_picked: number;
  interested: number;
  not_interested: number;
  conversion_rate: number;
   telecallers: string[];
}

export interface DetailedData {
  lead_date: string;
  call_date: string | null;
  telecaller: string | null;
  total_leads: number;
  called: number;
  picked: number;
  not_picked: number;
  interested: number;
  not_interested: number;
}

// Filters state
export interface FilterState {
  dateRange: AnalyticsFilters["dateRange"] | null;
  dateFrom: string;
  dateTo: string;
  telecaller: string | null;
}

export const fetchAnalyticsData = async (filters: AnalyticsFilters) => {
  try {
    const response = await api.get("/admin/analytics", { params: filters });
    // ✅ returns { overall, detailed }
    return response.data.data;
  } catch (err: any) {
    console.error("Frontend Service Error (Analytics):", err);
    throw new Error(err.response?.data?.message || "Error fetching analytics data");
  }
};
