
// src/services/dashboardService.ts
import api from './headerApi'; // use the centralized axios instance with interceptor


// Create user
export const dashboardDetails = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};


export interface TelecallerDashboard {
  user_id: number;
  is_active: boolean;
  today: {
    total_calls: number;
    completed_calls: number;
    not_picked_calls: number;
    assigned_leads: number;
    conversion_rate: number;
  };
  recent_calls: {
    id: number;
    lead_name: string;
    lead_category: string;
    call_duration: string | any;
    call_status: string;
    lead_outcome: string;
    call_time: string;
  }[];
  overall: {
    overall_leads: number;
    total_calls: number;
    completed_calls: number;
    not_picked_calls: number;
    interested: number;
    not_interested: number;
  };
}

// ✅ Fetch telecaller dashboard stats
export const fetchTelecallerDashboardStats = async (
  userId: number
): Promise<TelecallerDashboard | null> => {
  try {
    const url = `/telecaller-reports/dashboard/${userId}`;
    const response = await api.get(url);

    if (response.data.success) {
      return response.data.data as TelecallerDashboard;
    }
    return null;
  } catch (error) {
    console.error("Error fetching telecaller dashboard stats:", error);
    return null;
  }
};
