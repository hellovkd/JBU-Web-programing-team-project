"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  DropletsIcon,
  MinusIcon,
  PlusIcon,
  ScaleIcon,
} from "@/features/integration/components/Icons";
import {
  saveDailyWeightAction,
  updateWaterAction,
} from "@/features/daily-log/lib/dailyLogActions";
import type { SavedDailyLog } from "@/features/daily-log/lib/dailyLogs";
import { formatNumber } from "@/features/nutrition-tracking/lib/mealNutrition";

export function DailyWellnessCard({
  initialLog,
  referenceWeight,
}: {
  initialLog: SavedDailyLog;
  referenceWeight?: number;
}) {
  const [log, setLog] = useState<SavedDailyLog>(initialLog);
  const [goalInput, setGoalInput] = useState<string>(String(initialLog.waterGoalMl));
  const [weightInput, setWeightInput] = useState<string>(
    initialLog.weight !== null ? String(initialLog.weight) : "",
  );
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const waterPct =
    log.waterGoalMl > 0
      ? Math.min(100, Math.round((log.waterMl / log.waterGoalMl) * 100))
      : 0;
  const cupsCount = (log.waterMl / 250).toFixed(1);

  const weightDiff =
    log.weight !== null && referenceWeight !== undefined
      ? Math.round((log.weight - referenceWeight) * 10) / 10
      : null;

  function runWaterUpdate(payload: { deltaMl?: number; reset?: boolean; goalMl?: number }, successText: string) {
    setErrorMessage("");
    startTransition(async () => {
      const res = await updateWaterAction({ date: log.date, ...payload });
      if (!res.ok || !res.log) {
        setErrorMessage(res.error ?? "수분 기록을 업데이트하지 못했습니다.");
        return;
      }
      setLog(res.log);
      setGoalInput(String(res.log.waterGoalMl));
      setStatusMessage(successText);
    });
  }

  function handleGoalSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(goalInput);
    if (!Number.isFinite(parsed) || parsed < 500 || parsed > 6000) {
      setErrorMessage("하루 수분 목표는 500~6,000mL 범위로 입력해주세요.");
      return;
    }
    runWaterUpdate({ goalMl: parsed }, `하루 수분 목표를 ${formatNumber(Math.round(parsed / 50) * 50)}mL로 변경했습니다.`);
  }

  function handleWeightSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    startTransition(async () => {
      const res = await saveDailyWeightAction({ date: log.date, weightText: weightInput });
      if (!res.ok || !res.log) {
        setErrorMessage(res.error ?? "오늘 체중을 저장하지 못했습니다.");
        return;
      }
      setLog(res.log);
      setWeightInput(res.log.weight !== null ? String(res.log.weight) : "");
      setStatusMessage(
        res.log.weight !== null
          ? `오늘 체중 ${res.log.weight}kg을 기록했습니다.`
          : "오늘 체중 기록을 비웠습니다.",
      );
    });
  }

  function clearWeight() {
    setErrorMessage("");
    startTransition(async () => {
      const res = await saveDailyWeightAction({ date: log.date, weightText: "" });
      if (!res.ok || !res.log) {
        setErrorMessage(res.error ?? "체중 기록을 삭제하지 못했습니다.");
        return;
      }
      setLog(res.log);
      setWeightInput("");
      setStatusMessage("오늘 체중 기록을 지웠습니다.");
    });
  }

  return (
    <section
      id="daily-wellness"
      className="surface-panel daily-wellness-card"
      aria-labelledby="daily-wellness-heading"
    >
      <div className="dashboard-card-head">
        <div className="dashboard-card-title">
          <DropletsIcon size={18} />
          <h2 id="daily-wellness-heading">오늘 수분 · 체중 데일리 체크</h2>
        </div>
        <span className="dashboard-muted-count">{log.date}</span>
      </div>

      {errorMessage ? (
        <p className="notice error-notice" role="alert">
          {errorMessage}
        </p>
      ) : null}
      {statusMessage && !errorMessage ? (
        <p className="notice info-notice" role="status">
          {statusMessage}
        </p>
      ) : null}

      <div className="daily-wellness-grid">
        <div className="wellness-block">
          <div className="wellness-block-head">
            <div>
              <h3>수분 섭취</h3>
              <p className="wellness-metric-line">
                <strong>{formatNumber(log.waterMl)}</strong>
                <span>/ {formatNumber(log.waterGoalMl)} mL</span>
                <small>약 {cupsCount}잔</small>
              </p>
            </div>
            <span className={`wellness-pct-badge${waterPct >= 100 ? " is-complete" : ""}`}>
              {waterPct}%
            </span>
          </div>

          <div
            className="water-progress-track"
            role="progressbar"
            aria-label="오늘 수분 섭취 달성률"
            aria-valuenow={waterPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="water-progress-fill" style={{ width: `${waterPct}%` }} />
          </div>

          <div className="water-quick-actions">
            <button
              type="button"
              className="primary-button water-btn"
              disabled={pending}
              onClick={() => runWaterUpdate({ deltaMl: 250 }, "물 250mL를 추가했습니다.")}
            >
              <PlusIcon size={14} />
              <span>250mL</span>
            </button>
            <button
              type="button"
              className="primary-button water-btn"
              disabled={pending}
              onClick={() => runWaterUpdate({ deltaMl: 500 }, "물 500mL를 추가했습니다.")}
            >
              <PlusIcon size={14} />
              <span>500mL</span>
            </button>
            <button
              type="button"
              className="secondary-button water-btn"
              disabled={pending || log.waterMl <= 0}
              onClick={() => runWaterUpdate({ deltaMl: -250 }, "물 250mL를 뺐습니다.")}
            >
              <MinusIcon size={14} />
              <span>250mL</span>
            </button>
            <button
              type="button"
              className="secondary-button water-btn"
              disabled={pending || log.waterMl <= 0}
              onClick={() => runWaterUpdate({ reset: true }, "오늘 수분 기록을 초기화했습니다.")}
            >
              <span>초기화</span>
            </button>
          </div>

          <details className="water-goal-details">
            <summary>수분 목표 조정 ({formatNumber(log.waterGoalMl)}mL)</summary>
            <form onSubmit={handleGoalSubmit} className="water-goal-form">
              <label htmlFor="daily-water-goal" className="sr-only">
                하루 수분 목표 (mL)
              </label>
              <div className="input-with-unit">
                <input
                  id="daily-water-goal"
                  type="number"
                  min={500}
                  max={6000}
                  step={50}
                  value={goalInput}
                  onChange={(event) => setGoalInput(event.target.value)}
                  required
                />
                <span>mL</span>
              </div>
              <button type="submit" className="secondary-button" disabled={pending}>
                목표 저장
              </button>
            </form>
          </details>
        </div>

        <div className="wellness-block">
          <div className="wellness-block-head">
            <div>
              <h3>
                <ScaleIcon size={15} />
                <span>오늘 체중</span>
              </h3>
              <p className="wellness-metric-line">
                {log.weight !== null ? (
                  <>
                    <strong>{log.weight}</strong>
                    <span>kg</span>
                  </>
                ) : (
                  <span className="wellness-unlogged">오늘 미기록</span>
                )}
              </p>
            </div>
            {weightDiff !== null ? (
              <span className="wellness-diff-pill">
                목표 기준 {weightDiff > 0 ? `+${weightDiff}` : weightDiff}kg
              </span>
            ) : null}
          </div>

          <form onSubmit={handleWeightSubmit} className="weight-inline-form">
            <label htmlFor="daily-weight-input" className="sr-only">
              오늘 체중 (kg)
            </label>
            <div className="input-with-unit">
              <input
                id="daily-weight-input"
                type="number"
                min={20}
                max={350}
                step="0.1"
                placeholder={referenceWeight ? String(referenceWeight) : "65.0"}
                value={weightInput}
                onChange={(event) => setWeightInput(event.target.value)}
              />
              <span>kg</span>
            </div>
            <button type="submit" className="primary-button" disabled={pending}>
              체중 저장
            </button>
            {log.weight !== null ? (
              <button
                type="button"
                className="secondary-button"
                disabled={pending}
                onClick={clearWeight}
              >
                지우기
              </button>
            ) : null}
          </form>
          <p className="field-hint">
            매일 체중을 남기면 식단 통계에서 칼로리 섭취량과 체중 변화 추이를 함께 비교할 수 있어요.
          </p>
        </div>
      </div>
    </section>
  );
}
