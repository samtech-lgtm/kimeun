export interface SchoolInfo {
  officeCode: string;
  officeName: string;
  schoolCode: string;
  schoolName: string;
  schoolKind: string;
  regionName: string;
  address: string;
}

export interface DishItem {
  name: string;
  allergies: number[];
}

export interface NutrientItem {
  label: string;
  value: string;
  unit: string;
}

export interface OriginItem {
  ingredient: string;
  origin: string;
}

export interface MealEntry {
  officeCode: string;
  officeName: string;
  schoolCode: string;
  schoolName: string;
  mealCode: string;
  mealName: string;
  dateYmd: string;
  headcount: number | null;
  calories: string;
  dishes: DishItem[];
  nutrients: NutrientItem[];
  origins: OriginItem[];
}

export interface MealsApiResponse {
  meals: MealEntry[];
  hasApiKey: boolean;
  message?: string;
}

export interface SchoolsApiResponse {
  schools: SchoolInfo[];
  hasApiKey: boolean;
  message?: string;
}

export const ALLERGY_MAP: Record<number, string> = {
  1: '난류',
  2: '우유',
  3: '메밀',
  4: '땅콩',
  5: '대두',
  6: '밀',
  7: '고등어',
  8: '게',
  9: '새우',
  10: '돼지고기',
  11: '복숭아',
  12: '토마토',
  13: '아황산류',
  14: '호두',
  15: '닭고기',
  16: '쇠고기',
  17: '오징어',
  18: '조개류',
  19: '잣',
};

export const ALLERGY_LIST: Array<{ code: number; name: string }> = Object.entries(ALLERGY_MAP).map(
  ([code, name]) => ({
    code: Number(code),
    name,
  }),
);
