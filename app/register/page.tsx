import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/features/integration/auth";
import { registerAction } from "@/features/integration/lib/actions";
import { authenticationConfigured } from "@/features/integration/lib/config";
import { SparklesIcon } from "@/features/integration/components/Icons";
import { SubmitButton } from "@/features/integration/components/SubmitButton";
import { BodyFields } from "@/features/personal-goals/components/BodyFields";
import { RegisterConversation } from "@/features/integration/components/RegisterConversation";

type Props = { searchParams: Promise<{ error?: string }> };
export const metadata = { title: "회원가입" };
const errors: Record<string, string> = {
  input:
    "이름, 이메일, 비밀번호와 신체 정보를 확인해주세요. 비밀번호는 8자 이상, UTF-8 72바이트 이하로 입력해주세요.",
  infeasible:
    "입력한 신체 정보와 목표에서는 탄단지 배분을 계산할 수 없습니다. 체중과 목표를 다시 확인해주세요.",
  duplicate: "이미 가입된 이메일입니다. 기존 계정으로 로그인해주세요.",
  database:
    "회원가입을 처리하지 못했습니다. 연결 상태를 확인한 뒤 다시 시도해주세요.",
};

// 회원가입 시 계정과 신체 정보·목표를 함께 받아 최초 탄단지를 계산·저장합니다.
export default async function RegisterPage({ searchParams }: Props) {
  const { error } = await searchParams;
  const configured = authenticationConfigured();
  if (configured && (await auth())?.user) redirect("/");
  // 가입 입력과 검증은 유지하고 계정·신체 정보에 필요한 안내만 표시합니다.
  return (
    <main id="main" className="content-shell register-shell">
      <div className="page-heading">
        <div className="page-heading-title">
          <span className="page-heading-icon">
            <SparklesIcon size={20} />
          </span>
          <h1>회원가입</h1>
        </div>
      </div>
      {!configured ? (
        <p className="notice warning-notice" role="status">
          회원가입 연결을 준비하고 있습니다. 연결이 완료되면 정보를 등록할 수
          있어요.
        </p>
      ) : null}
      {error && errors[error] ? (
        <p className="notice error-notice" role="alert">
          {errors[error]}
        </p>
      ) : null}
      <form action={registerAction}>
        {/* 각 단계는 같은 폼에 남겨 이전 답변을 보존하고 한 번에 제출합니다. */}
        <RegisterConversation account={<section className="surface-panel registration-account">
          <div className="panel-header">
            <h2>계정 정보</h2>
          </div>
          <div className="auth-form">
            <div className="field-group">
              <label htmlFor="name">이름</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={50}
                placeholder="이름 입력"
                required
              />
            </div>
            <div className="field-group">
              <label htmlFor="email">이메일</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="이메일 주소 입력"
                required
              />
            </div>
            <div className="field-group">
              <label htmlFor="password">비밀번호</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                placeholder="8자 이상 입력"
                required
                aria-describedby="password-hint"
              />
              <p className="field-hint" id="password-hint">
                8자 이상, UTF-8 72바이트 이하. 한글 등은 글자당 여러 바이트를
                사용합니다.
              </p>
            </div>
          </div>
        </section>} body={<section className="surface-panel registration-body">
          <div className="panel-header">
            <div>
              <h2>신체 정보와 목표</h2>
              <p>만 18세 이상 성인 기준으로 입력해주세요.</p>
            </div>
          </div>
          <BodyFields />
          <SubmitButton label="가입하고 로그인" disabled={!configured} />
          <p className="auth-switch">
            <Link href="/login">로그인</Link>
          </p>
        </section>} />
      </form>
    </main>
  );
}
