"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/integration/lib/session";
import {
  copyMealRecordsFromDate,
  createMealRecord,
  createMealRecordsBatch,
  deleteMealRecord,
  MealCopyError,
} from "@/features/meal-management/lib/meals";
import {
  createFavoriteFood,
  getFavoriteFoods,
} from "@/features/nutrition-tracking/lib/favoriteFoods";
import {
  getTodayDate,
  isValidMealDate,
  mealTypes,
  readMealInput,
  validateFoodInput,
  validateMealInput,
  type FoodInput,
  type MealInput,
} from "@/features/nutrition-tracking/lib/mealNutrition";

// 인증된 사용자의 식사 기록을 저장합니다.
export async function createMealAction(formData: FormData) {
  const user = await getCurrentUser();
  // 폼의 userId를 신뢰하지 않고 기존 세션 조회 함수가 확인한 계정에만 기록합니다.
  if (!user) redirect("/login?next=/meals");
  const input = readMealInput(formData);
  const date = isValidMealDate(input.date) ? input.date : getTodayDate();
  if (validateMealInput(input)) redirect(`/meals?date=${date}&error=input`);
  try {
    await createMealRecord(user.id, input);
  } catch (error) {
    // 연결 주소나 입력한 개인정보를 로그로 남기지 않고 오류 종류만 확인합니다.
    console.error("식단 저장 실패:", error instanceof Error ? error.name : "UnknownError");
    redirect(`/meals?date=${date}&error=database`);
  }
  // 저장 후 목록을 재검증하고 이동해 일일 합계에 새 식사를 반영합니다.
  revalidatePath("/meals");
  revalidatePath("/meals/stats");
  revalidatePath("/dashboard");
  redirect(`/meals?date=${date}&notice=saved`);
}

export async function copyDayMealsAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/meals");
  const sourceValue = formData.get("sourceDate");
  const targetValue = formData.get("targetDate");
  const sourceDate = typeof sourceValue === "string" ? sourceValue.trim() : "";
  const targetRaw = typeof targetValue === "string" ? targetValue.trim() : "";
  const targetDate = isValidMealDate(targetRaw) ? targetRaw : getTodayDate();

  try {
    await copyMealRecordsFromDate(user.id, sourceDate, targetDate);
  } catch (error) {
    if (error instanceof MealCopyError) {
      redirect(`/meals?date=${targetDate}&error=${error.code}`);
    }
    console.error("식단 복사 실패:", error instanceof Error ? error.name : "UnknownError");
    redirect(`/meals?date=${targetDate}&error=database`);
  }
  revalidatePath("/meals");
  revalidatePath("/meals/stats");
  revalidatePath("/dashboard");
  redirect(`/meals?date=${targetDate}&notice=copied`);
}

export async function deleteMealAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/meals");
  const mealIdValue = formData.get("mealId");
  const dateValue = formData.get("date");
  const mealId = typeof mealIdValue === "string" ? mealIdValue.trim() : "";
  const date =
    typeof dateValue === "string" && isValidMealDate(dateValue.trim())
      ? dateValue.trim()
      : getTodayDate();

  try {
    const deleted = await deleteMealRecord(user.id, mealId);
    if (!deleted) {
      redirect(`/meals?date=${date}&error=input`);
    }
  } catch (error) {
    console.error("식단 삭제 실패:", error instanceof Error ? error.name : "UnknownError");
    redirect(`/meals?date=${date}&error=database`);
  }
  revalidatePath("/meals");
  revalidatePath("/meals/stats");
  revalidatePath("/dashboard");
  redirect(`/meals?date=${date}&notice=meal-deleted`);
}

export async function createMealsBatchAction(payload: {
  date: string;
  mealType: MealInput["mealType"];
  items: Array<FoodInput & { amount: number }>;
  saveNewToFavorites?: boolean;
}): Promise<{ ok: boolean; count?: number; error?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "로그인이 필요합니다." };
  }
  if (!isValidMealDate(payload.date)) {
    return { ok: false, error: "올바른 식사 날짜를 선택해주세요." };
  }
  if (!Object.hasOwn(mealTypes, payload.mealType)) {
    return { ok: false, error: "끼니를 선택해주세요." };
  }
  if (!Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > 20) {
    return { ok: false, error: "한 번에 1~20개의 음식을 기록할 수 있습니다." };
  }

  const mealInputs: MealInput[] = payload.items.map((item) => ({
    name: item.name,
    baseAmount: item.baseAmount,
    unit: item.unit,
    nutrients: {
      calories: item.nutrients.calories,
      carbs: item.nutrients.carbs,
      protein: item.nutrients.protein,
      fat: item.nutrients.fat,
    },
    amount: item.amount,
    mealType: payload.mealType,
    date: payload.date,
  }));

  for (const input of mealInputs) {
    const err = validateMealInput(input);
    if (err) return { ok: false, error: err };
  }

  try {
    const count = await createMealRecordsBatch(user.id, mealInputs);

    if (payload.saveNewToFavorites) {
      const existing = await getFavoriteFoods(user.id);
      const existingNames = new Set(
        existing.map((food) => food.name.normalize("NFKC").replace(/\s+/g, "").toLowerCase()),
      );
      let addedFavs = 0;
      for (const item of payload.items) {
        if (addedFavs >= 20) break;
        const normalized = item.name.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
        if (!normalized || existingNames.has(normalized)) continue;
        const foodInput: FoodInput = {
          name: item.name.trim(),
          baseAmount: item.baseAmount,
          unit: item.unit,
          nutrients: item.nutrients,
        };
        if (!validateFoodInput(foodInput)) {
          await createFavoriteFood(user.id, foodInput);
          existingNames.add(normalized);
          addedFavs += 1;
        }
      }
    }

    revalidatePath("/meals");
    revalidatePath("/meals/stats");
    revalidatePath("/dashboard");
    revalidatePath("/foods");
    return { ok: true, count };
  } catch (error) {
    console.error("일괄 식단 저장 실패:", error instanceof Error ? error.name : "UnknownError");
    return { ok: false, error: "식단을 일괄 저장하지 못했습니다. 잠시 후 다시 시도해주세요." };
  }
}

