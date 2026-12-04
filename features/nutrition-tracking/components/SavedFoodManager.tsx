"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FoodFields, type FoodFieldValues } from "@/features/nutrition-tracking/components/FoodFields";
import {
  ChefHatIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from "@/features/integration/components/Icons";
import { SubmitButton } from "@/features/integration/components/SubmitButton";
import type { SavedFavoriteFood } from "@/features/nutrition-tracking/lib/favoriteFoods";
import {
  deleteFavoriteFoodAction,
  updateFavoriteFoodAction,
} from "@/features/nutrition-tracking/lib/foodActions";
import {
  foodUnits,
  formatNumber,
  nutrientFields,
} from "@/features/nutrition-tracking/lib/mealNutrition";

type FilterMode = "all" | "recipes" | "high-protein";
type SortMode = "recent" | "name" | "protein" | "calories";

function toFieldValues(food: SavedFavoriteFood): FoodFieldValues {
  return {
    name: food.name,
    baseAmount: String(food.baseAmount),
    unit: food.unit,
    calories: String(food.nutrients.calories),
    carbs: String(food.nutrients.carbs),
    protein: String(food.nutrients.protein),
    fat: String(food.nutrients.fat),
  };
}

export function SavedFoodManager({ foods }: { foods: SavedFavoriteFood[] }) {
  const [searchText, setSearchText] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState<FoodFieldValues | null>(null);

  const recipeCount = useMemo(
    () => foods.filter((food) => food.isRecipe).length,
    [foods],
  );

  const visibleFoods = useMemo(() => {
    const q = searchText.trim().normalize("NFKC").toLowerCase();
    const filtered = foods.filter((food) => {
      if (filterMode === "recipes" && !food.isRecipe) return false;
      if (filterMode === "high-protein" && food.nutrients.protein < 15) return false;
      if (q) {
        const hay = `${food.name} ${food.recipeSummary}`.normalize("NFKC").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const copy = [...filtered];
    if (sortMode === "name") {
      copy.sort((a, b) => a.name.localeCompare(b.name, "ko"));
    } else if (sortMode === "protein") {
      copy.sort((a, b) => b.nutrients.protein - a.nutrients.protein);
    } else if (sortMode === "calories") {
      copy.sort((a, b) => a.nutrients.calories - b.nutrients.calories);
    }
    return copy;
  }, [foods, searchText, filterMode, sortMode]);

  function startEdit(food: SavedFavoriteFood) {
    setEditingId(food.id);
    setEditFields(toFieldValues(food));
  }

  function cancelEdit() {
    setEditingId(null);
    setEditFields(null);
  }

  return (
    <section className="food-list-section" aria-labelledby="food-list-heading">
      <div className="section-heading">
        <div>
          <h2 id="food-list-heading">저장한 음식</h2>
          <span>
            전체 {foods.length}개{recipeCount > 0 ? ` · 레시피 ${recipeCount}개` : ""}
          </span>
        </div>
      </div>

      {foods.length > 0 ? (
        <div className="saved-food-toolbar">
          <div className="saved-food-search-wrap">
            <SearchIcon size={15} />
            <label htmlFor="saved-food-search" className="sr-only">
              저장한 음식 검색
            </label>
            <input
              id="saved-food-search"
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="저장한 음식 이름 검색"
            />
          </div>

          <div className="saved-food-controls">
            <div className="saved-food-filters" role="group" aria-label="음식 필터">
              <button
                type="button"
                className={filterMode === "all" ? "is-active" : undefined}
                onClick={() => setFilterMode("all")}
              >
                전체
              </button>
              <button
                type="button"
                className={filterMode === "recipes" ? "is-active" : undefined}
                onClick={() => setFilterMode("recipes")}
              >
                레시피 ({recipeCount})
              </button>
              <button
                type="button"
                className={filterMode === "high-protein" ? "is-active" : undefined}
                onClick={() => setFilterMode("high-protein")}
              >
                고단백 15g+
              </button>
            </div>

            <label htmlFor="saved-food-sort" className="sr-only">
              정렬 기준
            </label>
            <select
              id="saved-food-sort"
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              className="saved-food-sort"
            >
              <option value="recent">최신순</option>
              <option value="name">이름순</option>
              <option value="protein">단백질 높은순</option>
              <option value="calories">칼로리 낮은순</option>
            </select>
          </div>
        </div>
      ) : null}

      {visibleFoods.length ? (
        <ul className="food-list">
          {visibleFoods.map((food) => {
            const isEditing = editingId === food.id && editFields !== null;
            return (
              <li key={food.id} className="surface-panel food-card">
                <div className="food-card-heading">
                  <div className="food-card-title-wrap">
                    <h3>{food.name}</h3>
                    {food.isRecipe ? (
                      <span className="food-recipe-badge">
                        <ChefHatIcon size={12} />
                        <span>나만의 레시피</span>
                      </span>
                    ) : null}
                  </div>
                  <span>
                    {formatNumber(food.baseAmount)} {foodUnits[food.unit]} 기준
                  </span>
                </div>

                {food.isRecipe && food.recipeSummary ? (
                  <p className="food-recipe-summary">재료 구성: {food.recipeSummary}</p>
                ) : null}

                <dl className="meal-record-nutrients">
                  {nutrientFields.map(({ key, label, unit }) => (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>
                        {formatNumber(food.nutrients[key])} {unit}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="food-card-actions">
                  <Link
                    href={`/meals?favorite=${food.id}`}
                    className="secondary-button food-action-btn"
                  >
                    <PlusIcon size={14} />
                    <span>식단에 추가</span>
                  </Link>

                  <button
                    type="button"
                    className="secondary-button food-action-btn"
                    onClick={() => (isEditing ? cancelEdit() : startEdit(food))}
                  >
                    {isEditing ? <XIcon size={14} /> : <PencilIcon size={14} />}
                    <span>{isEditing ? "수정 닫기" : "수정"}</span>
                  </button>

                  <form action={deleteFavoriteFoodAction}>
                    <input type="hidden" name="foodId" value={food.id} />
                    <button
                      type="submit"
                      className="secondary-button food-action-btn food-delete-btn"
                    >
                      <TrashIcon size={14} />
                      <span>삭제</span>
                    </button>
                  </form>
                </div>

                {isEditing && editFields ? (
                  <form action={updateFavoriteFoodAction} className="food-inline-edit">
                    <input type="hidden" name="foodId" value={food.id} />
                    <FoodFields
                      idPrefix={`edit-${food.id}`}
                      values={editFields}
                      onChange={setEditFields}
                    />
                    <div className="food-inline-edit-actions">
                      <SubmitButton label="변경 내용 저장" />
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={cancelEdit}
                      >
                        취소
                      </button>
                    </div>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : foods.length > 0 ? (
        <div className="surface-panel empty-state">
          <p>조건에 맞는 저장 음식이 없습니다. 검색어나 필터를 바꿔보세요.</p>
        </div>
      ) : (
        <div className="surface-panel empty-state">
          <p>저장한 음식이 없습니다.</p>
        </div>
      )}
    </section>
  );
}
