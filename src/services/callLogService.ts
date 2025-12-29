import api from "./headerApi";

export interface CallLogPayload {
  leadId: number;
  telecallerId: number;
  callStatusId: number;
  leadOutcomeId?: number | null;
  callDuration?: string | null; // "HH:MM:SS"
  notes?: string | null;
}

// ✅ Create a new call log
export const createCallLog = async (payload: CallLogPayload) => {
  const response = await api.post("/call-logs/add", payload);
  return response.data;
};

// ✅ Get all call logs for a lead
export const getCallLogsByLead = async (leadId: number) => {
  const response = await api.get(`/call-logs/lead/${leadId}`);
  return response.data;
};
export const getCallLogsByTelecaller = async(telecallerId:number) =>{
  const response = await api.get(`/call-logs/telecaller/${telecallerId}`);
  return response.data;
}



export interface CallLog {
  id: number;
  call_time: string;
  call_duration: {
    hours: any;
    minutes?: number;
    seconds?: number;
  };
  notes: string;
  telecaller_name: string;
  sender_name: string;
  sender_mobile: string;
  sender_address: string;
  category: string;
  call_status: string;
  lead_outcome: string;
}

export const fetchCallHistory = async (): Promise<CallLog[]> => {
  try {
    const response = await api.get("/call-logs");
    if (response.data.success) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    console.error("Error fetching call history:", error);
    return [];
  }
};
