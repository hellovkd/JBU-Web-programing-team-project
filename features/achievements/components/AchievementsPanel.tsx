import {
  AwardIcon,
  CheckCircleIcon,
  FlameIcon,
  SparklesIcon,
} from "@/features/integration/components/Icons";
import { NumberTicker } from "@/features/integration/components/MagicPrimitives";
import type { AchievementSummary } from "@/features/achievements/lib/achievements";

export function AchievementsPanel({ summary }: { summary: AchievementSummary }) {
  return (
    <section
      className="surface-panel achievements-panel"
      aria-labelledby="achievements-heading"
    >
      <div className="dashboard-card-head">
        <div className="dashboard-card-title">
          <AwardIcon size={18} />
          <h2 id="achievements-heading">연속 기록 스트릭 &amp; 곰 코치 배지</h2>
        </div>
        <span className="achievement-count-pill">
          획득 {summary.unlockedCount} / {summary.totalBadges}
        </span>
      </div>

      <dl className="streak-kpi-strip">
        <div>
          <dt>
            <FlameIcon size={14} />
            <span>현재 연속 기록</span>
          </dt>
          <dd>
            <NumberTicker value={summary.currentStreak} />
            <span>일</span>
          </dd>
          <small>{summary.loggedToday ? "오늘 기록 완료" : "오늘 기록하면 이어져요"}</small>
        </div>
        <div>
          <dt>최장 연속 기록</dt>
          <dd>
            <NumberTicker value={summary.longestStreak} />
            <span>일</span>
          </dd>
          <small>최근 90일 기준</small>
        </div>
        <div>
          <dt>단백질 연속 달성</dt>
          <dd>
            <NumberTicker value={summary.proteinStreak} />
            <span>일</span>
          </dd>
          <small>목표의 85% 이상</small>
        </div>
        <div>
          <dt>누적 기록일</dt>
          <dd>
            <NumberTicker value={summary.totalRecordedDays} />
            <span>일</span>
          </dd>
          <small>최근 90일 내 식단 기록</small>
        </div>
      </dl>

      <ul className="badge-grid" role="list">
        {summary.badges.map((badge) => {
          const pct = Math.round(badge.progressRatio * 100);
          return (
            <li
              key={badge.id}
              className={`badge-card tier-${badge.tier} ${badge.unlocked ? "is-unlocked" : "is-locked"}`}
            >
              <div className="badge-card-top">
                <span className="badge-card-icon" aria-hidden="true">
                  {badge.unlocked ? <CheckCircleIcon size={17} /> : <SparklesIcon size={17} />}
                </span>
                <span className="badge-status-label">
                  {badge.unlocked ? "달성 완료" : badge.progressText}
                </span>
              </div>
              <h3>{badge.title}</h3>
              <p>{badge.description}</p>
              {!badge.unlocked ? (
                <div
                  className="badge-progress-track"
                  role="progressbar"
                  aria-label={`${badge.title} 진행도`}
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="badge-progress-fill" style={{ width: `${pct}%` }} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
