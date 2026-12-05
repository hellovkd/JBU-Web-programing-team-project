"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/features/integration/auth";
import { createUser } from "@/features/integration/lib/users";
import { createMacroRecord } from "@/features/personal-goals/lib/macroRecords";
import {
  readMacroInput,
  validateMacroInput,
  calculateMacros,
} from "@/features/personal-goals/lib/macroCalculator";
import {
  normalizeEmail,
  validEmail,
  validPassword,
  safeReturnTo,
} from "@/features/integration/lib/authValidation";
import { authenticationConfigured } from "@/features/integration/lib/config";

export async function registerAction(formData: FormData) {
  if (!authenticationConfigured()) redirect("/register?error=config");
  const name = String(formData.get("name") ?? "").trim();
  const email = normalizeEmail(formData.get("email"));
  const password = formData.get("password");
  const bodySpec = readMacroInput(formData);
  if (
    !name ||
    name.length > 50 ||
    !validEmail(email) ||
    !validPassword(password) ||
    Object.keys(validateMacroInput(bodySpec)).length
  )
    redirect("/register?error=input");
  // 회원가입 시점에만 최초 탄단지 계산을 수행하므로 배분 가능한 조건인지 함께 검증합니다.
  if (!calculateMacros(bodySpec).isFeasible)
    redirect("/register?error=infeasible");
  let user;
  try {
    // 계정 생성과 첫 기록 저장의 실패를 구분해 생성된 계정을 다시 가입하라고 안내하지 않습니다.
    user = await createUser({ name, email, password, bodySpec });
  } catch (error) {
    const duplicate =
      error instanceof Error &&
      (error.message === "이미 가입된 이메일입니다." ||
        ("code" in error && error.code === 11000));
    redirect(`/register?error=${duplicate ? "duplicate" : "database"}`);
  }
  let initialRecordSaved = true;
  try {
    await createMacroRecord(user.id, bodySpec);
  } catch (error) {
    initialRecordSaved = false;
    console.error("초기 계산 기록 저장 실패:", error instanceof Error ? error.name : "UnknownError");
  }
  try {
    await signIn("credentials", { email, password, redirectTo: initialRecordSaved ? "/dashboard" : "/goals?notice=record-retry" });
  } catch (error) {
    if (error instanceof AuthError) redirect(initialRecordSaved ? "/login?notice=registered" : "/login?notice=registered-record-retry");
    throw error;
  }
}

export async function loginAction(formData: FormData) {
  const next = safeReturnTo(formData.get("next"));
  if (!authenticationConfigured())
    redirect(`/login?error=config&next=${encodeURIComponent(next)}`);
  const email = normalizeEmail(formData.get("email"));
  const password = formData.get("password");
  if (!validEmail(email) || !validPassword(password))
    redirect(`/login?error=credentials&next=${encodeURIComponent(next)}`);
  try {
    await signIn("credentials", { email, password, redirectTo: next });
  } catch (error) {
    if (error instanceof AuthError) {
      const errorCode =
        error.type === "CredentialsSignin" && "code" in error
          ? error.code
          : undefined;
      const loginError =
        errorCode === "ratelimited"
          ? "ratelimited"
          : error.type === "CredentialsSignin"
            ? "credentials"
            : "database";
      redirect("/login?error=" + loginError + "&next=" + encodeURIComponent(next));
    }
    throw error;
  }
}

// Auth.js signOut으로 세션을 해제하고 계산기로 이동합니다.
export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
