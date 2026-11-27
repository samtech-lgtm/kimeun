import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  UtensilsCrossed,
} from 'lucide-react';
import {useState} from 'react';
import {ALLERGY_MAP} from '../types/meal.ts';
import type {MealEntry} from '../types/meal.ts';
import {
  formatInputDate,
  formatYmdKorean,
  isWeekendYmd,
  parseInputDate,
} from '../utils/date.ts';

interface MealWidgetCardProps {
  selectedDateYmd: string;
  todayYmd: string;
  tomorrowYmd: string;
  nextWeekdayYmd: string;
  mealsForDate: MealEntry[];
  activeMealCode: string;
  selectedAllergies: number[];
  isLoading: boolean;
  errorMessage: string | null;
  onSelectDate: (ymd: string) => void;
  onSelectMealCode: (mealCode: string) => void;
  onJumpNextMealDay: () => void;
  onRetry: () => void;
}

const EMPTY_IMAGE_SRC = '/src/assets/images/cute_lunch_empty_state_1795759493933.jpg';

export function MealWidgetCard({
  selectedDateYmd,
  todayYmd,
  tomorrowYmd,
  nextWeekdayYmd,
  mealsForDate,
  activeMealCode,
  selectedAllergies,
  isLoading,
  errorMessage,
  onSelectDate,
  onSelectMealCode,
  onJumpNextMealDay,
  onRetry,
}: MealWidgetCardProps) {
  const [emptyImgFailed, setEmptyImgFailed] = useState(false);

  const activeMeal =
    mealsForDate.find((m) => m.mealCode === activeMealCode) ?? mealsForDate[0] ?? null;

  const isTomorrow = selectedDateYmd === tomorrowYmd;
  const isToday = selectedDateYmd === todayYmd;
  const dayStatusLabel = isTomorrow
    ? '내일의 급식'
    : isToday
      ? '오늘의 급식'
      : selectedDateYmd === nextWeekdayYmd && isWeekendYmd(tomorrowYmd)
        ? '다음 급식일'
        : '선택한 날짜 급식';

  const matchingDishCount = activeMeal
    ? activeMeal.dishes.filter((dish) =>
        dish.allergies.some((code) => selectedAllergies.includes(code)),
      ).length
    : 0;

  return (
    <section
      id="tomorrow-meal"
      aria-label="급식 메뉴 카드 위젯"
      className="flex h-full flex-col justify-between rounded-3xl border border-[#CBE7DC] bg-white p-6 shadow-[0_14px_34px_-14px_rgba(15,82,63,0.12)] sm:p-8"
    >
      <div>
        {/* Quiet metadata kicker & Date switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8F5EF] pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#476B5F]">
              <span>{dayStatusLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatYmdKorean(selectedDateYmd)}</span>
              {activeMeal?.calories && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0F766E] tabular-nums">
                    {activeMeal.calories}
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#112A22] sm:text-3xl [text-wrap:balance]">
              {isTomorrow
                ? '내일 학교 급식 식단'
                : isToday
                  ? '오늘 학교 급식 식단'
                  : '예정된 급식 식단'}
            </h1>
          </div>

          {/* Date stepper + quick date tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl bg-[#EEF9F4] p-1">
              <button
                type="button"
                onClick={() => onSelectDate(todayYmd)}
                className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                  isToday
                    ? 'bg-white text-[#112A22] shadow-xs'
                    : 'text-[#4B6B61] hover:text-[#112A22]'
                }`}
              >
                오늘
              </button>
              <button
                type="button"
                onClick={() => onSelectDate(tomorrowYmd)}
                className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                  isTomorrow
                    ? 'bg-[#0D9488] text-white shadow-xs'
                    : 'text-[#4B6B61] hover:text-[#112A22]'
                }`}
              >
                내일
              </button>
              {isWeekendYmd(tomorrowYmd) && (
                <button
                  type="button"
                  onClick={() => onSelectDate(nextWeekdayYmd)}
                  className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                    selectedDateYmd === nextWeekdayYmd
                      ? 'bg-[#0D9488] text-white shadow-xs'
                      : 'text-[#4B6B61] hover:text-[#112A22]'
                  }`}
                >
                  다음 급식
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="이전 날짜"
                onClick={() => {
                  const dt = new Date(
                    Date.UTC(
                      Number(selectedDateYmd.slice(0, 4)),
                      Number(selectedDateYmd.slice(4, 6)) - 1,
                      Number(selectedDateYmd.slice(6, 8)),
                    ),
                  );
                  dt.setUTCDate(dt.getUTCDate() - 1);
                  const prev = `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(
                    2,
                    '0',
                  )}${String(dt.getUTCDate()).padStart(2, '0')}`;
                  onSelectDate(prev);
                }}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#D4ECE2] bg-white text-[#3E5F54] transition-colors hover:bg-[#F2FBF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <label className="relative flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4ECE2] bg-white px-3 text-xs font-medium text-[#3E5F54] transition-colors hover:bg-[#F2FBF7]">
                <Calendar className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                <span className="tabular-nums">{formatInputDate(selectedDateYmd)}</span>
                <input
                  type="date"
                  aria-label="날짜 직접 선택"
                  value={formatInputDate(selectedDateYmd)}
                  onChange={(e) => {
                    if (e.target.value) {
                      onSelectDate(parseInputDate(e.target.value));
                    }
                  }}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>
              <button
                type="button"
                aria-label="다음 날짜"
                onClick={() => {
                  const dt = new Date(
                    Date.UTC(
                      Number(selectedDateYmd.slice(0, 4)),
                      Number(selectedDateYmd.slice(4, 6)) - 1,
                      Number(selectedDateYmd.slice(6, 8)),
                    ),
                  );
                  dt.setUTCDate(dt.getUTCDate() + 1);
                  const next = `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(
                    2,
                    '0',
                  )}${String(dt.getUTCDate()).padStart(2, '0')}`;
                  onSelectDate(next);
                }}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#D4ECE2] bg-white text-[#3E5F54] transition-colors hover:bg-[#F2FBF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Meal type tabs (조식 / 중식 / 석식) */}
        {mealsForDate.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 rounded-xl bg-[#EEF9F4] p-1">
              {mealsForDate.map((entry) => {
                const isActive = entry.mealCode === activeMeal?.mealCode;
                return (
                  <button
                    key={entry.mealCode}
                    type="button"
                    onClick={() => onSelectMealCode(entry.mealCode)}
                    className={`min-h-[38px] whitespace-nowrap shrink-0 rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                      isActive
                        ? 'bg-white text-[#0F766E] shadow-xs'
                        : 'text-[#4B6B61] hover:text-[#112A22]'
                    }`}
                  >
                    {entry.mealName}
                  </button>
                );
              })}
            </div>

            {activeMeal?.headcount !== null && activeMeal?.headcount !== undefined && (
              <span className="text-xs font-medium text-[#527368] tabular-nums">
                급식 인원 {activeMeal.headcount.toLocaleString('ko-KR')}명
              </span>
            )}
          </div>
        )}

        {/* Main Content States */}
        {isLoading ? (
          <div className="mt-6 space-y-3" aria-busy="true">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-2xl bg-[#EFF9F4]"
              />
            ))}
          </div>
        ) : errorMessage ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl bg-[#FFFBEB] px-6 py-10 text-center">
            <AlertTriangle className="h-8 w-8 text-[#B45309]" aria-hidden="true" />
            <p className="mt-3 text-base font-semibold text-[#78350F]">{errorMessage}</p>
            <p className="mt-1 text-sm text-[#92400E]">
              잠시 후 다시 시도하거나 학교 검색에서 다른 학교를 선택해 보세요.
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
            >
              <RefreshCw className="h-4 w-4" />
              다시 불러오기
            </button>
          </div>
        ) : !activeMeal ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl bg-[#F4FBF8] px-6 py-8 text-center">
            <div className="w-full max-w-[240px] overflow-hidden rounded-2xl bg-[#E8F8F2]">
              {emptyImgFailed ? (
                <div className="flex aspect-4/3 items-center justify-center text-[#0D9488]">
                  <UtensilsCrossed className="h-10 w-10" />
                </div>
              ) : (
                <img
                  src={EMPTY_IMAGE_SRC}
                  alt="휴식 중인 귀여운 아기 곰과 나무 수저 일러스트"
                  referrerPolicy="no-referrer"
                  onError={() => setEmptyImgFailed(true)}
                  className="aspect-4/3 w-full object-cover"
                />
              )}
            </div>
            <h2 className="mt-5 text-lg font-bold text-[#112A22]">
              {isWeekendYmd(selectedDateYmd)
                ? '주말에는 급식이 쉬어가요'
                : '등록된 급식 식단이 없습니다'}
            </h2>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#4B6B61]">
              {formatYmdKorean(selectedDateYmd)}에는 나이스(NEIS)에 등록된 급식 정보가 없습니다.
              다음 등교일의 급식 식단을 확인해 보세요.
            </p>
            <button
              type="button"
              onClick={onJumpNextMealDay}
              className="mt-5 min-h-[44px] whitespace-nowrap rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2"
            >
              다음 급식일 바로 보기
            </button>
          </div>
        ) : (
          <div className="mt-6">
            {selectedAllergies.length > 0 && matchingDishCount > 0 && (
              <div
                role="status"
                className="mb-4 flex items-center gap-2.5 rounded-2xl bg-[#FEF3C7] px-4 py-3 text-sm font-medium text-[#92400E]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                <span>
                  선택한 알레르기 유발 식품이 포함된 반찬이{' '}
                  <strong className="font-bold tabular-nums">{matchingDishCount}개</strong> 있습니다.
                </span>
              </div>
            )}

            <ul className="divide-y divide-[#E7F4EE]">
              {activeMeal.dishes.map((dish, idx) => {
                const matchedCodes = dish.allergies.filter((code) =>
                  selectedAllergies.includes(code),
                );
                const hasWarning = matchedCodes.length > 0;
                const allergyNames = dish.allergies
                  .map((code) => ALLERGY_MAP[code])
                  .filter(Boolean);

                return (
                  <li
                    key={`${dish.name}-${idx}`}
                    className={`flex flex-col justify-between gap-2 px-3 py-3.5 transition-colors sm:flex-row sm:items-center ${
                      hasWarning ? 'rounded-xl bg-[#FFFBEB]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="w-6 shrink-0 text-xs font-semibold text-[#64887C] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-base font-semibold text-[#112A22]">
                        {dish.name}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pl-9 sm:justify-end sm:pl-0">
                      {hasWarning && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309]">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          주의 ({matchedCodes.map((c) => ALLERGY_MAP[c]).join(', ')})
                        </span>
                      )}
                      {allergyNames.length > 0 && (
                        <span
                          className="text-xs text-[#597B70]"
                          title={allergyNames.join(', ')}
                        >
                          {allergyNames.join(' · ')}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Footer note inside card */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8F5EF] pt-4 text-xs text-[#55776C]">
        <span>나이스(NEIS) 교육정보 개방 포털 실시간 식단</span>
        <span>학교 사정에 따라 실제 배식 메뉴는 일부 변경될 수 있습니다.</span>
      </div>
    </section>
  );
}
