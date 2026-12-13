import { getToken } from "./auth-token";
import type {
  CoursePathResponse,
  HeartRefillResponse,
  LeaderboardResponse,
  LessonCompleteRequest,
  LessonCompleteResponse,
  LessonResponse,
  MeResponse,
  ProfileResponse,
  TokenResponse,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let detail = res.statusText || "Request failed";
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") detail = data.detail;
    } catch {
      // Ignore non-JSON error responses
    }
    throw new ApiError(res.status, detail);
  }

  return (await res.json()) as T;
}

export function loginGuest(demo = false): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/guest", {
    method: "POST",
    body: JSON.stringify({ demo }),
  });
}

export function loginGoogle(idToken: string): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ id_token: idToken }),
  });
}

export function fetchMe(): Promise<MeResponse> {
  return apiFetch<MeResponse>("/me");
}

export function switchCourse(courseId: number): Promise<MeResponse> {
  return apiFetch<MeResponse>("/me/course", {
    method: "POST",
    body: JSON.stringify({ course_id: courseId }),
  });
}

export function fetchCoursePath(): Promise<CoursePathResponse> {
  return apiFetch<CoursePathResponse>("/course/path");
}

export function fetchLesson(lessonId: number): Promise<LessonResponse> {
  return apiFetch<LessonResponse>(`/lessons/${lessonId}`);
}

export function refillHearts(midLesson = false): Promise<HeartRefillResponse> {
  return apiFetch<HeartRefillResponse>("/hearts/refill", {
    method: "POST",
    body: JSON.stringify({ mid_lesson: midLesson }),
  });
}

export function completeLesson(
  lessonId: number,
  body: LessonCompleteRequest
): Promise<LessonCompleteResponse> {
  return apiFetch<LessonCompleteResponse>(`/lessons/${lessonId}/complete`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function fetchLeaderboard(): Promise<LeaderboardResponse> {
  return apiFetch<LeaderboardResponse>("/leaderboard");
}

export function fetchProfile(): Promise<ProfileResponse> {
  return apiFetch<ProfileResponse>("/profile");
}
