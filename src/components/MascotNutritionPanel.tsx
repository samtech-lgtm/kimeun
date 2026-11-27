import {ChevronDown, ChevronUp, Sparkles, Utensils} from 'lucide-react';
import {useState} from 'react';
import type {MealEntry} from '../types/meal.ts';

interface MascotNutritionPanelProps {
  activeMeal: MealEntry | null;
  schoolName: string;
}

const MASCOT_IMAGE_SRC = '/src/assets/images/cute_mint_lunch_mascot_1795759492391.jpg';

export function MascotNutritionPanel({activeMeal, schoolName}: MascotNutritionPanelProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [showOrigins, setShowOrigins] = useState(false);

  const keyNutrients = activeMeal?.nutrients.slice(0, 6) ?? [];
  const origins = activeMeal?.origins ?? [];

  return (
    <aside
      id="nutrition-panel"
      className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-[#CBE7DC] bg-white p-6 shadow-[0_14px_34px_-14px_rgba(15,82,63,0.12)]"
    >
      <div>
        {/* Cute Mascot Illustration Frame */}
        <div className="overflow-hidden rounded-2xl bg-[#E4F6EE]">
          {imgFailed ? (
            <div className="flex aspect-square items-center justify-center text-[#0D9488]">
              <Utensils className="h-14 w-14" />
            </div>
          ) : (
            <img
              src={MASCOT_IMAGE_SRC}
              alt="민트 앞치마를 입고 따뜻한 학교 급식 식판을 들고 있는 귀여운 토끼 요리사 일러스트"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="aspect-square w-full object-cover"
            />
          )}
        </div>

        <div className="mt-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#4B6B61]">
            <Sparkles className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
            <span>{schoolName} 급식 도우미</span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-[#112A22]">영양 균형 요약</h2>
        </div>

        {keyNutrients.length > 0 ? (
          <dl className="mt-4 divide-y divide-[#EAF5F0]">
            {keyNutrients.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <dt className="text-[#4B6B61]">{item.label}</dt>
                <dd className="font-semibold text-[#112A22] tabular-nums">
                  {item.value}
                  {item.unit ? ` ${item.unit}` : ''}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-[#527368]">
            급식이 제공되는 날짜를 선택하면 탄수화물, 단백질, 지방, 비타민 등 세부 영양 정보를
            확인할 수 있습니다.
          </p>
        )}
      </div>

      {/* Collapsible Origin Info */}
      {origins.length > 0 && (
        <div className="border-t border-[#E8F5EF] pt-4">
          <button
            type="button"
            onClick={() => setShowOrigins((prev) => !prev)}
            aria-expanded={showOrigins}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-2 text-sm font-semibold text-[#0F766E] transition-colors hover:bg-[#F2FBF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            <span>원산지 정보 ({origins.length}개 항목)</span>
            {showOrigins ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showOrigins && (
            <dl className="mt-2 max-h-48 space-y-1.5 overflow-y-auto rounded-2xl bg-[#F6FCF9] p-3.5 text-xs">
              {origins.map((origin, idx) => (
                <div key={`${origin.ingredient}-${idx}`} className="flex justify-between gap-3">
                  <dt className="text-[#4B6B61]">{origin.ingredient}</dt>
                  <dd className="shrink-0 font-medium text-[#112A22]">{origin.origin}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </aside>
  );
}
