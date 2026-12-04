"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  PlusIcon,
  SparklesIcon,
  TrashIcon,
} from "@/features/integration/components/Icons";
import { createMealsBatchAction } from "@/features/meal-management/lib/mealActions";
import type { SavedFavoriteFood } from "@/features/nutrition-tracking/lib/favoriteFoods";
import {
  formatAppliedFoodName,
  type FoodSearchResult,
  type PublicFood,
} from "@/features/nutrition-tracking/lib/foodNutrition";
import {
  foodUnits,
  formatNumber,
  mealTypes,
  type MealInput,
} from "@/features/nutrition-tracking/lib/mealNutrition";
import {
  parseNaturalMealText,
  scaleNutrients,
  type ParsedMealCandidate,
} from "@/features/nutrition-tracking/lib/naturalMealParser";

type EditableCandidate = ParsedMealCandidate & {
  amountText: string;
};

const EXAMPLE_PROMPTS = [
  "점심에 닭가슴살 150g이랑 현미밥 한 공기 먹었어",
  "아침 삶은 달걀 2개하고 바나나 1개, 우유 한 컵",
  "간식으로 그릭요거트 100g이랑 아몬드 한 줌",
] as const;

const SOURCE_LABELS: Record<ParsedMealCandidate["source"], string> = {
  favorite: "내 음식",
  builtin: "기본 영양 사전",
  public: "공공 식품 DB",
};

function pickUsablePublicFood(
  foods: PublicFood[],
): {
  name: string;
  baseAmount: number;
  unit: MealInput["unit"];
  nutrients: MealInput["nutrients"];
} | null {
  for (const food of foods) {
    if (!food.basis) continue;
    const { calories, carbs, protein, fat } = food.nutrients;
    if (
      calories === null ||
      carbs === null ||
      protein === null ||
      fat === null
    ) {
      continue;
    }
    return {
      name: formatAppliedFoodName(food),
      baseAmount: food.basis.amount,
      unit: food.basis.unit,
      nutrients: { calories, carbs, protein, fat },
    };
  }
  return null;
}

export function NaturalMealAssistant({
  date,
  favorites,
  searchAvailable,
}: {
  date: string;
  favorites: SavedFavoriteFood[];
  searchAvailable: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [mealType, setMealType] = useState<MealInput["mealType"]>("lunch");
  const [candidates, setCandidates] = useState<EditableCandidate[]>([]);
  const [unmatchedLabels, setUnmatchedLabels] = useState<string[]>([]);
  const [saveToFavorites, setSaveToFavorites] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [pending, startTransition] = useTransition();

  async function analyzeInput(sourceText: string) {
    const trimmed = sourceText.trim();
    if (!trimmed) {
      setErrorMessage("먹은 음식을 자연스럽게 한 줄로 입력해 주세요.");
      return;
    }
    setErrorMessage("");
    setStatusMessage("");

    let parsed: ReturnType<typeof parseNaturalMealText>;
    try {
      parsed = parseNaturalMealText(trimmed, favorites, mealType);
    } catch {
      setErrorMessage("문장을 분석하는 중 문제가 발생했습니다. 음식 이름과 양을 다시 입력해 주세요.");
      return;
    }
    setMealType(parsed.mealType);

    const nextCandidates: EditableCandidate[] = parsed.matched.map((item) => ({
      ...item,
      amountText: String(item.amount),
    }));
    const remainingUnmatched: string[] = [];

    if (parsed.unmatchedClauses.length > 0 && searchAvailable) {
      setAnalyzing(true);
      try {
        for (const item of parsed.unmatchedClauses.slice(0, 5)) {
          if (item.query.length < 1) {
            remainingUnmatched.push(item.clause);
            continue;
          }
          const params = new URLSearchParams({
            q: item.query,
            page: "1",
            scope: "all",
          });
          const res = await fetch(`/api/foods/search?${params}`);
          if (!res.ok) {
            remainingUnmatched.push(item.clause);
            continue;
          }
          const data = (await res.json().catch(() => null)) as FoodSearchResult | null;
          const usable = data?.foods ? pickUsablePublicFood(data.foods) : null;
          if (!usable) {
            remainingUnmatched.push(item.clause);
            continue;
          }
          const amount =
            item.quantity && item.quantity > 0
              ? item.quantity >= 20 || usable.unit === "piece" || usable.unit === "serving"
                ? Math.min(5000, item.quantity)
                : Math.min(5000, Math.round(item.quantity * usable.baseAmount * 10) / 10)
              : usable.baseAmount;

          nextCandidates.push({
            id: `parsed-public-${Date.now()}-${nextCandidates.length}`,
            name: usable.name,
            baseAmount: usable.baseAmount,
            unit: usable.unit,
            nutrients: usable.nutrients,
            amount,
            amountText: String(amount),
            source: "public",
            rawClause: item.clause,
          });
        }
      } catch {
        for (const item of parsed.unmatchedClauses) {
          remainingUnmatched.push(item.clause);
        }
      } finally {
        setAnalyzing(false);
      }
    } else {
      for (const item of parsed.unmatchedClauses) {
        remainingUnmatched.push(item.clause);
      }
    }

    setCandidates(nextCandidates);
    setUnmatchedLabels(remainingUnmatched);

    if (nextCandidates.length === 0) {
      setErrorMessage(
        "인식할 수 있는 음식을 찾지 못했습니다. 음식 이름과 양을 쉼표로 구분해 다시 입력해 보세요.",
      );
    }
  }

  function handleAnalyzeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void analyzeInput(text);
  }

  function updateCandidateAmount(id: string, value: string) {
    setCandidates((prev) =>
      prev.map((item) => (item.id === id ? { ...item, amountText: value } : item)),
    );
  }

  function removeCandidate(id: string) {
    setCandidates((prev) => prev.filter((item) => item.id !== id));
  }

  function saveAllCandidates() {
    if (candidates.length === 0) return;
    setErrorMessage("");
    setStatusMessage("");

    const payloadItems: Array<ParsedMealCandidate & { amount: number }> = [];
    for (const item of candidates) {
      const amount = Number(item.amountText);
      if (!Number.isFinite(amount) || amount <= 0 || amount > 5000) {
        setErrorMessage(`${item.name}의 섭취량을 0 초과 5,000 이하로 입력해주세요.`);
        return;
      }
      payloadItems.push({ ...item, amount });
    }

    startTransition(async () => {
      const res = await createMealsBatchAction({
        date,
        mealType,
        items: payloadItems.map((item) => ({
          name: item.name,
          baseAmount: item.baseAmount,
          unit: item.unit,
          nutrients: item.nutrients,
          amount: item.amount,
        })),
        saveNewToFavorites: saveToFavorites,
      });

      if (!res.ok) {
        setErrorMessage(res.error ?? "식단을 기록하지 못했습니다.");
        return;
      }

      setText("");
      setCandidates([]);
      setUnmatchedLabels([]);
      setStatusMessage(
        `${mealTypes[mealType]} 식단으로 ${res.count ?? payloadItems.length}개 음식을 한 번에 기록했습니다.`,
      );
      router.refresh();
    });
  }

  const totalPreview = candidates.reduce(
    (sum, item) => {
      const amt = Number(item.amountText);
      if (!Number.isFinite(amt) || amt <= 0) return sum;
      const scaled = scaleNutrients(item.nutrients, item.baseAmount, amt);
      return {
        calories: sum.calories + scaled.calories,
        carbs: sum.carbs + scaled.carbs,
        protein: sum.protein + scaled.protein,
        fat: sum.fat + scaled.fat,
      };
    },
    { calories: 0, carbs: 0, protein: 0, fat: 0 },
  );

  return (
    <section className="surface-panel natural-meal-panel" aria-labelledby="natural-meal-heading">
      <div className="natural-meal-head">
        <div>
          <h2 id="natural-meal-heading">
            <SparklesIcon size={18} />
            <span>자연어 식단 입력 도우미</span>
          </h2>
          <p>
            먹은 음식과 양을 문장으로 입력하면 내 음식 · 기본 영양 사전 · 공공 식품 DB와 매칭해 한 번에 기록해 줍니다.
          </p>
        </div>
      </div>

      <div className="natural-example-chips" aria-label="입력 예시">
        {EXAMPLE_PROMPTS.map((sample) => (
          <button
            key={sample}
            type="button"
            className="natural-example-chip"
            onClick={() => {
              setText(sample);
              void analyzeInput(sample);
            }}
          >
            {sample}
          </button>
        ))}
      </div>

      <form onSubmit={handleAnalyzeSubmit} className="natural-meal-form">
        <label htmlFor="natural-meal-input" className="sr-only">
          식단 문장 입력
        </label>
        <input
          id="natural-meal-input"
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="예: 점심에 닭가슴살 150g이랑 현미밥 한 공기, 계란 2개 먹었어"
          maxLength={240}
        />
        <button
          type="submit"
          className="primary-button"
          disabled={analyzing || pending}
        >
          {analyzing ? "분석 중..." : "식단 분석하기"}
        </button>
      </form>

      {errorMessage ? (
        <p className="notice error-notice" role="alert">
          {errorMessage}
        </p>
      ) : null}
      {statusMessage ? (
        <p className="notice info-notice" role="status">
          {statusMessage}
        </p>
      ) : null}

      {unmatchedLabels.length > 0 ? (
        <p className="notice warning-notice" role="status">
          일부 항목을 자동으로 찾지 못했습니다 ({unmatchedLabels.join(", ")}). 아래 음식 기록 폼이나 내 음식 검색에서 추가해 주세요.
        </p>
      ) : null}

      {candidates.length > 0 ? (
        <div className="natural-result-box">
          <div className="natural-result-toolbar">
            <div className="natural-mealtype-select">
              <label htmlFor="natural-meal-type">기록할 끼니</label>
              <select
                id="natural-meal-type"
                value={mealType}
                onChange={(event) => setMealType(event.target.value as MealInput["mealType"])}
              >
                {Object.entries(mealTypes).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="natural-total-summary">
              예상 합계: <strong>{formatNumber(totalPreview.calories)} kcal</strong> · 탄{" "}
              {formatNumber(totalPreview.carbs)}g · 단 {formatNumber(totalPreview.protein)}g · 지{" "}
              {formatNumber(totalPreview.fat)}g
            </div>
          </div>

          <ul className="natural-parsed-list">
            {candidates.map((item) => {
              const amt = Number(item.amountText);
              const scaled =
                Number.isFinite(amt) && amt > 0
                  ? scaleNutrients(item.nutrients, item.baseAmount, amt)
                  : null;
              return (
                <li key={item.id} className="natural-parsed-item">
                  <div className="natural-parsed-main">
                    <div className="natural-parsed-title">
                      <strong>{item.name}</strong>
                      <span className={`natural-source-badge source-${item.source}`}>
                        {SOURCE_LABELS[item.source]}
                      </span>
                    </div>
                    <p className="natural-parsed-nutrients">
                      {scaled
                        ? `${formatNumber(scaled.calories)} kcal · 탄 ${formatNumber(scaled.carbs)}g · 단 ${formatNumber(scaled.protein)}g · 지 ${formatNumber(scaled.fat)}g`
                        : "수량을 확인해주세요"}
                    </p>
                  </div>
                  <div className="natural-parsed-controls">
                    <div className="input-with-unit">
                      <input
                        type="number"
                        min={0.1}
                        max={5000}
                        step="any"
                        aria-label={`${item.name} 섭취량 (${foodUnits[item.unit]})`}
                        value={item.amountText}
                        onChange={(event) => updateCandidateAmount(item.id, event.target.value)}
                      />
                      <span>{foodUnits[item.unit]}</span>
                    </div>
                    <button
                      type="button"
                      className="secondary-button"
                      aria-label={`${item.name} 제외`}
                      onClick={() => removeCandidate(item.id)}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="natural-result-footer">
            <label className="natural-save-fav-check">
              <input
                type="checkbox"
                checked={saveToFavorites}
                onChange={(event) => setSaveToFavorites(event.target.checked)}
              />
              <span>내 음식 목록에 없는 항목은 함께 저장하기</span>
            </label>
            <button
              type="button"
              className="primary-button"
              disabled={pending}
              onClick={saveAllCandidates}
            >
              <PlusIcon size={15} />
              <span>
                {pending
                  ? "기록 중..."
                  : `분석한 식단 ${candidates.length}개 한 번에 기록`}
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
