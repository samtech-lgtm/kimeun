import type {MealEntry} from '../types/meal.ts';
import {formatShortYmd} from '../utils/date.ts';

interface WeeklyMealStripProps {
  weekYmds: string[];
  weeklyMeals: MealEntry[];
  selectedDateYmd: string;
  tomorrowYmd: string;
  isLoading: boolean;
  hasApiKey: boolean;
  onSelectDate: (ymd: string) => void;
}

export function WeeklyMealStrip({
  weekYmds,
  weeklyMeals,
  selectedDateYmd,
  tomorrowYmd,
  isLoading,
  hasApiKey,
  onSelectDate,
}: WeeklyMealStripProps) {
  return (
    <section id="weekly-meals" aria-label="주간 급식 미리보기">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#112A22]">이번 주 급식 위젯</h2>
          <p className="mt-0.5 text-sm text-[#4B6B61]">
            요일별 카드를 누르면 해당 날짜의 상세 식단을 바로 확인할 수 있습니다.
          </p>
        </div>
        {!hasApiKey && (
          <span className="text-xs text-[#55776C]">
            API 키 미등록 상태에서는 5건 제한으로 일부 요일이 생략될 수 있습니다.
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {weekYmds.map((ymd) => {
          const dayMeals = weeklyMeals.filter((m) => m.dateYmd === ymd);
          const lunch = dayMeals.find((m) => m.mealCode === '2') ?? dayMeals[0] ?? null;
          const isSelected = ymd === selectedDateYmd;
          const isTomorrow = ymd === tomorrowYmd;

          return (
            <button
              key={ymd}
              type="button"
              onClick={() => onSelectDate(ymd)}
              className={`flex min-h-[168px] flex-col justify-between rounded-2xl border bg-white p-5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                isSelected
                  ? 'border-[#0D9488] ring-2 ring-[#0D9488]/25 shadow-[0_12px_28px_-12px_rgba(13,148,136,0.25)]'
                  : 'border-[#CBE7DC] hover:border-[#7CC4AC] hover:-translate-y-0.5'
              }`}
            >
              <div className="w-full">
                <div className="flex items-center justify-between gap-2 text-xs font-medium">
                  <span className="text-[#112A22] tabular-nums">{formatShortYmd(ymd)}</span>
                  <span className={isTomorrow ? 'font-bold text-[#0D9488]' : 'text-[#55776C]'}>
                    {isTomorrow ? '내일' : lunch?.mealName ?? '휴일'}
                  </span>
                </div>

                {isLoading && !lunch ? (
                  <div className="mt-3 space-y-2">
                    <div className="h-3.5 w-3/4 animate-pulse rounded bg-[#ECF8F3]" />
                    <div className="h-3.5 w-2/3 animate-pulse rounded bg-[#ECF8F3]" />
                    <div className="h-3.5 w-1/2 animate-pulse rounded bg-[#ECF8F3]" />
                  </div>
                ) : lunch ? (
                  <ul className="mt-3 space-y-1 text-xs leading-relaxed text-[#38584D]">
                    {lunch.dishes.slice(0, 4).map((dish, idx) => (
                      <li key={`${dish.name}-${idx}`} className="truncate">
                        {dish.name}
                      </li>
                    ))}
                    {lunch.dishes.length > 4 && (
                      <li className="text-[#66897D]">외 {lunch.dishes.length - 4}개 메뉴</li>
                    )}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs text-[#6D8E82]">등록된 식단이 없습니다.</p>
                )}
              </div>

              {lunch?.calories && (
                <div className="mt-3 border-t border-[#EDF6F2] pt-2.5 text-xs font-semibold text-[#0F766E] tabular-nums">
                  {lunch.calories}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
