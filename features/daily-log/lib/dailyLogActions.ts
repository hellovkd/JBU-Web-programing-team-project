"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/features/integration/lib/session";
import {
  saveDailyWeight,
  updateWaterLog,
  type SavedDailyLog,
} from "@/features/daily-log/lib/dailyLogs";
import { isValidMealDate } from "@/features/nutrition-tracking/lib/mealNutrition";

export async function updateWaterAction(input: {
  date: string;
  deltaMl?: number;
  reset?: boolean;
  goalMl?: number;
}): Promise<{ ok: boolean; log?: SavedDailyLog; error?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "로그인이 필요합니다." };
  }
  if (!isValidMealDate(input.date)) {
    return { ok: false, error: "날짜를 확인해주세요." };
  }
  try {
    const log = await updateWaterLog(user.id, input);
    revalidatePath("/dashboard");
    revalidatePath("/meals");
    revalidatePath("/meals/stats");
    return { ok: true, log };
  } catch (error) {
    console.error("수분 기록 저장 실패:", error instanceof Error ? error.name : "UnknownError");
    return {
      ok: false,
      error: error instanceof Error ? error.message : "수분 섭취량을 저장하지 못했습니다.",
    };
  }
}

export async function saveDailyWeightAction(input: {
  date: string;
  weightText: string;
}): Promise<{ ok: boolean; log?: SavedDailyLog; error?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "로그인이 필요합니다." };
  }
  if (!isValidMealDate(input.date)) {
    return { ok: false, error: "날짜를 확인해주세요." };
  }

  const trimmed = input.weightText.trim();
  let weight: number | null = null;
  if (trimmed.length > 0) {
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 20 || parsed > 350) {
      return { ok: false, error: "체중은 20~350kg 범위의 숫자로 입력해주세요." };
    }
    weight = parsed;
  }

  try {
    const log = await saveDailyWeight(user.id, input.date, weight);
    revalidatePath("/dashboard");
    revalidatePath("/meals/stats");
    revalidatePath("/goals");
    return { ok: true, log };
  } catch (error) {
    console.error("일일 체중 저장 실패:", error instanceof Error ? error.name : "UnknownError");
    return {
      ok: false,
      error: error instanceof Error ? error.message : "오늘 체중을 저장하지 못했습니다.",
    };
  }
}
