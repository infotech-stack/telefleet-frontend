import api from "./headerApi"; // centralized axios instance with interceptors

// ---------------------- Types ----------------------
export interface TelecallerMessage {
  id: number;
  telecaller_id: number;
  telecaller_name: string;
  message: string;
  created_at: string;
}

// Payload for sending a message
export interface SendMessagePayload {
  message: string;
}

// ---------------------- Service Functions ----------------------

// Telecaller sends a message
export const sendMessage = async (payload: SendMessagePayload) => {
  try {
    const response = await api.post("/messages/send", payload);
    return response.data; // { success, message, data? }
  } catch (err: any) {
    console.error("Frontend Service Error (Send Message):", err);
    throw new Error(err.response?.data?.message || "Error sending message");
  }
};

// Admin or Supervisor fetches all messages
export const getMessages = async (): Promise<TelecallerMessage[]> => {
  try {
    const response = await api.get("/messages");
    return response.data.data; // array of messages
  } catch (err: any) {
    console.error("Frontend Service Error (Get Messages):", err);
    throw new Error(err.response?.data?.message || "Error fetching messages");
  }
};

// Telecaller fetches all their messages
export const getMyMessages = async (): Promise<TelecallerMessage[]> => {
  try {
    const response = await api.get("/messages/all");
    return response.data.data; // array of messages
  } catch (err: any) {
    console.error("Frontend Service Error (Get My Messages):", err);
    throw new Error(err.response?.data?.message || "Error fetching your messages");
  }
};

// Telecaller fetches specific message by ID
export const getMessageById = async (id: number): Promise<TelecallerMessage> => {
  try {
    const response = await api.get(`/messages/byId/${id}`);
    return response.data.data; // single message
  } catch (err: any) {
    console.error("Frontend Service Error (Get Message By Id):", err);
    throw new Error(err.response?.data?.message || "Error fetching message");
  }
};

// Telecaller deletes their message
export const deleteMessage = async (id: number): Promise<TelecallerMessage> => {
  try {
    const response = await api.delete(`/messages/delete/${id}`);
    return response.data.data; // deleted message info
  } catch (err: any) {
    console.error("Frontend Service Error (Delete Message):", err);
    throw new Error(err.response?.data?.message || "Error deleting message");
  }
};
