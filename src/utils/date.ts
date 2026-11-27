const KOREAN_WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function getKstTodayYmd(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()).replace(/-/g, '');
}

export function ymdToDate(ymd: string): Date {
  const year = Number(ymd.slice(0, 4));
  const month = Number(ymd.slice(4, 6)) - 1;
  const day = Number(ymd.slice(6, 8));
  return new Date(Date.UTC(year, month, day));
}

export function dateToYmd(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function addDaysYmd(ymd: string, deltaDays: number): string {
  const date = ymdToDate(ymd);
  date.setUTCDate(date.getUTCDate() + deltaDays);
  return dateToYmd(date);
}

export function getWeekdayIndex(ymd: string): number {
  return ymdToDate(ymd).getUTCDay();
}

export function getWeekdayName(ymd: string): string {
  return KOREAN_WEEKDAYS[getWeekdayIndex(ymd)];
}

export function isWeekendYmd(ymd: string): boolean {
  const day = getWeekdayIndex(ymd);
  return day === 0 || day === 6;
}

export function formatYmdKorean(ymd: string): string {
  const year = ymd.slice(0, 4);
  const month = Number(ymd.slice(4, 6));
  const day = Number(ymd.slice(6, 8));
  const weekday = getWeekdayName(ymd);
  return `${year}년 ${month}월 ${day}일 ${weekday}요일`;
}

export function formatShortYmd(ymd: string): string {
  const month = Number(ymd.slice(4, 6));
  const day = Number(ymd.slice(6, 8));
  const weekday = getWeekdayName(ymd);
  return `${month}.${day} (${weekday})`;
}

export function formatInputDate(ymd: string): string {
  return `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`;
}

export function parseInputDate(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

export function getMondayToFridayYmds(anchorYmd: string): string[] {
  const day = getWeekdayIndex(anchorYmd);
  // If Saturday (6) or Sunday (0), show the upcoming week's Mon-Fri
  const diffToMonday = day === 0 ? 1 : day === 6 ? 2 : 1 - day;
  const monday = addDaysYmd(anchorYmd, diffToMonday);
  return [0, 1, 2, 3, 4].map((offset) => addDaysYmd(monday, offset));
}

export function getNextWeekdayYmd(fromYmd: string): string {
  let cursor = fromYmd;
  while (isWeekendYmd(cursor)) {
    cursor = addDaysYmd(cursor, 1);
  }
  return cursor;
}
