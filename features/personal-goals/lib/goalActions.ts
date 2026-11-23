"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/integration/lib/session";
import { createMacroRecord } from "@/features/personal-goals/lib/macroRecords";
import { readMacroInput, validateMacroInput, calculateMacros } from "@/features/personal-goals/lib/macroCalculator";

// 로그인한 사용자가 신체 정보와 목표를 수정하면 서버에서 다시 계산해 새 기록으로 저장합니다.
export async function saveMacroRecordAction(formData: FormData) {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    redirect("/goals?error=save");
  }
  if (!user) redirect("/login?notice=auth&next=/goals");
  const input = readMacroInput(formData);
  if (Object.keys(validateMacroInput(input)).length) redirect("/goals?error=input");
  if (!calculateMacros(input).isFeasible) redirect("/goals?error=infeasible");
  try {
    await createMacroRecord(user.id, input);
  } catch (error) {
    console.error(
      "기록 저장 실패:",
      error instanceof Error ? error.name : "UnknownError",
    );
    redirect("/goals?error=save");
  }
  // 수정된 입력과 재계산 결과가 홈, 대시보드, 목표 설정, 식단·통계 목표치에 즉시 반영되도록 재검증합니다.
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/goals");
  revalidatePath("/meals");
  revalidatePath("/meals/stats");
  redirect("/goals?notice=updated");
}

