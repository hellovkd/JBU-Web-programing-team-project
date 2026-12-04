import { redirect } from "next/navigation";
import { FoodRegistration } from "@/features/nutrition-tracking/components/FoodRegistration";
import { RecipeBuilder } from "@/features/nutrition-tracking/components/RecipeBuilder";
import { SavedFoodManager } from "@/features/nutrition-tracking/components/SavedFoodManager";
import { FoodsIcon } from "@/features/integration/components/Icons";
import { getCurrentUser } from "@/features/integration/lib/session";
import { getFavoriteFoods } from "@/features/nutrition-tracking/lib/favoriteFoods";

type Props = { searchParams: Promise<{ error?: string; notice?: string; q?: string }> };
export const metadata = { title: "내 음식" };
export const dynamic = "force-dynamic";

const FOOD_NOTICES: Record<string, string> = {
  saved: "음식을 저장했습니다.",
  updated: "음식 정보를 수정했습니다.",
  deleted: "저장한 음식을 삭제했습니다.",
};

const FOOD_ERRORS: Record<string, string> = {
  input: "음식 이름, 기준량·단위와 영양정보를 확인해주세요.",
  missing: "해당 음식을 찾을 수 없습니다. 목록을 새로고침해 확인해주세요.",
  database: "음식을 처리하지 못했습니다. 다시 시도해주세요.",
};

// 음식의 기준량·단위와 영양정보를 함께 저장하고 본인 음식 목록을 조회·수정·삭제합니다.
export default async function FoodsPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/foods");
  const { error, notice, q } = await searchParams;
  const initialQuery = typeof q === "string" ? q.trim().replace(/\s+/g, " ").slice(0, 40) : "";
  const foods = await getFavoriteFoods(user.id);
  return (
    <main id="main" className="content-shell">
      {/* 상단 공통 메뉴와 역할이 겹치는 보조 링크를 없애고 음식 검색·등록에 집중합니다. */}
      <div className="page-heading">
        <div className="page-heading-title">
          <span className="page-heading-icon">
            <FoodsIcon size={20} />
          </span>
          <h1>내 음식</h1>
        </div>
        <p>공공 식품 DB에서 제품과 브랜드를 찾아 등록하거나 직접 입력·레시피 조합으로 식단에 빠르게 추가하세요.</p>
      </div>
      {error ? (
        <p className="notice error-notice" role="alert">
          {FOOD_ERRORS[error] ?? FOOD_ERRORS.database}
        </p>
      ) : null}
      {notice && FOOD_NOTICES[notice] ? (
        <p className="notice info-notice" role="status">
          {FOOD_NOTICES[notice]}
        </p>
      ) : null}
      <RecipeBuilder favorites={foods} />
      {/* 검색 가능 여부와 초기 검색어만 전달하고 저장한 음식 목록은 관리 컴포넌트로 그립니다. */}
      <FoodRegistration searchAvailable={Boolean(process.env.FOOD_NUTRITION_API_KEY?.trim())} initialQuery={initialQuery}>
        <SavedFoodManager foods={foods} />
      </FoodRegistration>
    </main>
  );
}
