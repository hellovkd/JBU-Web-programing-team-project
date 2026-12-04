import {
  Schema,
  model,
  models,
  type InferSchemaType,
  type Model,
} from "mongoose";

// 일일 수분 섭취량(mL)과 체중(kg)을 날짜별 1건으로 보관합니다.
const dailyLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    waterMl: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 10000,
      validate: Number.isFinite,
    },
    waterGoalMl: {
      type: Number,
      required: true,
      default: 2000,
      min: 500,
      max: 6000,
      validate: Number.isFinite,
    },
    weight: {
      type: Number,
      default: null,
      validate: {
        validator: (value: number | null | undefined) =>
          value === null ||
          value === undefined ||
          (Number.isFinite(value) && value >= 20 && value <= 350),
        message: "체중은 20~350kg 범위로 입력해주세요.",
      },
    },
  },
  { timestamps: true },
);

dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

type DailyLogDocument = InferSchemaType<typeof dailyLogSchema>;

export const DailyLog: Model<DailyLogDocument> =
  (models.DailyLog as Model<DailyLogDocument> | undefined) ??
  model<DailyLogDocument>("DailyLog", dailyLogSchema);
