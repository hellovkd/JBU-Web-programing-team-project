import { Types } from "mongoose";
import { DailyLog } from "@/features/daily-log/models/DailyLog";
import { connectDB } from "@/features/integration/lib/mongodb";
import { MealRecord } from "@/features/meal-management/models/MealRecord";
import {
  getPreviousMealDate,
  isValidMealDate,
  type Nutrients,
} from "@/features/nutrition-tracking/lib/mealNutrition";

export type AchievementBadge = {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
  progressRatio: number;
  tier: "sprout" | "forest" | "gold";
};

export type AchievementSummary = {
  currentStreak: number;
  longestStreak: number;
  totalRecordedDays: number;
  proteinStreak: number;
  loggedToday: boolean;
  unlockedCount: number;
  totalBadges: number;
  badges: AchievementBadge[];
  celebrationHeadline?: string;
};

type DayAggregate = {
  _id: string;
  calories: number;
  protein: number;
  count: number;
};

function subtractDays(date: string, days: number): string {
  const target = new Date(new Date(`${date}T00:00:00.000Z`).getTime() - days * 86400000);
  return target.toISOString().slice(0, 10);
}

export async function getUserAchievements(
  userId: string,
  context: {
    today: string;
    target?: Nutrients;
    favoritesCount: number;
    setsCount: number;
    recipesCount: number;
    todayWaterMl: number;
    waterGoalMl: number;
  },
): Promise<AchievementSummary> {
  const {
    today,
    target,
    favoritesCount,
    setsCount,
    recipesCount,
    todayWaterMl,
    waterGoalMl,
  } = context;

  const startDate = isValidMealDate(today) ? subtractDays(today, 90) : "2000-01-01";
  await connectDB();

  const [dayAggs, waterGoalDays] = await Promise.all([
    MealRecord.aggregate<DayAggregate>([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          date: { $gte: startDate, $lte: today },
        },
      },
      {
        $group: {
          _id: "$date",
          calories: { $sum: "$totals.calories" },
          protein: { $sum: "$totals.protein" },
          count: { $sum: 1 },
        },
      },
    ]),
    DailyLog.countDocuments({
      userId,
      $expr: { $gte: ["$waterMl", "$waterGoalMl"] },
    }),
  ]);

  const dayMap = new Map<string, DayAggregate>();
  for (const row of dayAggs) {
    dayMap.set(row._id, row);
  }

  const recordedDates = [...dayMap.keys()].sort();
  const totalRecordedDays = recordedDates.length;
  const loggedToday = dayMap.has(today);

  // 현재 연속 기록일 (오늘 미기록이면 어제까지 이어진 스트릭 유지)
  let currentStreak = 0;
  let cursor = loggedToday ? today : getPreviousMealDate(today);
  while (dayMap.has(cursor)) {
    currentStreak += 1;
    cursor = getPreviousMealDate(cursor);
  }

  // 최장 연속 기록일
  let longestStreak = 0;
  let running = 0;
  let prevDate = "";
  for (const date of recordedDates) {
    if (prevDate && getPreviousMealDate(date) === prevDate) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevDate = date;
  }

  // 단백질 목표(85%+) 연속 달성일
  let proteinStreak = 0;
  let maxProteinStreak = 0;
  if (target && target.protein > 0) {
    const threshold = target.protein * 0.85;
    let pCursor = loggedToday ? today : getPreviousMealDate(today);
    while (dayMap.has(pCursor) && (dayMap.get(pCursor)?.protein ?? 0) >= threshold) {
      proteinStreak += 1;
      pCursor = getPreviousMealDate(pCursor);
    }
    let pRun = 0;
    let pPrev = "";
    for (const date of recordedDates) {
      const met = (dayMap.get(date)?.protein ?? 0) >= threshold;
      if (met) {
        pRun = pPrev && getPreviousMealDate(date) === pPrev ? pRun + 1 : 1;
        if (pRun > maxProteinStreak) maxProteinStreak = pRun;
        pPrev = date;
      } else {
        pRun = 0;
        pPrev = "";
      }
    }
  }

  // 적정 칼로리(85%~110%) 달성일
  let balancedDaysCount = 0;
  if (target && target.calories > 0) {
    const minCal = target.calories * 0.85;
    const maxCal = target.calories * 1.1;
    for (const row of dayAggs) {
      if (row.calories >= minCal && row.calories <= maxCal) {
        balancedDaysCount += 1;
      }
    }
  }

  const bestStreak = Math.max(currentStreak, longestStreak);
  const waterGoalMetCount = Math.max(
    waterGoalDays,
    todayWaterMl >= waterGoalMl && waterGoalMl > 0 ? 1 : 0,
  );
  const curatorScore = favoritesCount + (setsCount + recipesCount) * 2;
  const curatorUnlocked = favoritesCount >= 5 || setsCount >= 1 || recipesCount >= 1;

  const badges: AchievementBadge[] = [
    {
      id: "first-log",
      title: "첫 발자국",
      description: "첫 번째 식단 기록을 완료했어요.",
      unlocked: totalRecordedDays >= 1,
      progressText: `${Math.min(1, totalRecordedDays)} / 1일`,
      progressRatio: Math.min(1, totalRecordedDays),
      tier: "sprout",
    },
    {
      id: "streak-3",
      title: "작심삼일 돌파",
      description: "3일 연속으로 식단을 꾸준히 기록했어요.",
      unlocked: bestStreak >= 3,
      progressText: `${Math.min(3, bestStreak)} / 3일`,
      progressRatio: Math.min(1, bestStreak / 3),
      tier: "sprout",
    },
    {
      id: "streak-7",
      title: "일주일 완주왕",
      description: "7일 연속 기록으로 건강한 루틴을 만들었어요.",
      unlocked: bestStreak >= 7,
      progressText: `${Math.min(7, bestStreak)} / 7일`,
      progressRatio: Math.min(1, bestStreak / 7),
      tier: "gold",
    },
    {
      id: "protein-3",
      title: "단백질 수호자",
      description: "단백질 목표(85%+)를 3일 연속 달성했어요.",
      unlocked: maxProteinStreak >= 3,
      progressText:
        target && target.protein > 0
          ? `${Math.min(3, maxProteinStreak)} / 3일`
          : "목표 설정 필요",
      progressRatio: target && target.protein > 0 ? Math.min(1, maxProteinStreak / 3) : 0,
      tier: "forest",
    },
    {
      id: "balance-5",
      title: "칼로리 밸런스 장인",
      description: "목표 칼로리 적정 구간(85~110%)을 5일 맞췄어요.",
      unlocked: balancedDaysCount >= 5,
      progressText:
        target && target.calories > 0
          ? `${Math.min(5, balancedDaysCount)} / 5일`
          : "목표 설정 필요",
      progressRatio: target && target.calories > 0 ? Math.min(1, balancedDaysCount / 5) : 0,
      tier: "gold",
    },
    {
      id: "water-goal",
      title: "수분 충전 완료",
      description: "하루 물 마시기 목표를 100% 채웠어요.",
      unlocked: waterGoalMetCount >= 1,
      progressText: `${Math.min(1, waterGoalMetCount)} / 1일`,
      progressRatio: Math.min(1, waterGoalMetCount),
      tier: "sprout",
    },
    {
      id: "food-curator",
      title: "나만의 식탁 큐레이터",
      description: "내 음식 5개 이상 또는 식사 세트·레시피를 만들었어요.",
      unlocked: curatorUnlocked,
      progressText: curatorUnlocked ? "달성 완료" : `내 음식 ${Math.min(5, favoritesCount)} / 5개`,
      progressRatio: curatorUnlocked ? 1 : Math.min(1, curatorScore / 5),
      tier: "forest",
    },
  ];

  const unlockedCount = badges.filter((badge) => badge.unlocked).length;

  let celebrationHeadline: string | undefined;
  if (currentStreak >= 7) {
    celebrationHeadline = `대단해요! ${currentStreak}일 연속 기록으로 '일주일 완주왕' 페이스를 달리고 있어요.`;
  } else if (currentStreak >= 3) {
    celebrationHeadline = `멋져요! ${currentStreak}일 연속 기록 중이에요. 이 흐름을 계속 이어가 봅시다!`;
  } else if (loggedToday && unlockedCount > 0) {
    celebrationHeadline = `오늘 기록 완료! 지금까지 곰 코치 배지 ${unlockedCount}개를 모았어요.`;
  } else if (!loggedToday && currentStreak > 0) {
    celebrationHeadline = `어제까지 ${currentStreak}일 연속 기록했어요. 오늘 한 끼만 남겨도 스트릭이 이어져요!`;
  }

  return {
    currentStreak,
    longestStreak,
    totalRecordedDays,
    proteinStreak,
    loggedToday,
    unlockedCount,
    totalBadges: badges.length,
    badges,
    celebrationHeadline,
  };
}
