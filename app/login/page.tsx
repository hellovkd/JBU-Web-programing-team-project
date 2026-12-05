import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/features/integration/auth";
import { CoachBanner } from "@/features/integration/components/CoachBear";
import { SparklesIcon } from "@/features/integration/components/Icons";
import { loginAction } from "@/features/integration/lib/actions";
import { authenticationConfigured } from "@/features/integration/lib/config";
import { safeReturnTo } from "@/features/integration/lib/authValidation";
import { SubmitButton } from "@/features/integration/components/SubmitButton";

type Props = {
  searchParams: Promise<{ error?: string; code?: string; notice?: string; next?: string }>;
};
export const metadata = { title: "로그인" };

// searchParams로 오류를 표시하고 form action에 로그인 액션을 연결합니다.
export default async function LoginPage({ searchParams }: Props) {
  const { error, code, notice, next: nextValue } = await searchParams;
  const next = safeReturnTo(nextValue);
  const configured = authenticationConfigured();
  const rateLimited =
    error === "ratelimited" ||
    (error === "CredentialsSignin" && code === "ratelimited");
  if (configured && (await auth())?.user) redirect(next);
  // 로그인 기능과 상태 안내는 유지하고 장식용 소개 문구를 줄여 폼을 바로 보여줍니다.
  return (
    <main id="main" className="content-shell auth-shell">
      <div className="page-heading">
        <div className="page-heading-title">
          <span className="page-heading-icon">
            <SparklesIcon size={20} />
          </span>
          <h1 id="login-heading">로그인</h1>
        </div>
        <p>오늘의 섭취량, 부족 영양소 추천, 기간별 통계까지 이어서 확인하세요.</p>
      </div>
      <CoachBanner
        badge="환영해요"
        message="다시 오셨군요! 로그인하시면 오늘 목표와 식단 기록을 바로 이어서 코칭해 드릴게요."
      />
      <section
        className="surface-panel auth-panel"
        aria-labelledby="login-heading"
      >
        {notice === "save" ? (
          <p className="notice info-notice">
            계산과 기록을 이용하려면 로그인해주세요.
          </p>
        ) : null}
        {notice === "registered-record-retry" ? (
          <p className="notice warning-notice" role="status">
            회원가입은 완료됐지만 첫 계산 기록을 저장하지 못했습니다. 로그인 후 목표 설정에서 다시 저장해주세요.
          </p>
        ) : null}
        {notice === "registered" ? (
          <p className="notice info-notice">
            회원가입이 완료되었습니다. 이메일과 비밀번호로 로그인해주세요.
          </p>
        ) : null}
        {!configured || error === "config" ? (
          <p className="notice warning-notice" role="status">
            로그인 연결을 준비하고 있습니다. 연결이 완료되면 로그인할 수 있어요.
          </p>
        ) : null}
        {error && error !== "config" ? (
          <p className="notice error-notice" role="alert">
            {rateLimited
              ? "로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요."
              : error === "database"
                ? "로그인 요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요."
                : "이메일 또는 비밀번호가 올바르지 않습니다."}
          </p>
        ) : null}
        <form action={loginAction} className="auth-form">
          <input type="hidden" name="next" value={next} />
          <div className="field-group">
            <label htmlFor="email">이메일</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="이메일 주소 입력"
              maxLength={254}
              required
            />
          </div>
          <div className="field-group">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={8}
              maxLength={72}
              placeholder="비밀번호 입력"
              required
            />
          </div>
          <SubmitButton label="로그인" disabled={!configured} />
        </form>
        <p className="auth-switch">
          <Link href="/register">회원가입</Link>
        </p>
      </section>
    </main>
  );
}
