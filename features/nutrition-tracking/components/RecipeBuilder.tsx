"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition, type FormEvent } from "react";
import {
  ChefHatIcon,
  PlusIcon,
  TrashIcon,
} from "@/features/integration/components/Icons";
import type { SavedFavoriteFood } from "@/features/nutrition-tracking/lib/favoriteFoods";
import { createRecipeFoodAction } from "@/features/nutrition-tracking/lib/foodActions";
import {
  foodUnits,
  formatNumber,
  type FoodInput,
  type Nutrients,
} from "@/features/nutrition-tracking/lib/mealNutrition";
import {
  BUILTIN_KOREAN_FOODS,
  scaleNutrients,
} from "@/features/nutrition-tracking/lib/naturalMealParser";

type RecipeIngredientRow = FoodInput & {
  key: string;
  amount: string;
};

export function RecipeBuilder({ favorites }: { favorites: SavedFavoriteFood[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [recipeName, setRecipeName] = useState("");
  const [servingsText, setServingsText] = useState("1");
  const [selectedSourceKey, setSelectedSourceKey] = useState<string>(() =>
    favorites[0] ? `fav:${favorites[0].id}` : `builtin:${BUILTIN_KOREAN_FOODS[0].id}`,
  );
  const [ingredients, setIngredients] = useState<RecipeIngredientRow[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const sourceMap = useMemo(() => {
    const map = new Map<string, { food: FoodInput; defaultAmount: number }>();
    for (const fav of favorites) {
      map.set(`fav:${fav.id}`, {
        food: {
          name: fav.name,
          baseAmount: fav.baseAmount,
          unit: fav.unit,
          nutrients: fav.nutrients,
        },
        defaultAmount: fav.baseAmount,
      });
    }
    for (const builtin of BUILTIN_KOREAN_FOODS) {
      map.set(`builtin:${builtin.id}`, {
        food: {
          name: builtin.name,
          baseAmount: builtin.baseAmount,
          unit: builtin.unit,
          nutrients: builtin.nutrients,
        },
        defaultAmount: builtin.defaultAmount,
      });
    }
    return map;
  }, [favorites]);

  const servings = Number(servingsText);
  const validServings = Number.isFinite(servings) && servings >= 0.5 && servings <= 50;

  const perServingPreview = useMemo<Nutrients | null>(() => {
    if (!ingredients.length || !validServings) return null;
    const sum: Nutrients = { calories: 0, carbs: 0, protein: 0, fat: 0 };
    for (const row of ingredients) {
      const amount = Number(row.amount);
      if (!Number.isFinite(amount) || amount <= 0) return null;
      const scaled = scaleNutrients(row.nutrients, row.baseAmount, amount);
      sum.calories += scaled.calories;
      sum.carbs += scaled.carbs;
      sum.protein += scaled.protein;
      sum.fat += scaled.fat;
    }
    const round = (v: number) => Math.round((v / servings) * 10) / 10;
    return {
      calories: round(sum.calories),
      carbs: round(sum.carbs),
      protein: round(sum.protein),
      fat: round(sum.fat),
    };
  }, [ingredients, servings, validServings]);

  function addIngredient() {
    setErrorMessage("");
    setNoticeMessage("");
    if (ingredients.length >= 15) {
      setErrorMessage("레시피 재료는 최대 15개까지 추가할 수 있습니다.");
      return;
    }
    const picked = sourceMap.get(selectedSourceKey);
    if (!picked) return;
    setIngredients((prev) => [
      ...prev,
      {
        key: `${selectedSourceKey}-${Date.now()}-${prev.length}`,
        ...picked.food,
        amount: String(picked.defaultAmount),
      },
    ]);
  }

  function updateAmount(key: string, value: string) {
    setIngredients((prev) =>
      prev.map((row) => (row.key === key ? { ...row, amount: value } : row)),
    );
  }

  function removeIngredient(key: string) {
    setIngredients((prev) => prev.filter((row) => row.key !== key));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setNoticeMessage("");

    if (!recipeName.trim()) {
      setErrorMessage("레시피 이름을 입력해주세요.");
      return;
    }
    if (!validServings) {
      setErrorMessage("완성 인분 수를 0.5~50 사이로 입력해주세요.");
      return;
    }
    if (ingredients.length < 2) {
      setErrorMessage("레시피는 최소 2개 이상의 재료를 조합해야 합니다.");
      return;
    }

    const parsedIngredients: Array<FoodInput & { amount: number }> = [];
    for (const row of ingredients) {
      const amount = Number(row.amount);
      if (!Number.isFinite(amount) || amount <= 0 || amount > 5000) {
        setErrorMessage(`${row.name}의 사용량을 0 초과 5,000 이하로 입력해주세요.`);
        return;
      }
      parsedIngredients.push({
        name: row.name,
        baseAmount: row.baseAmount,
        unit: row.unit,
        nutrients: row.nutrients,
        amount,
      });
    }

    startTransition(async () => {
      const res = await createRecipeFoodAction({
        name: recipeName.trim(),
        servings,
        ingredients: parsedIngredients,
      });
      if (!res.ok || !res.food) {
        setErrorMessage(res.error ?? "레시피를 저장하지 못했습니다.");
        return;
      }
      setRecipeName("");
      setServingsText("1");
      setIngredients([]);
      setNoticeMessage(`'${res.food.name}'(1인분 ${formatNumber(res.food.nutrients.calories)} kcal)을 내 음식에 저장했습니다.`);
      router.refresh();
    });
  }

  return (
    <section className="surface-panel recipe-builder-panel" aria-labelledby="recipe-builder-heading">
      <div className="recipe-builder-head">
        <div>
          <h2 id="recipe-builder-heading">
            <ChefHatIcon size={18} />
            <span>나만의 레시피 조합기</span>
          </h2>
          <p>
            자주 만들어 먹는 오트밀 볼, 프로틴 쉐이크, 샐러드 등의 재료를 합쳐 1인분 영양성분으로 저장하세요.
          </p>
        </div>
        <button
          type="button"
          className="secondary-button"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? "접기" : "레시피 만들기"}
        </button>
      </div>

      {noticeMessage ? (
        <p className="notice info-notice" role="status">
          {noticeMessage}
        </p>
      ) : null}

      {open ? (
        <form onSubmit={handleSubmit} className="recipe-builder-form">
          {errorMessage ? (
            <p className="notice error-notice" role="alert">
              {errorMessage}
            </p>
          ) : null}

          <div className="recipe-meta-grid">
            <div className="field-group">
              <label htmlFor="recipe-name">레시피 이름</label>
              <input
                id="recipe-name"
                type="text"
                maxLength={80}
                value={recipeName}
                onChange={(event) => setRecipeName(event.target.value)}
                placeholder="예: 바나나 그릭 오트밀 볼"
                required
              />
            </div>
            <div className="field-group">
              <label htmlFor="recipe-servings">총 완성 인분 수</label>
              <div className="input-with-unit">
                <input
                  id="recipe-servings"
                  type="number"
                  min={0.5}
                  max={50}
                  step="0.5"
                  value={servingsText}
                  onChange={(event) => setServingsText(event.target.value)}
                  required
                />
                <span>인분</span>
              </div>
            </div>
          </div>

          <div className="recipe-picker-row">
            <div className="field-group">
              <label htmlFor="recipe-ingredient-select">재료 선택</label>
              <select
                id="recipe-ingredient-select"
                value={selectedSourceKey}
                onChange={(event) => setSelectedSourceKey(event.target.value)}
              >
                {favorites.length > 0 ? (
                  <optgroup label="저장한 내 음식">
                    {favorites.map((fav) => (
                      <option key={fav.id} value={`fav:${fav.id}`}>
                        {fav.name} ({formatNumber(fav.baseAmount)} {foodUnits[fav.unit]})
                      </option>
                    ))}
                  </optgroup>
                ) : null}
                <optgroup label="기본 식재료 사전">
                  {BUILTIN_KOREAN_FOODS.map((food) => (
                    <option key={food.id} value={`builtin:${food.id}`}>
                      {food.name} ({formatNumber(food.baseAmount)} {foodUnits[food.unit]})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
            <button
              type="button"
              className="secondary-button recipe-add-btn"
              onClick={addIngredient}
            >
              <PlusIcon size={14} />
              <span>재료 추가</span>
            </button>
          </div>

          {ingredients.length > 0 ? (
            <ul className="recipe-ingredient-list">
              {ingredients.map((row) => {
                const amount = Number(row.amount);
                const scaled =
                  Number.isFinite(amount) && amount > 0
                    ? scaleNutrients(row.nutrients, row.baseAmount, amount)
                    : null;
                return (
                  <li key={row.key} className="recipe-ingredient-item">
                    <div className="recipe-ingredient-info">
                      <strong>{row.name}</strong>
                      <span>
                        {scaled
                          ? `${formatNumber(scaled.calories)} kcal · 탄 ${formatNumber(scaled.carbs)}g · 단 ${formatNumber(scaled.protein)}g · 지 ${formatNumber(scaled.fat)}g`
                          : "수량을 입력해주세요"}
                      </span>
                    </div>
                    <div className="recipe-ingredient-controls">
                      <div className="input-with-unit">
                        <input
                          type="number"
                          min={0.1}
                          max={5000}
                          step="any"
                          aria-label={`${row.name} 사용량 (${foodUnits[row.unit]})`}
                          value={row.amount}
                          onChange={(event) => updateAmount(row.key, event.target.value)}
                          required
                        />
                        <span>{foodUnits[row.unit]}</span>
                      </div>
                      <button
                        type="button"
                        className="secondary-button"
                        aria-label={`${row.name} 제거`}
                        onClick={() => removeIngredient(row.key)}
                      >
                        <TrashIcon size={14} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="field-hint">위에서 재료를 2개 이상 추가해 레시피를 구성해 주세요.</p>
          )}

          {perServingPreview ? (
            <div className="meal-preview" aria-live="polite">
              <p>완성 1인분 예상 영양정보</p>
              <dl className="meal-preview-values">
                <div>
                  <dt>칼로리</dt>
                  <dd>
                    {formatNumber(perServingPreview.calories)} <span>kcal</span>
                  </dd>
                </div>
                <div>
                  <dt>탄수화물</dt>
                  <dd>
                    {formatNumber(perServingPreview.carbs)} <span>g</span>
                  </dd>
                </div>
                <div>
                  <dt>단백질</dt>
                  <dd>
                    {formatNumber(perServingPreview.protein)} <span>g</span>
                  </dd>
                </div>
                <div>
                  <dt>지방</dt>
                  <dd>
                    {formatNumber(perServingPreview.fat)} <span>g</span>
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}

          <button type="submit" className="primary-button" disabled={pending || ingredients.length < 2}>
            {pending ? "저장 중..." : "1인분 내 음식으로 저장"}
          </button>
        </form>
      ) : null}
    </section>
  );
}
