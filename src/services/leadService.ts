// src/services/leadService.ts
import api from './headerApi';
import type { LeadsApiResponse } from "../types/leadTypes";

// Fetch all leads
export const getAllLeads = async (): Promise<LeadsApiResponse> => {
  try {
    const response = await api.get("/leads/all");
    return response.data;
  } catch (error) {
    throw new Error("Failed to fetch leads");
  }
};

// Reassign a lead to a different telecaller
export const reassignLead = async (
  uniqueQueryId: string,
  telecallerName: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await api.post("/leads/reassign", {
      uniqueQueryId,
      telecallerName
    });

    return response.data;
  } catch (error: any) {
    // Try to extract meaningful error message from Axios
    const message =
      error.response?.data?.message ||
      error.message ||
      "Failed to reassign lead";
    throw new Error(message);
  }
};

// Fetch leads assigned to the current telecaller
export const getLeadsForCurrentTelecaller = async () => {
  const telecallerId = sessionStorage.getItem("id");
  if (!telecallerId) {
    throw new Error("Telecaller ID not found in session storage");
  }

  try {
    const response = await api.get(`/leads/telecaller/${telecallerId}`);
    
    // Check if the response structure matches what we expect
    if (response.data && response.data.success) {
      const leadsData = response.data.data;
      
      // Handle different possible response structures
      let allLeads: any[] = [];
      let counts = {
        assigned: 0,
        completed: 0,
        not_picked: 0,
        reassigned: 0,
        pending: 0,
        total_leads: 0
      };

      // If data is nested under a 'leads' property
      if (leadsData && leadsData.leads && leadsData.leads.data) {
        const nestedData = leadsData.leads.data;
        
        allLeads = [
          ...(nestedData.assigned?.leads || []),
          ...(nestedData.completed?.leads || []),
          ...(nestedData.not_picked?.leads || []),
          ...(nestedData.reassigned?.leads || []),
          ...(nestedData.pending?.leads || [])
        ];
        
        counts = {
          assigned: nestedData.assigned?.count || 0,
          completed: nestedData.completed?.count || 0,
          not_picked: nestedData.not_picked?.count || 0,
          reassigned: nestedData.reassigned?.count || 0,
          pending: nestedData.pending?.count || 0,
          total_leads: nestedData.total_leads || 0
        };
      } 
      // If data is directly in the response
      else if (leadsData && typeof leadsData === 'object') {
        allLeads = [
          ...(leadsData.assigned?.leads || []),
          ...(leadsData.completed?.leads || []),
          ...(leadsData.not_picked?.leads || []),
          ...(leadsData.reassigned?.leads || []),
          ...(leadsData.pending?.leads || [])
        ];
        
        counts = {
          assigned: leadsData.assigned?.count || 0,
          completed: leadsData.completed?.count || 0,
          not_picked: leadsData.not_picked?.count || 0,
          reassigned: leadsData.reassigned?.count || 0,
          pending: leadsData.pending?.count || 0,
          total_leads: leadsData.total_leads || 0
        };
      }
      
      return {
        leads: allLeads,
        counts
      };
    } else {
      throw new Error("Invalid response format from server");
    }
  } catch (error: any) {
    console.error("API Error:", error);
    throw new Error(error.response?.data?.message || "Failed to fetch leads");
  }
};