import { connectDB } from "@/features/integration/lib/mongodb";
import {
  foodUnits,
  validateFoodInput,
  type FoodInput,
  type Nutrients,
} from "@/features/nutrition-tracking/lib/mealNutrition";
import { FavoriteFood as FavoriteFoodModel } from "@/features/nutrition-tracking/models/FavoriteFood";

export type SavedFavoriteFood = FoodInput & {
  id: string;
  isRecipe: boolean;
  recipeSummary: string;
  createdAt: string;
};

type FavoriteFoodDocument = FoodInput & {
  _id: unknown;
  isRecipe?: boolean;
  recipeSummary?: string;
  createdAt: Date;
};

// 화면에서는 식품 입력에 재사용할 값만 받아야 하므로 DB 소유자와 내부 문서 필드는 반환하지 않습니다.
function toFavoriteFood(doc: FavoriteFoodDocument): SavedFavoriteFood {
  return {
    id: String(doc._id),
    name: doc.name,
    baseAmount: doc.baseAmount,
    unit: doc.unit,
    nutrients: {
      calories: doc.nutrients.calories,
      carbs: doc.nutrients.carbs,
      protein: doc.nutrients.protein,
      fat: doc.nutrients.fat,
    },
    isRecipe: Boolean(doc.isRecipe),
    recipeSummary: typeof doc.recipeSummary === "string" ? doc.recipeSummary : "",
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function getFavoriteFoods(
  userId: string,
): Promise<SavedFavoriteFood[]> {
  await connectDB();
  // 소유자 조건으로 본인 식품 전체를 조회하고 최신순의 일반 객체로 반환합니다.
  const docs = await FavoriteFoodModel.find({ userId })
    .sort({ createdAt: -1, _id: -1 })
    .lean();
  return docs.map((doc) => toFavoriteFood(doc as FavoriteFoodDocument));
}

export async function createFavoriteFood(
  userId: string,
  input: FoodInput,
): Promise<SavedFavoriteFood> {
  const error = validateFoodInput(input);
  if (error) throw new Error(error);
  await connectDB();
  // 허용한 식품 필드만 저장해 폼의 추가 필드로 소유자나 내부 데이터를 덮어쓰지 못하게 합니다.
  const doc = await FavoriteFoodModel.create({
    userId,
    name: input.name.trim(),
    baseAmount: input.baseAmount,
    unit: input.unit,
    nutrients: {
      calories: input.nutrients.calories,
      carbs: input.nutrients.carbs,
      protein: input.nutrients.protein,
      fat: input.nutrients.fat,
    },
  });
  return toFavoriteFood(doc as unknown as FavoriteFoodDocument);
}

export async function updateFavoriteFood(
  userId: string,
  id: string,
  input: FoodInput,
): Promise<SavedFavoriteFood | null> {
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  const error = validateFoodInput(input);
  if (error) throw new Error(error);
  await connectDB();
  const doc = await FavoriteFoodModel.findOneAndUpdate(
    { _id: id, userId },
    {
      $set: {
        name: input.name.trim(),
        baseAmount: input.baseAmount,
        unit: input.unit,
        nutrients: {
          calories: input.nutrients.calories,
          carbs: input.nutrients.carbs,
          protein: input.nutrients.protein,
          fat: input.nutrients.fat,
        },
      },
    },
    { new: true },
  ).lean();
  return doc ? toFavoriteFood(doc as unknown as FavoriteFoodDocument) : null;
}

export async function deleteFavoriteFood(
  userId: string,
  id: string,
): Promise<boolean> {
  if (!/^[a-f\d]{24}$/i.test(id)) return false;
  await connectDB();
  const result = await FavoriteFoodModel.deleteOne({ _id: id, userId });
  return result.deletedCount > 0;
}

export async function createRecipeFavoriteFood(
  userId: string,
  recipe: {
    name: string;
    servings: number;
    ingredients: Array<FoodInput & { amount: number }>;
  },
): Promise<SavedFavoriteFood> {
  const cleanName = recipe.name.trim();
  if (!cleanName || cleanName.length > 80) {
    throw new Error("레시피 이름은 1~80자로 입력해주세요.");
  }
  if (!Number.isFinite(recipe.servings) || recipe.servings < 0.5 || recipe.servings > 50) {
    throw new Error("완성 인분 수는 0.5~50 범위로 입력해주세요.");
  }
  if (recipe.ingredients.length < 2 || recipe.ingredients.length > 15) {
    throw new Error("레시피 재료는 2~15개 사이로 구성해주세요.");
  }

  const total: Nutrients = { calories: 0, carbs: 0, protein: 0, fat: 0 };
  for (const ing of recipe.ingredients) {
    const foodErr = validateFoodInput(ing);
    if (foodErr) throw new Error(foodErr);
    if (!Number.isFinite(ing.amount) || ing.amount <= 0 || ing.amount > 5000) {
      throw new Error("재료 사용량을 올바르게 입력해주세요.");
    }
    const ratio = ing.amount / ing.baseAmount;
    total.calories += ing.nutrients.calories * ratio;
    total.carbs += ing.nutrients.carbs * ratio;
    total.protein += ing.nutrients.protein * ratio;
    total.fat += ing.nutrients.fat * ratio;
  }

  const roundOne = (val: number) => Math.round(val * 10) / 10;
  const perServing: Nutrients = {
    calories: roundOne(total.calories / recipe.servings),
    carbs: roundOne(total.carbs / recipe.servings),
    protein: roundOne(total.protein / recipe.servings),
    fat: roundOne(total.fat / recipe.servings),
  };

  if (
    [perServing.calories, perServing.carbs, perServing.protein, perServing.fat].some(
      (value) => !Number.isFinite(value) || value < 0 || value > 100000,
    )
  ) {
    throw new Error("레시피 1인분 영양성분이 허용 범위를 벗어났습니다.");
  }

  const parts = recipe.ingredients
    .slice(0, 3)
    .map((ing) => `${ing.name.trim()} ${ing.amount}${foodUnits[ing.unit]}`);
  const extraCount = recipe.ingredients.length - parts.length;
  const rawSummary = extraCount > 0 ? `${parts.join(", ")} 외 ${extraCount}개` : parts.join(", ");
  const recipeSummary = rawSummary.slice(0, 200);

  await connectDB();
  const doc = await FavoriteFoodModel.create({
    userId,
    name: cleanName,
    baseAmount: 1,
    unit: "serving",
    nutrients: perServing,
    isRecipe: true,
    recipeSummary,
  });

  return toFavoriteFood(doc as unknown as FavoriteFoodDocument);
}
