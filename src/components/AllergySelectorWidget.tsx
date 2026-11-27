import {RotateCcw} from 'lucide-react';
import {ALLERGY_LIST} from '../types/meal.ts';

interface AllergySelectorWidgetProps {
  selectedAllergies: number[];
  onToggleAllergy: (code: number) => void;
  onResetAllergies: () => void;
}

export function AllergySelectorWidget({
  selectedAllergies,
  onToggleAllergy,
  onResetAllergies,
}: AllergySelectorWidgetProps) {
  return (
    <section
      id="allergy-settings"
      aria-label="알레르기 유발 식품 체크"
      className="rounded-3xl border border-[#CBE7DC] bg-white p-6 shadow-[0_14px_34px_-14px_rgba(15,82,63,0.1)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#112A22]">내 알레르기 체크</h2>
          <p className="mt-0.5 text-sm text-[#4B6B61]">
            주의해야 할 식품을 선택하면 내일 급식 메뉴에서 자동으로 강조 표시됩니다.
          </p>
        </div>
        {selectedAllergies.length > 0 && (
          <button
            type="button"
            onClick={onResetAllergies}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4ECE2] px-3.5 py-2 text-xs font-semibold text-[#3E5F54] transition-colors hover:bg-[#F2FBF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            선택 초기화 ({selectedAllergies.length})
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {ALLERGY_LIST.map(({code, name}) => {
          const isSelected = selectedAllergies.includes(code);
          return (
            <button
              key={code}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggleAllergy(code)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                isSelected
                  ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                  : 'border-[#DCEFE7] bg-[#F7FCFA] text-[#355449] hover:border-[#9AD4BE] hover:bg-[#EDF9F4]'
              }`}
            >
              <span className="tabular-nums">{code}.</span> {name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
