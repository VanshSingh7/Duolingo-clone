export interface CourseSummary {
  id: number;
  from_language: string;
  to_language: string;
  title: string;
  flag: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user_id: number;
  username: string;
}

export interface MeResponse {
  id: number;
  username: string;
  email: string | null;
  auth_provider: string;
  avatar: string | null;
  active_course_id: number | null;
  active_course: CourseSummary | null;
  courses: CourseSummary[];
  xp_total: number;
  today_xp: number;
  gems: number;
  daily_goal_xp: number;
  streak_count: number;
  hearts: number;
  max_hearts: number;
  next_heart_in_sec: number | null;
}

export type SkillState = "locked" | "available" | "done";

export interface SkillLessonSummary {
  id: number;
  level_index: number;
  completed: boolean;
}

export interface SkillPathItem {
  id: number;
  position: number;
  title: string;
  icon: string;
  levels_count: number;
  level_completed: number;
  crowns: number;
  state: SkillState;
  next_lesson_id: number | null;
  lessons: SkillLessonSummary[];
}

export interface UnitPathItem {
  id: number;
  position: number;
  title: string;
  description: string;
  color: string;
  skills: SkillPathItem[];
}

export interface CoursePathResponse {
  course: CourseSummary;
  units: UnitPathItem[];
}

export interface MultipleChoicePayload {
  type: "multiple_choice";
  prompt: string;
  prompt_lang?: string | null;
  choices: string[];
  correct_index: number;
  hint?: string | null;
}

export interface TranslateBankPayload {
  type: "translate_bank";
  prompt: string;
  prompt_lang?: string | null;
  target_lang?: string | null;
  word_bank: string[];
  correct_tokens: string[];
  accepted_answers: string[];
  hint?: string | null;
}

export interface MatchPair {
  left: string;
  right: string;
}

export interface MatchPairsPayload {
  type: "match_pairs";
  prompt: string;
  left_lang?: string | null;
  right_lang?: string | null;
  pairs: MatchPair[];
}

export interface FillBlankPayload {
  type: "fill_blank";
  prompt: string;
  sentence: string;
  sentence_lang?: string | null;
  translation?: string | null;
  choices: string[];
  correct_answer: string;
  hint?: string | null;
}

export interface TypeAnswerPayload {
  type: "type_answer";
  prompt: string;
  prompt_lang?: string | null;
  target_lang?: string | null;
  accepted_answers: string[];
  hint?: string | null;
}

export type ExercisePayload =
  | MultipleChoicePayload
  | TranslateBankPayload
  | MatchPairsPayload
  | FillBlankPayload
  | TypeAnswerPayload;

export interface ExerciseOut {
  id: number;
  position: number;
  type: string;
  payload: ExercisePayload;
}

export interface LessonResponse {
  id: number;
  skill_id: number;
  skill_title: string;
  unit_title: string;
  level_index: number;
  levels_count: number;
  exercises: ExerciseOut[];
}

export interface HeartRefillResponse {
  hearts: number;
  max_hearts: number;
  gems: number;
  gems_spent: number;
}

export interface AnswerSubmission {
  exercise_id: number;
  answer: unknown;
  pre_refill?: boolean;
}

export interface LessonCompleteRequest {
  answers: AnswerSubmission[];
  duration_sec: number;
  practice?: boolean;
}

export interface AchievementOut {
  code: string;
  title: string;
  description: string;
  icon: string;
}

export interface LessonCompleteResponse {
  lesson_id: number;
  xp_earned: number;
  base_xp: number;
  bonus_xp: number;
  gems_earned: number;
  mistakes: number;
  correct_count: number;
  total_attempts: number;
  accuracy: number;
  hearts: number;
  hearts_lost: number;
  streak_count: number;
  xp_total: number;
  today_xp: number;
  gems: number;
  level_completed: number;
  crowns: number;
  newly_unlocked_achievements: AchievementOut[];
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  avatar: string | null;
  weekly_xp: number;
  xp_total: number;
  streak_count: number;
  is_current_user: boolean;
}

export interface LeaderboardResponse {
  league: string;
  period_start: string;
  period_end: string;
  current_user_rank: number | null;
  entries: LeaderboardEntry[];
}

export interface ProfileAchievement {
  code: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlocked_at: string | null;
}

export interface ProfileResponse {
  user_id: number;
  username: string;
  email: string | null;
  auth_provider: string;
  avatar: string | null;
  created_at: string;
  xp_total: number;
  today_xp: number;
  gems: number;
  daily_goal_xp: number;
  streak_count: number;
  hearts: number;
  max_hearts: number;
  lessons_completed: number;
  total_crowns: number;
  active_course: CourseSummary | null;
  achievements: ProfileAchievement[];
}
