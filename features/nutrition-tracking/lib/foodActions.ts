"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/integration/lib/session";
import { createFavoriteFood } from "@/features/nutrition-tracking/lib/favoriteFoods";
import { readFoodInput, validateFoodInput } from "@/features/nutrition-tracking/lib/mealNutrition";

// 음식 등록은 식사 기록과 별도로 저장합니다.
export async function createFavoriteFoodAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/foods");
  const input = readFoodInput(formData);
  if (validateFoodInput(input)) redirect("/foods?error=input");
  try {
    await createFavoriteFood(user.id, input);
  } catch (error) {
    console.error("음식 저장 실패:", error instanceof Error ? error.name : "UnknownError");
    redirect("/foods?error=database");
  }
  // 음식 등록은 섭취 기록과 구분합니다. 식단에 추가할 때만 하루 합계에 포함됩니다.
  revalidatePath("/foods");
  revalidatePath("/meals");
  redirect("/foods?notice=saved");
}
