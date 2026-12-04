import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  MealsIcon,
  TrashIcon,
} from "@/features/integration/components/Icons";
import { MealForm } from "@/features/nutrition-tracking/components/MealForm";
import { NaturalMealAssistant } from "@/features/nutrition-tracking/components/NaturalMealAssistant";
import { MealSets, SaveMealSetForm } from "@/features/meal-management/components/MealSets";
import { MealSuggestions } from "@/features/food-recommendations/components/MealSuggestions";
import { getCurrentUser } from "@/features/integration/lib/session";
import {
  copyDayMealsAction,
  deleteMealAction,
} from "@/features/meal-management/lib/mealActions";
import { getMealRecords } from "@/features/meal-management/lib/meals";
import { getFavoriteFoods } from "@/features/nutrition-tracking/lib/favoriteFoods";
import { getMacroRecords, resolveUserTarget } from "@/features/personal-goals/lib/macroRecords";
import { getMealSets } from "@/features/meal-management/lib/mealSets";
import {
  foodUnits,
  formatNumber,
  formatShortDate,
  getNextMealDate,
  getPreviousMealDate,
  getTodayDate,
  isValidMealDate,
  mealTypes,
  sumNutrition,
} from "@/features/nutrition-tracking/lib/mealNutrition";

type Props = {
  searchParams: Promise<{
    date?: string;
    error?: string;
    notice?: string;
    favorite?: string;
    amount?: string;
  }>;
};
export const metadata = { title: "식단 기록" };
export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  input: "음식 이름, 기준량·단위, 영양정보와 먹은 양을 확인해주세요.",
  "copy-input": "복사할 날짜와 대상 날짜를 확인해주세요.",
  "copy-same-date": "같은 날짜로는 식단을 복사할 수 없습니다.",
  "copy-empty": "선택한 원본 날짜에 복사할 식단 기록이 없습니다.",
  "copy-limit": "하루 50개를 초과하는 기록은 한 번에 복사할 수 없습니다.",
  "set-input": "세트 이름, 날짜와 끼니를 확인해주세요.",
  "set-empty": "선택한 날짜와 끼니에 저장할 음식 기록이 없습니다.",
  "set-size": "음식이 30개 이하인 구성만 세트로 저장할 수 있습니다.",
  "set-limit": "세트는 50개까지 저장할 수 있습니다. 사용하지 않는 세트를 삭제해주세요.",
  "set-duplicate": "같은 이름의 세트가 있습니다. 다른 이름으로 저장해주세요.",
  "set-missing": "세트를 찾을 수 없습니다. 내 세트 목록을 다시 확인해주세요.",
  "set-database": "식사 세트를 처리하지 못했습니다. 잠시 후 다시 시도해주세요.",
};
const notices: Record<string, string> = {
  saved: "식단을 저장했습니다.",
  copied: "선택한 날짜의 식단을 현재 날짜로 복사했습니다.",
  "meal-deleted": "식단 기록을 삭제했습니다.",
  "set-saved": "식사 세트를 저장했습니다.",
  "set-applied": "선택한 날짜에 세트의 음식을 추가했습니다.",
  "set-deleted": "세트를 삭제했습니다. 식단 기록은 유지됩니다.",
};

// 개인 기록은 서버에서 세션을 확인하고 같은 소유자·식사일 조건으로 조회합니다.
export default async function MealsPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/meals");
  const query = await searchParams;
  const today = getTodayDate();
  const validDate = typeof query.date === "string" && isValidMealDate(query.date);
  const date = validDate ? query.date! : today;
  const previousDate = getPreviousMealDate(date);
  const nextDate = getNextMealDate(date);
  const yesterday = getPreviousMealDate(today);

  const [records, previousDayRecords, favorites, calculations, sets] = await Promise.all([
    getMealRecords(user.id, date),
    getMealRecords(user.id, previousDate),
    getFavoriteFoods(user.id),
    getMacroRecords(user.id),
    getMealSets(user.id),
  ]);
  const consumed = sumNutrition(records.map((record) => record.totals));
  const { target } = resolveUserTarget(calculations[0], user.bodySpec);

  const matchedFavorite =
    typeof query.favorite === "string" ? favorites.find((item) => item.id === query.favorite) : undefined;
  const parsedAmount = typeof query.amount === "string" && query.amount.trim() ? Number(query.amount) : NaN;
  const initialFavoriteId = matchedFavorite?.id;
  const initialAmount =
    matchedFavorite && Number.isFinite(parsedAmount) && parsedAmount > 0 && parsedAmount <= 5000
      ? String(parsedAmount)
      : undefined;

  return (
    <main id="main" className="content-shell">
      <div className="page-heading">
        <div className="page-heading-title">
          <span className="page-heading-icon">
            <MealsIcon size={20} />
          </span>
          <h1>식단 기록</h1>
        </div>
        <p>날짜별 식사를 기록하고 하루 섭취량과 부족한 영양소에 맞는 추천 음식을 확인하세요.</p>
      </div>
      {query.date && !validDate ? <p className="notice warning-notice" role="alert">날짜를 확인해주세요. 오늘 날짜의 기록을 표시합니다.</p> : null}
      {query.error ? <p className="notice error-notice" role="alert">{errors[query.error] ?? "식단을 저장하지 못했습니다. 다시 시도해주세요."}</p> : null}
      {query.notice && notices[query.notice] ? <p className="notice info-notice" role="status">{notices[query.notice]}</p> : null}
      {/* 날짜 조회는 읽기 전용 GET 요청이며 폼을 바꿔도 저장 기록을 수정하지 않습니다. */}
      <form action="/meals" method="get" className="meal-date-filter meal-date-toolbar">
        <div className="date-stepper">
          <Link
            href={`/meals?date=${previousDate}`}
            className="secondary-button date-step-button"
            aria-label={`이전 날 (${previousDate}) 식단 보기`}
          >
            <ChevronLeftIcon size={16} />
            <span>이전 날</span>
          </Link>
          <label htmlFor="meal-date" className="sr-only">식사 날짜</label>
          <div className="date-input-wrap">
            <CalendarIcon size={15} />
            <input id="meal-date" name="date" type="date" min="2000-01-01" max="2100-12-31" defaultValue={date} key={date} required />
          </div>
          <button className="secondary-button" type="submit">조회</button>
          <Link
            href={`/meals?date=${nextDate}`}
            className="secondary-button date-step-button"
            aria-label={`다음 날 (${nextDate}) 식단 보기`}
          >
            <span>다음 날</span>
            <ChevronRightIcon size={16} />
          </Link>
        </div>
        <div className="date-quick-links">
          <Link href="/meals" className="text-link">오늘</Link>
          <Link href={`/meals?date=${yesterday}`} className="text-link">어제</Link>
          <span className="date-tz-note">한국 날짜 기준</span>
        </div>
      </form>
      <MealSuggestions
        date={date}
        target={target}
        consumed={consumed}
        favorites={favorites}
        hasMealRecords={records.length > 0}
      />

      <section className="surface-panel meal-copy-toolbar" aria-label="이전 식단 빠르게 복사">
        <div className="meal-copy-info">
          <CopyIcon size={16} />
          <div>
            <strong>이전 식단 통째로 가져오기</strong>
            <span>루틴 식단을 먹고 있다면 전날 또는 원하는 날짜의 식단을 한 번에 복사할 수 있어요.</span>
          </div>
        </div>
        <div className="meal-copy-actions">
          <form action={copyDayMealsAction}>
            <input type="hidden" name="sourceDate" value={previousDate} />
            <input type="hidden" name="targetDate" value={date} />
            <button
              type="submit"
              className="secondary-button"
              disabled={previousDayRecords.length === 0}
            >
              {previousDayRecords.length > 0
                ? `${formatShortDate(previousDate)} 식단 ${previousDayRecords.length}개 그대로 가져오기`
                : `${formatShortDate(previousDate)} 기록 없음`}
            </button>
          </form>
          <form action={copyDayMealsAction} className="meal-copy-custom-form">
            <input type="hidden" name="targetDate" value={date} />
            <label htmlFor="copy-source-date" className="sr-only">
              복사할 날짜 선택
            </label>
            <input
              id="copy-source-date"
              name="sourceDate"
              type="date"
              min="2000-01-01"
              max="2100-12-31"
              defaultValue={previousDate}
              required
            />
            <button type="submit" className="secondary-button">
              선택 날짜 복사
            </button>
          </form>
        </div>
      </section>

      <NaturalMealAssistant
        date={date}
        favorites={favorites}
        searchAvailable={Boolean(process.env.FOOD_NUTRITION_API_KEY?.trim())}
      />

      {records.length ? <div className="meal-set-day-action"><SaveMealSetForm date={date} scope="day" /></div> : null}
      <div className="meal-workspace">
        <MealForm
          key={`${date}-${initialFavoriteId ?? ""}-${initialAmount ?? ""}`}
          date={date}
          favorites={favorites}
          initialFavoriteId={initialFavoriteId}
          initialAmount={initialAmount}
        />
        <section className="meal-records" aria-labelledby="meal-records-heading">
          <div className="section-heading"><h2 id="meal-records-heading">{date} 기록</h2><span>음식 {records.length}개</span></div>
          {/* 고정된 네 끼니를 모두 표시하므로 빈 끼니와 저장된 기록을 구분할 수 있습니다. */}
          {Object.entries(mealTypes).map(([type, label]) => {
            const meals = records.filter((record) => record.mealType === type);
            const total = sumNutrition(meals.map((record) => record.totals));
            return (
              <section key={type} className="surface-panel meal-group" id={`meal-group-${type}`} aria-labelledby={`meal-group-${type}-heading`}>
                <div className="section-heading"><h3 id={`meal-group-${type}-heading`}>{label}</h3><span>{formatNumber(total.calories)} kcal</span></div>
                {meals.length ? <ul className="meal-record-list">{meals.map((meal) => (
                  <li key={meal.id}>
                    <div className="meal-record-name">
                      <strong>{meal.name}</strong>
                      <div className="meal-record-head-actions">
                        <span>{formatNumber(meal.amount)} {foodUnits[meal.unit]}</span>
                        <form action={deleteMealAction}>
                          <input type="hidden" name="mealId" value={meal.id} />
                          <input type="hidden" name="date" value={date} />
                          <button
                            type="submit"
                            className="meal-delete-btn"
                            aria-label={`${meal.name} 기록 삭제`}
                          >
                            <TrashIcon size={13} />
                            <span>삭제</span>
                          </button>
                        </form>
                      </div>
                    </div>
                    <dl className="meal-record-nutrients">
                      <div><dt>칼로리</dt><dd>{formatNumber(meal.totals.calories)} kcal</dd></div>
                      <div><dt>탄수화물</dt><dd>{formatNumber(meal.totals.carbs)} g</dd></div>
                      <div><dt>단백질</dt><dd>{formatNumber(meal.totals.protein)} g</dd></div>
                      <div><dt>지방</dt><dd>{formatNumber(meal.totals.fat)} g</dd></div>
                    </dl>
                  </li>
                ))}</ul> : <p className="meal-empty">기록이 없습니다.</p>}
                {meals.length ? <SaveMealSetForm date={date} scope={type as keyof typeof mealTypes} /> : null}
              </section>
            );
          })}
          <p className="meal-record-note">영양정보는 소수 첫째 자리까지 표시합니다.</p>
        </section>
      </div>
      <MealSets sets={sets} date={date} />
    </main>
  );
}
