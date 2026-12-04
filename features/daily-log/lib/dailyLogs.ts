import { connectDB } from "@/features/integration/lib/mongodb";
import { isValidMealDate } from "@/features/nutrition-tracking/lib/mealNutrition";
import { DailyLog as DailyLogModel } from "@/features/daily-log/models/DailyLog";

export type SavedDailyLog = {
  date: string;
  waterMl: number;
  waterGoalMl: number;
  weight: number | null;
};

type DailyLogLean = {
  date: string;
  waterMl: number;
  waterGoalMl: number;
  weight?: number | null;
};

const DEFAULT_WATER_GOAL_ML = 2000;

function toSavedDailyLog(doc: DailyLogLean): SavedDailyLog {
  return {
    date: doc.date,
    waterMl: Number.isFinite(doc.waterMl) ? doc.waterMl : 0,
    waterGoalMl: Number.isFinite(doc.waterGoalMl) ? doc.waterGoalMl : DEFAULT_WATER_GOAL_ML,
    weight: typeof doc.weight === "number" && Number.isFinite(doc.weight) ? doc.weight : null,
  };
}

export async function getDailyLog(
  userId: string,
  date: string,
): Promise<SavedDailyLog> {
  if (!isValidMealDate(date)) {
    throw new Error("조회할 날짜를 올바르게 선택해주세요.");
  }
  await connectDB();
  const doc = await DailyLogModel.findOne({ userId, date }).lean();
  if (doc) {
    return toSavedDailyLog(doc as DailyLogLean);
  }
  // 오늘 기록이 없으면 직전 기록의 하루 수분 목표를 이어받습니다.
  const latest = await DailyLogModel.findOne({ userId })
    .sort({ date: -1 })
    .select({ waterGoalMl: 1 })
    .lean();
  const inheritedGoal =
    latest && typeof latest.waterGoalMl === "number" && Number.isFinite(latest.waterGoalMl)
      ? latest.waterGoalMl
      : DEFAULT_WATER_GOAL_ML;

  return {
    date,
    waterMl: 0,
    waterGoalMl: inheritedGoal,
    weight: null,
  };
}

export async function getDailyLogsInRange(
  userId: string,
  startDate: string,
  endDate: string,
): Promise<Map<string, SavedDailyLog>> {
  if (!isValidMealDate(startDate) || !isValidMealDate(endDate)) {
    throw new Error("조회 기간 날짜를 확인해주세요.");
  }
  await connectDB();
  const docs = await DailyLogModel.find({
    userId,
    date: { $gte: startDate, $lte: endDate },
  }).lean();

  const map = new Map<string, SavedDailyLog>();
  for (const doc of docs) {
    const item = toSavedDailyLog(doc as DailyLogLean);
    map.set(item.date, item);
  }
  return map;
}

export async function updateWaterLog(
  userId: string,
  input: {
    date: string;
    deltaMl?: number;
    reset?: boolean;
    goalMl?: number;
  },
): Promise<SavedDailyLog> {
  if (!isValidMealDate(input.date)) {
    throw new Error("날짜 형식이 올바르지 않습니다.");
  }
  const current = await getDailyLog(userId, input.date);

  let nextGoalMl = current.waterGoalMl;
  if (input.goalMl !== undefined) {
    if (!Number.isFinite(input.goalMl) || input.goalMl < 500 || input.goalMl > 6000) {
      throw new Error("하루 수분 목표는 500~6,000mL 범위로 입력해주세요.");
    }
    nextGoalMl = Math.round(input.goalMl / 50) * 50;
  }

  let nextWaterMl = current.waterMl;
  if (input.reset) {
    nextWaterMl = 0;
  } else if (input.deltaMl !== undefined) {
    if (!Number.isFinite(input.deltaMl) || input.deltaMl < -5000 || input.deltaMl > 5000) {
      throw new Error("수분 변화량을 확인해주세요.");
    }
    nextWaterMl = Math.max(0, Math.min(10000, Math.round(current.waterMl + input.deltaMl)));
  }

  const updated = await DailyLogModel.findOneAndUpdate(
    { userId, date: input.date },
    {
      $set: { waterMl: nextWaterMl, waterGoalMl: nextGoalMl },
      $setOnInsert: { weight: current.weight },
    },
    { upsert: true, new: true },
  ).lean();

  return toSavedDailyLog(updated as DailyLogLean);
}

export async function saveDailyWeight(
  userId: string,
  date: string,
  weight: number | null,
): Promise<SavedDailyLog> {
  if (!isValidMealDate(date)) {
    throw new Error("날짜 형식이 올바르지 않습니다.");
  }
  let normalizedWeight: number | null = null;
  if (weight !== null) {
    if (!Number.isFinite(weight) || weight < 20 || weight > 350) {
      throw new Error("체중은 20~350kg 범위로 입력해주세요.");
    }
    normalizedWeight = Math.round(weight * 10) / 10;
  }

  const current = await getDailyLog(userId, date);
  const updated = await DailyLogModel.findOneAndUpdate(
    { userId, date },
    {
      $set: { weight: normalizedWeight },
      $setOnInsert: { waterMl: current.waterMl, waterGoalMl: current.waterGoalMl },
    },
    { upsert: true, new: true },
  ).lean();

  return toSavedDailyLog(updated as DailyLogLean);
}
