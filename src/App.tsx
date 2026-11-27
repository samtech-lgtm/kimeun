/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {MotionConfig, motion} from 'motion/react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {AllergySelectorWidget} from './components/AllergySelectorWidget.tsx';
import {MascotNutritionPanel} from './components/MascotNutritionPanel.tsx';
import {MealWidgetCard} from './components/MealWidgetCard.tsx';
import {SchoolSearchModal} from './components/SchoolSearchModal.tsx';
import {WeeklyMealStrip} from './components/WeeklyMealStrip.tsx';
import type {MealEntry, MealsApiResponse, SchoolInfo} from './types/meal.ts';
import {
  addDaysYmd,
  getKstTodayYmd,
  getMondayToFridayYmds,
  getNextWeekdayYmd,
  isWeekendYmd,
} from './utils/date.ts';

const DEFAULT_SCHOOL: SchoolInfo = {
  officeCode: 'S10',
  officeName: '경상남도교육청',
  schoolCode: '9010071',
  schoolName: '창원중앙고등학교',
  schoolKind: '고등학교',
  regionName: '경상남도',
  address: '경상남도 창원시 성산구 용지로 275',
};

const STORAGE_SCHOOL_KEY = 'mint_meal_school_v1';
const STORAGE_ALLERGY_KEY = 'mint_meal_allergies_v1';

function loadStoredSchool(): SchoolInfo {
  try {
    const raw = localStorage.getItem(STORAGE_SCHOOL_KEY);
    if (!raw) return DEFAULT_SCHOOL;
    const parsed = JSON.parse(raw) as Partial<SchoolInfo>;
    if (parsed.officeCode && parsed.schoolCode && parsed.schoolName) {
      return {
        officeCode: parsed.officeCode,
        officeName: parsed.officeName ?? '',
        schoolCode: parsed.schoolCode,
        schoolName: parsed.schoolName,
        schoolKind: parsed.schoolKind ?? '',
        regionName: parsed.regionName ?? '',
        address: parsed.address ?? '',
      };
    }
  } catch {
    // Ignore storage read failures
  }
  return DEFAULT_SCHOOL;
}

function loadStoredAllergies(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_ALLERGY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= 19);
    }
  } catch {
    // Ignore storage read failures
  }
  return [];
}

export default function App() {
  const todayYmd = useMemo(() => getKstTodayYmd(), []);
  const tomorrowYmd = useMemo(() => addDaysYmd(todayYmd, 1), [todayYmd]);
  const nextWeekdayYmd = useMemo(() => getNextWeekdayYmd(tomorrowYmd), [tomorrowYmd]);

  const [school, setSchool] = useState<SchoolInfo>(loadStoredSchool);
  const [selectedDateYmd, setSelectedDateYmd] = useState<string>(() =>
    isWeekendYmd(tomorrowYmd) ? nextWeekdayYmd : tomorrowYmd,
  );
  const [activeMealCode, setActiveMealCode] = useState<string>('2');
  const [selectedAllergies, setSelectedAllergies] = useState<number[]>(loadStoredAllergies);

  const [dailyMeals, setDailyMeals] = useState<MealEntry[]>([]);
  const [weeklyMeals, setWeeklyMeals] = useState<MealEntry[]>([]);
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);
  const [isDailyLoading, setIsDailyLoading] = useState<boolean>(true);
  const [isWeeklyLoading, setIsWeeklyLoading] = useState<boolean>(true);
  const [dailyError, setDailyError] = useState<string | null>(null);
  const [isSchoolModalOpen, setIsSchoolModalOpen] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const weekYmds = useMemo(() => getMondayToFridayYmds(selectedDateYmd), [selectedDateYmd]);
  const weekFrom = weekYmds[0];
  const weekTo = weekYmds[weekYmds.length - 1];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCHOOL_KEY, JSON.stringify(school));
    } catch {
      // Ignore storage write failures
    }
  }, [school]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ALLERGY_KEY, JSON.stringify(selectedAllergies));
    } catch {
      // Ignore storage write failures
    }
  }, [selectedAllergies]);

  // Fetch meals for selected date
  useEffect(() => {
    let cancelled = false;
    setIsDailyLoading(true);
    setDailyError(null);

    const params = new URLSearchParams({
      officeCode: school.officeCode,
      schoolCode: school.schoolCode,
      from: selectedDateYmd,
      to: selectedDateYmd,
    });

    fetch(`/api/meals?${params.toString()}`)
      .then(async (res) => {
        const data = (await res.json()) as MealsApiResponse;
        if (!res.ok) {
          throw new Error(data.message || '급식 식단을 불러오지 못했습니다.');
        }
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        setHasApiKey(data.hasApiKey);
        setDailyMeals(data.meals);
        if (data.meals.length > 0) {
          const hasLunch = data.meals.some((m) => m.mealCode === '2');
          setActiveMealCode((prev) =>
            data.meals.some((m) => m.mealCode === prev)
              ? prev
              : hasLunch
                ? '2'
                : data.meals[0].mealCode,
          );
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setDailyError(
          err instanceof Error ? err.message : '급식 정보를 불러오는 중 오류가 발생했습니다.',
        );
        setDailyMeals([]);
      })
      .finally(() => {
        if (!cancelled) setIsDailyLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [school.officeCode, school.schoolCode, selectedDateYmd, reloadNonce]);

  // Fetch weekly meals strip
  useEffect(() => {
    let cancelled = false;
    setIsWeeklyLoading(true);

    const params = new URLSearchParams({
      officeCode: school.officeCode,
      schoolCode: school.schoolCode,
      from: weekFrom,
      to: weekTo,
    });

    fetch(`/api/meals?${params.toString()}`)
      .then(async (res) => {
        const data = (await res.json()) as MealsApiResponse;
        if (!res.ok) return {meals: [], hasApiKey: data.hasApiKey};
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        setHasApiKey(data.hasApiKey);
        setWeeklyMeals(data.meals);
      })
      .catch(() => {
        if (!cancelled) setWeeklyMeals([]);
      })
      .finally(() => {
        if (!cancelled) setIsWeeklyLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [school.officeCode, school.schoolCode, weekFrom, weekTo, reloadNonce]);

  const activeMeal = useMemo(
    () => dailyMeals.find((m) => m.mealCode === activeMealCode) ?? dailyMeals[0] ?? null,
    [dailyMeals, activeMealCode],
  );

  const handleToggleAllergy = useCallback((code: number) => {
    setSelectedAllergies((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code],
    );
  }, []);

  const handleResetAllergies = useCallback(() => {
    setSelectedAllergies([]);
  }, []);

  const handleJumpNextMealDay = useCallback(() => {
    const nextDay = getNextWeekdayYmd(addDaysYmd(selectedDateYmd, 1));
    setSelectedDateYmd(nextDay);
  }, [selectedDateYmd]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen text-[#112A22]">
        {/* Top Bar: School Name at the very top */}
        <header className="sticky top-0 z-30 border-b border-[#C8E7DB] bg-[#E8F8F1]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
            <a
              href="#tomorrow-meal"
              className="truncate whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-[#112A22] sm:text-xl"
            >
              {school.schoolName}
            </a>

            <nav
              aria-label="주요 메뉴"
              className="hidden items-center gap-6 text-sm font-medium text-[#3C5F53] md:flex"
            >
              <a
                href="#tomorrow-meal"
                className="whitespace-nowrap shrink-0 transition-colors hover:text-[#112A22] hover:underline hover:underline-offset-4"
              >
                내일 급식
              </a>
              <a
                href="#nutrition-panel"
                className="whitespace-nowrap shrink-0 transition-colors hover:text-[#112A22] hover:underline hover:underline-offset-4"
              >
                영양 정보
              </a>
              <a
                href="#weekly-meals"
                className="whitespace-nowrap shrink-0 transition-colors hover:text-[#112A22] hover:underline hover:underline-offset-4"
              >
                주간 식단
              </a>
              <a
                href="#allergy-settings"
                className="whitespace-nowrap shrink-0 transition-colors hover:text-[#112A22] hover:underline hover:underline-offset-4"
              >
                알레르기 체크
              </a>
            </nav>

            <div className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => setIsSchoolModalOpen(true)}
                className="min-h-[40px] whitespace-nowrap shrink-0 rounded-xl bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 sm:text-sm"
              >
                학교 변경
              </button>
            </div>
          </div>
        </header>

        {/* Main Widget Workspace */}
        <main className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
          {/* School Location Metadata Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#476B5F] sm:text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#112A22]">{school.schoolName}</span>
              {school.officeName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{school.officeName}</span>
                </>
              )}
              {school.address && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{school.address}</span>
                </>
              )}
            </div>
            {!hasApiKey && (
              <span className="text-xs text-[#476B5F]">
                서버 환경 변수(NEIS_API_KEY) 등록 시 전체 일일 식단 한도가 활성화됩니다.
              </span>
            )}
          </div>

          {/* Primary Tomorrow's Meal Widget + Cute Mascot & Nutrition Panel */}
          <motion.div
            initial={{opacity: 0, y: 8}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-8">
              <MealWidgetCard
                selectedDateYmd={selectedDateYmd}
                todayYmd={todayYmd}
                tomorrowYmd={tomorrowYmd}
                nextWeekdayYmd={nextWeekdayYmd}
                mealsForDate={dailyMeals}
                activeMealCode={activeMealCode}
                selectedAllergies={selectedAllergies}
                isLoading={isDailyLoading}
                errorMessage={dailyError}
                onSelectDate={setSelectedDateYmd}
                onSelectMealCode={setActiveMealCode}
                onJumpNextMealDay={handleJumpNextMealDay}
                onRetry={() => setReloadNonce((n) => n + 1)}
              />
            </div>

            <div className="lg:col-span-4">
              <MascotNutritionPanel
                activeMeal={activeMeal}
                schoolName={school.schoolName}
              />
            </div>
          </motion.div>

          {/* Weekly Meal Preview Cards */}
          <WeeklyMealStrip
            weekYmds={weekYmds}
            weeklyMeals={weeklyMeals}
            selectedDateYmd={selectedDateYmd}
            tomorrowYmd={tomorrowYmd}
            isLoading={isWeeklyLoading}
            hasApiKey={hasApiKey}
            onSelectDate={setSelectedDateYmd}
          />

          {/* Allergy Filter Widget */}
          <AllergySelectorWidget
            selectedAllergies={selectedAllergies}
            onToggleAllergy={handleToggleAllergy}
            onResetAllergies={handleResetAllergies}
          />
        </main>

        <footer className="mx-auto max-w-6xl border-t border-[#CBE7DC] px-4 py-6 text-xs text-[#4F7267] sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{school.schoolName} 급식 위젯</span>
            <span>데이터 제공: 나이스(NEIS) 교육정보 개방 포털</span>
          </div>
        </footer>

        <SchoolSearchModal
          isOpen={isSchoolModalOpen}
          currentSchool={school}
          onClose={() => setIsSchoolModalOpen(false)}
          onSelectSchool={(nextSchool) => {
            setSchool(nextSchool);
          }}
        />
      </div>
    </MotionConfig>
  );
}
