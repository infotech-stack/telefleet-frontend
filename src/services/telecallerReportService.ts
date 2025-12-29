// services/telecallerReportService.ts
import api from "./headerApi";

export interface TelecallerReport {
  today: {
    date: string;
    completed: number;
    notPicked: number;
    interested: number;
    notInterested: number;
    totalCalls: number;
    assignedLeads: number;
  };
  last7Summary: {
    startDate: string;
    endDate: string;
    completed: number;
    notPicked: number;
    interested: number;
    notInterested: number;
    totalCalls: number;
    completedPct: number;
    interestRatioPct: number;
    conversionRateOverallPct: number;
    conversionRateOnCompletedPct: number;
  };
  monthSummary: {
    month: string;
    bestDay: string;
    bestDayCalls: number;
    interested: number;
    notInterested: number;
    totalCallsThisMonth: number;
    totalLeadsThisMonth: number;
    avgConversionRateThisMonthPct: number;
  };
  last7DailySeries: {
    date: string;
    totalCalls: number;
    completed: number;
    notPicked: number;
  }[];
}

// ✅ Fetch telecaller report stats
export const fetchTelecallerReportStats = async (
  userId: number,
  date?: string
): Promise<TelecallerReport | null> => {
  try {
    const url = date
      ? `/telecaller-reports/${userId}?date=${date}`
      : `/telecaller-reports/${userId}`;
    const response = await api.get(url);

    if (response.data.success) {
      return response.data.data as TelecallerReport;
    }
    return null;
  } catch (error) {
    console.error("Error fetching telecaller report stats:", error);
    return null;
  }
};
