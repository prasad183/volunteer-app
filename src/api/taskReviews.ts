import { api } from "./client";

export type ReviewPayload = {
  taskId: string;
  volunteerId: string;
  participantName: string;
  participantPhone: string;
  rating: "Excellent" | "Good" | "Fair" | "Poor";
  improvements?: string[];
  comment?: string;
  raw?: any;
};

export async function submitTaskReview(payload: ReviewPayload) {
  try {
    const { data } = await api.post("/task-reviews", payload);
    return data;
  } catch (error) {
    console.error('[taskReviews] submitTaskReview failed', error);
    throw error;
  }
}

export async function checkTaskReviewStatus(
  taskId: string,
  participantPhone: string
) {
  try {
    const { data } = await api.get("/task-reviews/status", {
      params: { taskId, participantPhone },
    });
    return data as { exists: boolean; reviewId: string | null };
  } catch (error) {
    console.error('[taskReviews] checkTaskReviewStatus failed', error);
    throw error;
  }
}

export async function listReviewsByTask(taskId: string) {
  try {
    const { data } = await api.get(`/task-reviews/by-task/${taskId}`);
    return data;
  } catch (error) {
    console.error('[taskReviews] listReviewsByTask failed', error);
    throw error;
  }
}


