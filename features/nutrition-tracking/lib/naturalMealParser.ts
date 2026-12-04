import type { SavedFavoriteFood } from "@/features/nutrition-tracking/lib/favoriteFoods";
import {
  foodUnits,
  type FoodInput,
  type MealInput,
  type Nutrients,
} from "@/features/nutrition-tracking/lib/mealNutrition";

export type BuiltinKoreanFood = FoodInput & {
  id: string;
  aliases: string[];
  defaultAmount: number;
  spokenUnitMap?: Record<string, number>;
};

export const BUILTIN_KOREAN_FOODS: readonly BuiltinKoreanFood[] = [
  {
    id: "builtin-chicken-breast",
    name: "닭가슴살",
    aliases: ["닭가슴살", "생닭가슴살", "훈제닭가슴살", "수비드닭가슴살"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 100,
    spokenUnitMap: { 팩: 100, 봉: 100, 덩이: 120, 개: 100 },
    nutrients: { calories: 109, carbs: 0.5, protein: 23, fat: 1.2 },
  },
  {
    id: "builtin-egg",
    name: "삶은 달걀",
    aliases: ["삶은달걀", "달걀", "계란", "삶은계란", "구운란", "반숙란"],
    baseAmount: 1,
    unit: "piece",
    defaultAmount: 1,
    spokenUnitMap: { 개: 1, 알: 1, 구: 1 },
    nutrients: { calories: 77, carbs: 0.6, protein: 6.3, fat: 5.3 },
  },
  {
    id: "builtin-brown-rice",
    name: "현미밥",
    aliases: ["현미밥", "햇반현미", "현미"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 210,
    spokenUnitMap: { 공기: 210, 그릇: 210, 개: 210, 팩: 210 },
    nutrients: { calories: 155, carbs: 34, protein: 3.1, fat: 0.9 },
  },
  {
    id: "builtin-white-rice",
    name: "흰쌀밥",
    aliases: ["흰쌀밥", "쌀밥", "공기밥", "밥", "백미밥", "햇반"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 210,
    spokenUnitMap: { 공기: 210, 그릇: 210, 개: 210, 팩: 210 },
    nutrients: { calories: 148, carbs: 32.8, protein: 2.7, fat: 0.3 },
  },
  {
    id: "builtin-multigrain-rice",
    name: "잡곡밥",
    aliases: ["잡곡밥", "오곡밥", "귀리밥"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 210,
    spokenUnitMap: { 공기: 210, 그릇: 210, 개: 210, 팩: 210 },
    nutrients: { calories: 162, carbs: 35.5, protein: 3.4, fat: 0.6 },
  },
  {
    id: "builtin-sweet-potato",
    name: "찐 고구마",
    aliases: ["고구마", "찐고구마", "군고구마", "밤고구마", "호박고구마"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 150,
    spokenUnitMap: { 개: 150, 알: 150 },
    nutrients: { calories: 128, carbs: 30, protein: 1.6, fat: 0.2 },
  },
  {
    id: "builtin-banana",
    name: "바나나",
    aliases: ["바나나"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 110,
    spokenUnitMap: { 개: 110 },
    nutrients: { calories: 89, carbs: 22.8, protein: 1.1, fat: 0.3 },
  },
  {
    id: "builtin-apple",
    name: "사과",
    aliases: ["사과"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 180,
    spokenUnitMap: { 개: 180, 알: 180, 쪽: 30 },
    nutrients: { calories: 52, carbs: 13.8, protein: 0.3, fat: 0.2 },
  },
  {
    id: "builtin-oatmeal",
    name: "오트밀",
    aliases: ["오트밀", "귀리", "롤드오트"],
    baseAmount: 50,
    unit: "g",
    defaultAmount: 50,
    spokenUnitMap: { 컵: 80, 스푼: 10, 숟가락: 10 },
    nutrients: { calories: 190, carbs: 33, protein: 6.5, fat: 3.4 },
  },
  {
    id: "builtin-greek-yogurt",
    name: "그릭요거트 (무가당)",
    aliases: ["그릭요거트", "요거트", "플레인요거트"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 100,
    spokenUnitMap: { 통: 100, 개: 100, 컵: 100 },
    nutrients: { calories: 95, carbs: 4.5, protein: 10, fat: 4 },
  },
  {
    id: "builtin-tofu",
    name: "두부",
    aliases: ["두부", "부침두부", "찌개두부", "연두부"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 150,
    spokenUnitMap: { 모: 300, 개: 300, 팩: 150 },
    nutrients: { calories: 84, carbs: 2.3, protein: 9.3, fat: 4.7 },
  },
  {
    id: "builtin-salmon",
    name: "연어 구이",
    aliases: ["연어", "연어구이", "생연어", "훈제연어"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 120,
    spokenUnitMap: { 토막: 120, 팩: 100, 인분: 150 },
    nutrients: { calories: 180, carbs: 0, protein: 20, fat: 10.5 },
  },
  {
    id: "builtin-beef",
    name: "소고기 우둔살",
    aliases: ["소고기", "우둔살", "소고기우둔살", "홍두깨살", "안심"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 150,
    spokenUnitMap: { 인분: 150 },
    nutrients: { calories: 138, carbs: 0, protein: 21.5, fat: 5.2 },
  },
  {
    id: "builtin-pork-neck",
    name: "돼지고기 목살",
    aliases: ["돼지고기", "목살", "돼지목살"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 150,
    spokenUnitMap: { 인분: 150, 줄: 100 },
    nutrients: { calories: 224, carbs: 0, protein: 18.5, fat: 16 },
  },
  {
    id: "builtin-pork-belly",
    name: "삼겹살",
    aliases: ["삼겹살", "돼지삼겹살"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 150,
    spokenUnitMap: { 인분: 150, 줄: 100 },
    nutrients: { calories: 331, carbs: 0, protein: 17, fat: 29 },
  },
  {
    id: "builtin-fried-egg",
    name: "계란후라이",
    aliases: ["계란후라이", "달걀후라이", "계란프라이", "달걀프라이"],
    baseAmount: 1,
    unit: "piece",
    defaultAmount: 1,
    spokenUnitMap: { 개: 1, 알: 1 },
    nutrients: { calories: 95, carbs: 0.6, protein: 6.3, fat: 7.3 },
  },
  {
    id: "builtin-hanwoo",
    name: "소고기 (한우)",
    aliases: ["한우", "소고기등심", "등심", "채끝살"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 150,
    spokenUnitMap: { 인분: 150 },
    nutrients: { calories: 215, carbs: 0, protein: 19, fat: 15 },
  },
  {
    id: "builtin-tonkatsu",
    name: "돈까스",
    aliases: ["돈까스", "돈가스", "등심돈까스", "치즈돈까스"],
    baseAmount: 1,
    unit: "serving",
    defaultAmount: 1,
    spokenUnitMap: { 인분: 1, 개: 1, 장: 1, 조각: 0.5 },
    nutrients: { calories: 580, carbs: 46, protein: 27, fat: 31 },
  },
  {
    id: "builtin-tteokbokki",
    name: "떡볶이",
    aliases: ["떡볶이", "라볶이"],
    baseAmount: 1,
    unit: "serving",
    defaultAmount: 1,
    spokenUnitMap: { 인분: 1, 그릇: 1, 컵: 0.5 },
    nutrients: { calories: 480, carbs: 94, protein: 11, fat: 6 },
  },
  {
    id: "builtin-pizza",
    name: "피자",
    aliases: ["피자", "페퍼로니피자", "콤비네이션피자", "치즈피자"],
    baseAmount: 1,
    unit: "piece",
    defaultAmount: 2,
    spokenUnitMap: { 조각: 1, 개: 1, 판: 8 },
    nutrients: { calories: 285, carbs: 34, protein: 12, fat: 11 },
  },
  {
    id: "builtin-hamburger",
    name: "햄버거",
    aliases: ["햄버거", "치즈버거", "불고기버거", "버거"],
    baseAmount: 1,
    unit: "piece",
    defaultAmount: 1,
    spokenUnitMap: { 개: 1, 인분: 1 },
    nutrients: { calories: 490, carbs: 44, protein: 24, fat: 24 },
  },
  {
    id: "builtin-cola",
    name: "콜라",
    aliases: ["콜라", "코카콜라", "펩시"],
    baseAmount: 250,
    unit: "ml",
    defaultAmount: 250,
    spokenUnitMap: { 캔: 250, 병: 500, 컵: 200, 잔: 200, 개: 250 },
    nutrients: { calories: 108, carbs: 27, protein: 0, fat: 0 },
  },
  {
    id: "builtin-zero-cola",
    name: "제로콜라",
    aliases: ["제로콜라", "제로", "코카콜라제로", "펩시제로"],
    baseAmount: 250,
    unit: "ml",
    defaultAmount: 250,
    spokenUnitMap: { 캔: 250, 병: 500, 컵: 200, 잔: 200, 개: 250 },
    nutrients: { calories: 0, carbs: 0, protein: 0, fat: 0 },
  },
  {
    id: "builtin-cereal",
    name: "시리얼 (콘플레이크)",
    aliases: ["시리얼", "콘플레이크", "그래놀라"],
    baseAmount: 40,
    unit: "g",
    defaultAmount: 40,
    spokenUnitMap: { 그릇: 40, 컵: 40, 인분: 40, 봉: 40 },
    nutrients: { calories: 155, carbs: 34, protein: 3, fat: 0.5 },
  },
  {
    id: "builtin-whole-wheat-bread",
    name: "통밀식빵",
    aliases: ["통밀식빵", "식빵", "통밀빵"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 76,
    spokenUnitMap: { 장: 38, 조각: 38, 개: 38 },
    nutrients: { calories: 247, carbs: 43, protein: 9.5, fat: 3.5 },
  },
  {
    id: "builtin-almond",
    name: "구운 아몬드",
    aliases: ["아몬드", "구운아몬드", "볶은아몬드", "견과류"],
    baseAmount: 30,
    unit: "g",
    defaultAmount: 25,
    spokenUnitMap: { 줌: 25, 봉: 25, 알: 1.2, 개: 1.2 },
    nutrients: { calories: 174, carbs: 6.5, protein: 6.4, fat: 15 },
  },
  {
    id: "builtin-milk",
    name: "우유",
    aliases: ["우유", "흰우유", "저지방우유", "멸균우유"],
    baseAmount: 200,
    unit: "ml",
    defaultAmount: 200,
    spokenUnitMap: { 컵: 200, 잔: 200, 팩: 200, 개: 200 },
    nutrients: { calories: 130, carbs: 10, protein: 6.4, fat: 7 },
  },
  {
    id: "builtin-soy-milk",
    name: "두유 (무가당)",
    aliases: ["두유", "무가당두유", "검은콩두유"],
    baseAmount: 190,
    unit: "ml",
    defaultAmount: 190,
    spokenUnitMap: { 팩: 190, 개: 190, 컵: 190, 잔: 190 },
    nutrients: { calories: 95, carbs: 4, protein: 8.5, fat: 4.8 },
  },
  {
    id: "builtin-protein-shake",
    name: "단백질 음료",
    aliases: ["단백질음료", "프로틴", "프로틴쉐이크", "단백질쉐이크", "셀렉스", "더단백"],
    baseAmount: 250,
    unit: "ml",
    defaultAmount: 250,
    spokenUnitMap: { 팩: 250, 병: 250, 개: 250, 잔: 250, 스쿱: 250 },
    nutrients: { calories: 130, carbs: 5, protein: 20, fat: 2.5 },
  },
  {
    id: "builtin-americano",
    name: "아메리카노",
    aliases: ["아메리카노", "아아", "블랙커피", "커피"],
    baseAmount: 355,
    unit: "ml",
    defaultAmount: 355,
    spokenUnitMap: { 잔: 355, 컵: 355, 개: 355 },
    nutrients: { calories: 10, carbs: 1.5, protein: 0.5, fat: 0 },
  },
  {
    id: "builtin-cafe-latte",
    name: "카페라떼",
    aliases: ["카페라떼", "라떼", "아이스라떼"],
    baseAmount: 355,
    unit: "ml",
    defaultAmount: 355,
    spokenUnitMap: { 잔: 355, 컵: 355, 개: 355 },
    nutrients: { calories: 180, carbs: 14, protein: 9, fat: 9.5 },
  },
  {
    id: "builtin-chicken-salad",
    name: "닭가슴살 샐러드",
    aliases: ["닭가슴살샐러드", "샐러드", "치킨샐러드"],
    baseAmount: 1,
    unit: "serving",
    defaultAmount: 1,
    spokenUnitMap: { 개: 1, 팩: 1, 그릇: 1, 인분: 1 },
    nutrients: { calories: 280, carbs: 16, protein: 28, fat: 11 },
  },
  {
    id: "builtin-gimbap",
    name: "김밥",
    aliases: ["김밥", "야채김밥", "참치김밥"],
    baseAmount: 1,
    unit: "serving",
    defaultAmount: 1,
    spokenUnitMap: { 줄: 1, 개: 1, 인분: 1 },
    nutrients: { calories: 420, carbs: 68, protein: 13, fat: 10 },
  },
  {
    id: "builtin-bibimbap",
    name: "비빔밥",
    aliases: ["비빔밥", "야채비빔밥"],
    baseAmount: 1,
    unit: "serving",
    defaultAmount: 1,
    spokenUnitMap: { 그릇: 1, 인분: 1, 개: 1 },
    nutrients: { calories: 560, carbs: 86, protein: 19, fat: 14 },
  },
  {
    id: "builtin-kimchi-stew",
    name: "김치찌개",
    aliases: ["김치찌개", "돼지김치찌개"],
    baseAmount: 1,
    unit: "serving",
    defaultAmount: 1,
    spokenUnitMap: { 그릇: 1, 인분: 1 },
    nutrients: { calories: 340, carbs: 16, protein: 21, fat: 21 },
  },
  {
    id: "builtin-doenjang-stew",
    name: "된장찌개",
    aliases: ["된장찌개"],
    baseAmount: 1,
    unit: "serving",
    defaultAmount: 1,
    spokenUnitMap: { 그릇: 1, 인분: 1 },
    nutrients: { calories: 240, carbs: 18, protein: 16, fat: 11 },
  },
  {
    id: "builtin-ramen",
    name: "라면",
    aliases: ["라면", "신라면", "진라면", "컵라면"],
    baseAmount: 1,
    unit: "serving",
    defaultAmount: 1,
    spokenUnitMap: { 봉: 1, 개: 1, 그릇: 1, 컵: 1, 인분: 1 },
    nutrients: { calories: 500, carbs: 79, protein: 10, fat: 16 },
  },
  {
    id: "builtin-sandwich",
    name: "샌드위치",
    aliases: ["샌드위치", "닭가슴살샌드위치", "에그샌드위치"],
    baseAmount: 1,
    unit: "piece",
    defaultAmount: 1,
    spokenUnitMap: { 개: 1, 쪽: 0.5, 조각: 0.5 },
    nutrients: { calories: 350, carbs: 38, protein: 18, fat: 13 },
  },
  {
    id: "builtin-avocado",
    name: "아보카도",
    aliases: ["아보카도"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 100,
    spokenUnitMap: { 개: 130, 알: 130 },
    nutrients: { calories: 160, carbs: 8.5, protein: 2, fat: 14.7 },
  },
  {
    id: "builtin-cherry-tomato",
    name: "방울토마토",
    aliases: ["방울토마토", "토마토"],
    baseAmount: 100,
    unit: "g",
    defaultAmount: 150,
    spokenUnitMap: { 컵: 150, 알: 15, 개: 15, 팩: 200 },
    nutrients: { calories: 18, carbs: 3.9, protein: 0.9, fat: 0.2 },
  },
  {
    id: "builtin-olive-oil",
    name: "올리브유",
    aliases: ["올리브유", "올리브오일"],
    baseAmount: 15,
    unit: "ml",
    defaultAmount: 15,
    spokenUnitMap: { 스푼: 15, 숟가락: 15, 큰술: 15, 티스푼: 5 },
    nutrients: { calories: 120, carbs: 0, protein: 0, fat: 13.5 },
  },
  {
    id: "builtin-peanut-butter",
    name: "땅콩버터",
    aliases: ["땅콩버터", "피넛버터"],
    baseAmount: 15,
    unit: "g",
    defaultAmount: 15,
    spokenUnitMap: { 스푼: 15, 숟가락: 15, 큰술: 15 },
    nutrients: { calories: 94, carbs: 3, protein: 4, fat: 8 },
  },
];

export type ParsedMealCandidate = FoodInput & {
  id: string;
  amount: number;
  source: "favorite" | "builtin" | "public";
  rawClause: string;
};

export type NaturalMealParseResult = {
  mealType: MealInput["mealType"];
  matched: ParsedMealCandidate[];
  unmatchedClauses: Array<{ clause: string; query: string; quantity?: number; rawUnit?: string }>;
};

const normalize = (text: string) =>
  text.normalize("NFKC").replace(/\s+/g, "").toLowerCase();

const KOREAN_NUMBERS: Record<string, number> = {
  반: 0.5,
  한: 1,
  하나: 1,
  두: 2,
  둘: 2,
  세: 3,
  셋: 3,
  석: 3,
  네: 4,
  넷: 4,
  넉: 4,
  다섯: 5,
  여섯: 6,
  일곱: 7,
  여덟: 8,
  아홉: 9,
  열: 10,
};

function detectMealType(
  text: string,
  fallback: MealInput["mealType"],
): { mealType: MealInput["mealType"]; cleaned: string } {
  let mealType = fallback;
  const rules: Array<[RegExp, MealInput["mealType"]]> = [
    [/^(?:오늘\s*|아침에\s*|아침으로\s*|아침식사로\s*|조식\s*|아침\s+)/, "breakfast"],
    [/^(?:점심에\s*|점심으로\s*|점심식사로\s*|중식\s*|런치\s*|점심\s+)/, "lunch"],
    [/^(?:저녁에\s*|저녁으로\s*|저녁식사로\s*|석식\s*|디너\s*|저녁\s+)/, "dinner"],
    [/^(?:간식에\s*|간식으로\s*|야식에\s*|야식으로\s*|운동후에\s*|운동전에\s*|간식\s+)/, "snack"],
  ];

  let cleaned = text.trim();
  for (const [pattern, type] of rules) {
    if (pattern.test(cleaned)) {
      mealType = type;
      cleaned = cleaned.replace(pattern, "").trim();
      break;
    }
  }
  return { mealType, cleaned };
}

function cleanClause(raw: string): string {
  return raw
    .replace(
      /(?:을|를|도|만)?\s*(?:먹었어(?:요)?|먹었습니다|먹었어요|먹음|마셨어(?:요)?|마셨습니다|마심|섭취했어(?:요)?|섭취함|챙겨먹었어(?:요)?|챙겨먹음|기록해줘|추가해줘|먹고)\s*[.!?~]*$/g,
      "",
    )
    .replace(/^(?:그리고|또|에다가|에다)\s+/, "")
    .trim();
}

const UNIT_PATTERN =
  "g|그램|ml|mL|밀리리터|미리|개|알|구|인분|공기|그릇|컵|잔|팩|봉|병|캔|모|장|조각|줌|스푼|숟가락|큰술|티스푼|통|토막|줄|쪽|덩이|스쿱";

const NUMERIC_QTY_REGEX = new RegExp(
  `(\\d+(?:\\.\\d+)?|\\d+\\/\\d+)\\s*(${UNIT_PATTERN})?\\s*$`,
  "i",
);

const KOR_HALF_QTY_REGEX = new RegExp(
  `(?:(한|두|세|네|다섯)\\s*(${UNIT_PATTERN})\\s*반)\\s*$`,
  "i",
);

const KOR_QTY_REGEX = new RegExp(
  `(?:(?<=\\s)(반|하나|한|둘|두|셋|세|석|넷|네|넉|다섯|여섯|일곱|여덟|아홉|열)\\s*(${UNIT_PATTERN})|(반|한|두|세|네|다섯)\\s*(개|공기|그릇|컵|잔|모|장|조각|줌|인분|팩|봉|병|캔|알))\\s*$`,
  "i",
);

const WA_GWA_SPLIT_REGEX = new RegExp(
  `(?:(?<!사|무화|약|유|한|다)과|와)(?=\\s+(?!(?:\\d+|반|한|하나|두|둘|세|셋|네|넷|다섯)\\s*(?:${UNIT_PATTERN}|$)))`,
);

const SPACE_AFTER_UNIT_SPLIT_REGEX = new RegExp(
  `(?<=(?:\\d+(?:\\.\\d+)?|반|한|두|세|네|다섯)\\s*(?:${UNIT_PATTERN}))\\s+(?!반(?:\\s|$))`,
  "gi",
);

function stripTrailingParticle(text: string): string {
  const stripped = text.trim().replace(/(?:을|를|으로|만)$/, "").trim();
  return stripped.length >= 1 ? stripped : text.trim();
}

function extractQuantity(clause: string): {
  foodQuery: string;
  quantity?: number;
  rawUnit?: string;
} {
  // 예: "닭가슴살 150g", "현미밥 1.5공기", "계란 1/2개"
  const numMatch = clause.match(NUMERIC_QTY_REGEX);
  if (numMatch && numMatch.index !== undefined) {
    const rawNum = numMatch[1];
    let qty = NaN;
    if (rawNum.includes("/")) {
      const [a, b] = rawNum.split("/").map(Number);
      if (Number.isFinite(a) && Number.isFinite(b) && b > 0) qty = a / b;
    } else {
      qty = Number(rawNum);
    }
    if (Number.isFinite(qty) && qty > 0) {
      const foodPart = stripTrailingParticle(clause.slice(0, numMatch.index));
      if (foodPart.length >= 1) {
        return {
          foodQuery: foodPart,
          quantity: qty,
          rawUnit: numMatch[2]?.toLowerCase(),
        };
      }
    }
  }

  // 예: "현미밥 한 공기 반", "우유 한 컵", "두부 반 모"
  const halfMatch = clause.match(KOR_HALF_QTY_REGEX);
  if (halfMatch && halfMatch.index !== undefined) {
    const baseQty = KOREAN_NUMBERS[halfMatch[1]] ?? 1;
    const foodPart = stripTrailingParticle(clause.slice(0, halfMatch.index));
    if (foodPart.length >= 1) {
      return {
        foodQuery: foodPart,
        quantity: baseQty + 0.5,
        rawUnit: halfMatch[2].toLowerCase(),
      };
    }
  }

  const korMatch = clause.match(KOR_QTY_REGEX);
  if (korMatch && korMatch.index !== undefined) {
    const numWord = korMatch[1] ?? korMatch[3];
    const unitWord = korMatch[2] ?? korMatch[4];
    const qty = KOREAN_NUMBERS[numWord] ?? 1;
    const foodPart = stripTrailingParticle(clause.slice(0, korMatch.index));
    if (foodPart.length >= 1) {
      return {
        foodQuery: foodPart,
        quantity: qty,
        rawUnit: unitWord.toLowerCase(),
      };
    }
  }

  return { foodQuery: stripTrailingParticle(clause) };
}

function resolveAmountForUnit(
  targetUnit: keyof typeof foodUnits,
  baseAmount: number,
  defaultAmount: number,
  quantity?: number,
  rawUnit?: string,
  spokenUnitMap?: Record<string, number>,
): number {
  if (quantity === undefined || !Number.isFinite(quantity) || quantity <= 0) {
    return defaultAmount;
  }

  const unit = rawUnit ?? "";
  if (unit && spokenUnitMap && Object.hasOwn(spokenUnitMap, unit)) {
    return Math.round(quantity * spokenUnitMap[unit] * 10) / 10;
  }

  if ((unit === "g" || unit === "그램") && targetUnit === "g") return quantity;
  if ((unit === "ml" || unit === "미리" || unit === "밀리리터") && targetUnit === "ml") return quantity;
  if ((unit === "개" || unit === "알" || unit === "구") && targetUnit === "piece") return quantity;
  if (unit === "인분" && targetUnit === "serving") return quantity;

  if (unit === "공기" || unit === "그릇") {
    return targetUnit === "g" ? Math.round(quantity * 210) : quantity;
  }
  if (unit === "컵" || unit === "잔") {
    return targetUnit === "ml" ? Math.round(quantity * 200) : quantity;
  }

  if (!unit) {
    // 단위를 생략했을 때: 20 이상이면 g/mL 수치로, 작으면 인분/개수 배수로 해석
    if ((targetUnit === "g" || targetUnit === "ml") && quantity >= 20) {
      return quantity;
    }
    return Math.round(quantity * baseAmount * 10) / 10;
  }

  return Math.max(0.1, Math.min(5000, quantity));
}

function matchFavoriteFood(
  query: string,
  favorites: SavedFavoriteFood[],
): SavedFavoriteFood | undefined {
  const normQuery = normalize(query);
  if (!normQuery) return undefined;
  const exact = favorites.find((food) => normalize(food.name) === normQuery);
  if (exact) return exact;

  // 부분 포함 시 이름이 가장 가까운 항목 선택
  const partials = favorites.filter((food) => {
    const normName = normalize(food.name);
    return normName.includes(normQuery) || (normQuery.length >= 2 && normName.length >= 2 && normQuery.includes(normName));
  });
  return partials.sort((a, b) => a.name.length - b.name.length)[0];
}

function matchBuiltinFood(query: string): BuiltinKoreanFood | undefined {
  const normQuery = normalize(query);
  if (!normQuery) return undefined;

  for (const item of BUILTIN_KOREAN_FOODS) {
    if (normalize(item.name) === normQuery || item.aliases.some((alias) => normalize(alias) === normQuery)) {
      return item;
    }
  }

  const candidates = BUILTIN_KOREAN_FOODS.filter((item) =>
    item.aliases.some((alias) => {
      const normAlias = normalize(alias);
      return normAlias.includes(normQuery) || (normAlias.length >= 2 && normQuery.includes(normAlias));
    }),
  );
  return candidates.sort((a, b) => b.name.length - a.name.length)[0];
}

export function scaleNutrients(
  nutrients: Nutrients,
  baseAmount: number,
  amount: number,
): Nutrients {
  const ratio = baseAmount > 0 ? amount / baseAmount : 0;
  const round = (v: number) => Math.round(v * 10) / 10;
  return {
    calories: round(nutrients.calories * ratio),
    carbs: round(nutrients.carbs * ratio),
    protein: round(nutrients.protein * ratio),
    fat: round(nutrients.fat * ratio),
  };
}

export function parseNaturalMealText(
  rawText: string,
  favorites: SavedFavoriteFood[],
  defaultMealType: MealInput["mealType"],
): NaturalMealParseResult {
  const { mealType, cleaned } = detectMealType(rawText, defaultMealType);
  const withoutTrailing = cleanClause(cleaned);

  const rawClauses = withoutTrailing
    .split(/(?:,|\n|\/|\+|그리고|(?:이랑|랑|하고|에다가|에다)(?=\s|$))/)
    .flatMap((part) => part.split(WA_GWA_SPLIT_REGEX))
    .flatMap((part) => part.split(SPACE_AFTER_UNIT_SPLIT_REGEX))
    .map((part) => cleanClause(part))
    .filter((part) => part.length > 0);

  const matched: ParsedMealCandidate[] = [];
  const unmatchedClauses: NaturalMealParseResult["unmatchedClauses"] = [];

  rawClauses.forEach((clause, idx) => {
    const { foodQuery, quantity, rawUnit } = extractQuantity(clause);
    if (!foodQuery) return;

    const fav = matchFavoriteFood(foodQuery, favorites);
    if (fav) {
      const amount = resolveAmountForUnit(
        fav.unit,
        fav.baseAmount,
        fav.baseAmount,
        quantity,
        rawUnit,
      );
      matched.push({
        id: `parsed-fav-${fav.id}-${idx}`,
        name: fav.name,
        baseAmount: fav.baseAmount,
        unit: fav.unit,
        nutrients: { ...fav.nutrients },
        amount: Math.min(5000, Math.max(0.1, amount)),
        source: "favorite",
        rawClause: clause,
      });
      return;
    }

    const builtin = matchBuiltinFood(foodQuery);
    if (builtin) {
      const amount = resolveAmountForUnit(
        builtin.unit,
        builtin.baseAmount,
        builtin.defaultAmount,
        quantity,
        rawUnit,
        builtin.spokenUnitMap,
      );
      matched.push({
        id: `parsed-builtin-${builtin.id}-${idx}`,
        name: builtin.name,
        baseAmount: builtin.baseAmount,
        unit: builtin.unit,
        nutrients: { ...builtin.nutrients },
        amount: Math.min(5000, Math.max(0.1, amount)),
        source: "builtin",
        rawClause: clause,
      });
      return;
    }

    unmatchedClauses.push({
      clause,
      query: foodQuery.slice(0, 40),
      quantity,
      rawUnit,
    });
  });

  return {
    mealType,
    matched,
    unmatchedClauses,
  };
}
