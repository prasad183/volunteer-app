import { api } from "./client";

interface ShiftHistoryParams {
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export async function checkIn(volunteerId: string, eventId?: string) {
  try {
    const { data } = await api.post("/shifts/checkin", { volunteerId, eventId });
    return data;
  } catch (error) {
    console.error('[shifts] checkIn failed', error);
    throw error;
  }
}

export async function startBreak(volunteerId: string, breakType?: string) {
  try {
    const { data } = await api.post("/shifts/start-break", { volunteerId, breakType });
    return data;
  } catch (error) {
    console.error('[shifts] startBreak failed', error);
    throw error;
  }
}

export async function endBreak(volunteerId: string) {
  try {
    const { data } = await api.post("/shifts/end-break", { volunteerId });
    return data;
  } catch (error) {
    console.error('[shifts] endBreak failed', error);
    throw error;
  }
}

export async function checkout(volunteerId: string) {
  try {
    const { data } = await api.post("/shifts/checkout", { volunteerId });
    return data;
  } catch (error) {
    console.error('[shifts] checkout failed', error);
    throw error;
  }
}

export async function getTodayShift(volunteerId: string) {
  try {
    const { data } = await api.get("/shifts/today", { params: { volunteerId } });
    return data;
  } catch (error) {
    console.error('[shifts] getTodayShift failed', error);
    throw error;
  }
}

export async function getShiftHistory(
  volunteerId: string,
  params: ShiftHistoryParams = {}
) {
  try {
    const { data } = await api.get("/shifts/history", {
      params: { volunteerId, ...params },
    });
    return data;
  } catch (error) {
    console.error('[shifts] getShiftHistory failed', error);
    throw error;
  }
}


