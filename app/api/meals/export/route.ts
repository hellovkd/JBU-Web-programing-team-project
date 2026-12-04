import { getCurrentUser } from "@/features/integration/lib/session";
import { getMealStatsBundle, type MealStatDays } from "@/features/meal-management/lib/mealStats";
import { MealRecord } from "@/features/meal-management/models/MealRecord";
import {
  foodUnits,
  formatWeekday,
  getTodayDate,
  isValidMealDate,
  mealTypes,
} from "@/features/nutrition-tracking/lib/mealNutrition";
import { getMacroRecords, resolveUserTarget } from "@/features/personal-goals/lib/macroRecords";

export const runtime = "nodejs";

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(Math.round(value * 10) / 10) : "";
  }
  const str = String(value);
  // 스프레드시트 수식 인젝션을 방지하기 위해 위험 접두 문자로 시작하면 작은따옴표를 붙입니다.
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

function buildCsvRow(cells: Array<string | number | null | undefined>): string {
  return cells.map((cell) => escapeCsvCell(cell)).join(",");
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const daysParam = searchParams.get("days");
  const days: MealStatDays = daysParam === "1" ? 1 : daysParam === "30" ? 30 : 7;
  const rawDate = searchParams.get("date") ?? "";
  const anchorDate = isValidMealDate(rawDate) ? rawDate : getTodayDate();
  const mode = searchParams.get("mode") === "detailed" ? "detailed" : "summary";

  const [bundle, calculations] = await Promise.all([
    getMealStatsBundle(user.id, days, anchorDate),
    getMacroRecords(user.id),
  ]);
  const { target } = resolveUserTarget(calculations[0], user.bodySpec);

  const rows: string[] = [];
  if (mode === "summary") {
    rows.push(
      buildCsvRow([
        "날짜",
        "요일",
        "기록음식수",
        "칼로리(kcal)",
        "탄수화물(g)",
        "단백질(g)",
        "지방(g)",
        "수분섭취(mL)",
        "체중(kg)",
        "목표칼로리(kcal)",
      ]),
    );

    for (const entry of bundle.entries) {
      rows.push(
        buildCsvRow([
          entry.date,
          formatWeekday(entry.date),
          entry.count,
          entry.nutrients ? entry.nutrients.calories : "",
          entry.nutrients ? entry.nutrients.carbs : "",
          entry.nutrients ? entry.nutrients.protein : "",
          entry.nutrients ? entry.nutrients.fat : "",
          entry.waterMl ?? "",
          entry.weight ?? "",
          target?.calories ?? "",
        ]),
      );
    }
  } else {
    rows.push(
      buildCsvRow([
        "날짜",
        "요일",
        "끼니",
        "음식명",
        "섭취량",
        "단위",
        "칼로리(kcal)",
        "탄수화물(g)",
        "단백질(g)",
        "지방(g)",
      ]),
    );

    const records = await MealRecord.find({
      userId: user.id,
      date: { $gte: bundle.startDate, $lte: bundle.anchorDate },
    })
      .sort({ date: 1, createdAt: 1 })
      .lean();

    for (const rec of records) {
      const mealLabel =
        mealTypes[rec.mealType as keyof typeof mealTypes] ?? rec.mealType;
      const unitLabel =
        foodUnits[rec.unit as keyof typeof foodUnits] ?? rec.unit;
      rows.push(
        buildCsvRow([
          rec.date,
          formatWeekday(rec.date),
          mealLabel,
          rec.name,
          rec.amount,
          unitLabel,
          rec.totals.calories,
          rec.totals.carbs,
          rec.totals.protein,
          rec.totals.fat,
        ]),
      );
    }
  }

  // 한글이 Windows Excel에서도 깨지지 않도록 UTF-8 BOM을 맨 앞에 추가합니다.
  const csvBody = `\uFEFF${rows.join("\r\n")}\r\n`;
  const filename = `tandanji-${mode}-${bundle.startDate}-to-${bundle.anchorDate}.csv`;

  return new Response(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
