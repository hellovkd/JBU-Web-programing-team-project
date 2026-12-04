"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/integration/lib/session";
import {
  createFavoriteFood,
  createRecipeFavoriteFood,
  deleteFavoriteFood,
  updateFavoriteFood,
  type SavedFavoriteFood,
} from "@/features/nutrition-tracking/lib/favoriteFoods";
import {
  readFoodInput,
  validateFoodInput,
  type FoodInput,
} from "@/features/nutrition-tracking/lib/mealNutrition";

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
  revalidatePath("/dashboard");
  redirect("/foods?notice=saved");
}

export async function updateFavoriteFoodAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/foods");
  const idValue = formData.get("foodId");
  const foodId = typeof idValue === "string" ? idValue.trim() : "";
  const input = readFoodInput(formData);
  if (!/^[a-f\d]{24}$/i.test(foodId) || validateFoodInput(input)) {
    redirect("/foods?error=input");
  }
  try {
    const updated = await updateFavoriteFood(user.id, foodId, input);
    if (!updated) redirect("/foods?error=missing");
  } catch (error) {
    console.error("음식 수정 실패:", error instanceof Error ? error.name : "UnknownError");
    redirect("/foods?error=database");
  }
  revalidatePath("/foods");
  revalidatePath("/meals");
  revalidatePath("/dashboard");
  redirect("/foods?notice=updated");
}

export async function deleteFavoriteFoodAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/foods");
  const idValue = formData.get("foodId");
  const foodId = typeof idValue === "string" ? idValue.trim() : "";
  if (!/^[a-f\d]{24}$/i.test(foodId)) {
    redirect("/foods?error=input");
  }
  try {
    const deleted = await deleteFavoriteFood(user.id, foodId);
    if (!deleted) redirect("/foods?error=missing");
  } catch (error) {
    console.error("음식 삭제 실패:", error instanceof Error ? error.name : "UnknownError");
    redirect("/foods?error=database");
  }
  revalidatePath("/foods");
  revalidatePath("/meals");
  revalidatePath("/dashboard");
  redirect("/foods?notice=deleted");
}

export async function createRecipeFoodAction(payload: {
  name: string;
  servings: number;
  ingredients: Array<FoodInput & { amount: number }>;
}): Promise<{ ok: boolean; food?: SavedFavoriteFood; error?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, error: "로그인이 필요합니다." };
  }
  try {
    const food = await createRecipeFavoriteFood(user.id, payload);
    revalidatePath("/foods");
    revalidatePath("/meals");
    revalidatePath("/dashboard");
    return { ok: true, food };
  } catch (error) {
    console.error("레시피 저장 실패:", error instanceof Error ? error.name : "UnknownError");
    return {
      ok: false,
      error: error instanceof Error ? error.message : "레시피를 저장하지 못했습니다.",
    };
  }
}
