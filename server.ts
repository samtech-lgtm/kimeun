import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import type {
  DishItem,
  MealEntry,
  NutrientItem,
  OriginItem,
  SchoolInfo,
} from './src/types/meal.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const NEIS_BASE_URL = 'https://open.neis.go.kr/hub';
const PORT = 3000;

function getNeisApiKey(): string {
  const raw = (process.env.NEIS_API_KEY ?? '').trim();
  if (!raw || raw === 'MY_NEIS_API_KEY' || raw === 'YOUR_NEIS_API_KEY') {
    return '';
  }
  return raw;
}

function splitNeisLines(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/<br\s*\/?>/gi)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseDishes(raw: string | undefined): DishItem[] {
  const lines = splitNeisLines(raw);
  return lines.map((line) => {
    const allergyMatch = line.match(/\(([0-9.]+)\)\s*$/);
    let name = line;
    let allergies: number[] = [];

    if (allergyMatch) {
      name = line.slice(0, allergyMatch.index).trim();
      allergies = allergyMatch[1]
        .split('.')
        .map((num) => Number(num))
        .filter((num) => Number.isInteger(num) && num >= 1 && num <= 19);
    }

    // Remove trailing decorative markers like * or @ sometimes used by schools
    name = name.replace(/[\s*@]+$/g, '').trim();

    return {
      name: name || line,
      allergies,
    };
  });
}

function parseNutrients(raw: string | undefined): NutrientItem[] {
  const lines = splitNeisLines(raw);
  return lines.map((line) => {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) {
      return {label: line, value: '-', unit: ''};
    }
    const left = line.slice(0, colonIdx).trim();
    const value = line.slice(colonIdx + 1).trim();
    const unitMatch = left.match(/\(([^)]+)\)/);
    const unit = unitMatch ? unitMatch[1] : '';
    const label = left.replace(/\([^)]+\)/g, '').trim();
    return {label, value, unit};
  });
}

function parseOrigins(raw: string | undefined): OriginItem[] {
  const lines = splitNeisLines(raw);
  return lines.map((line) => {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) {
      return {ingredient: line, origin: ''};
    }
    return {
      ingredient: line.slice(0, colonIdx).trim(),
      origin: line.slice(colonIdx + 1).trim(),
    };
  });
}

interface NeisSchoolRow {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  SCHUL_KND_SC_NM?: string;
  LCTN_SC_NM?: string;
  ORG_RDNMA?: string;
}

interface NeisMealRow {
  ATPT_OFCDC_SC_CODE: string;
  ATPT_OFCDC_SC_NM: string;
  SD_SCHUL_CODE: string;
  SCHUL_NM: string;
  MMEAL_SC_CODE: string;
  MMEAL_SC_NM: string;
  MLSV_YMD: string;
  MLSV_FGR?: number | string | null;
  CAL_INFO?: string;
  DDISH_NM?: string;
  NTR_INFO?: string;
  ORPLC_INFO?: string;
}

async function fetchNeisJson(endpoint: string, params: Record<string, string>) {
  const apiKey = getNeisApiKey();
  const searchParams = new URLSearchParams({
    Type: 'json',
    pIndex: '1',
    ...params,
  });

  if (apiKey) {
    searchParams.set('KEY', apiKey);
  }

  const url = `${NEIS_BASE_URL}/${endpoint}?${searchParams.toString()}`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; MintMealWidget/1.0)',
      Accept: '*/*',
    },
  });

  if (!response.ok) {
    throw new Error(`NEIS API 응답 오류 (HTTP ${response.status})`);
  }

  const data = (await response.json()) as Record<string, unknown>;
  return {data, hasApiKey: Boolean(apiKey)};
}

function isValidYmd(value: string): boolean {
  return /^\d{8}$/.test(value);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(getNeisApiKey()),
    });
  });

  app.get('/api/schools', async (req, res) => {
    try {
      const query = String(req.query.q ?? '').trim();
      if (!query || query.length < 2) {
        res.status(400).json({
          schools: [],
          hasApiKey: Boolean(getNeisApiKey()),
          message: '학교 이름은 두 글자 이상 입력해주세요.',
        });
        return;
      }

      const apiKey = getNeisApiKey();
      const {data, hasApiKey} = await fetchNeisJson('schoolInfo', {
        pSize: apiKey ? '30' : '5',
        SCHUL_NM: query,
      });

      const resultError = data.RESULT as {CODE?: string; MESSAGE?: string} | undefined;
      if (resultError) {
        if (resultError.CODE === 'INFO-200') {
          res.json({schools: [], hasApiKey});
          return;
        }
        res.status(400).json({
          schools: [],
          hasApiKey,
          message: resultError.MESSAGE || '학교 정보를 불러오지 못했습니다.',
        });
        return;
      }

      const schoolInfoBlocks = data.schoolInfo as
        | Array<{head?: unknown[]; row?: NeisSchoolRow[]}>
        | undefined;
      const rows = schoolInfoBlocks?.[1]?.row ?? [];

      const schools: SchoolInfo[] = rows.map((row) => ({
        officeCode: row.ATPT_OFCDC_SC_CODE,
        officeName: row.ATPT_OFCDC_SC_NM,
        schoolCode: row.SD_SCHUL_CODE,
        schoolName: row.SCHUL_NM,
        schoolKind: row.SCHUL_KND_SC_NM ?? '',
        regionName: row.LCTN_SC_NM ?? '',
        address: (row.ORG_RDNMA ?? '').trim(),
      }));

      res.json({schools, hasApiKey});
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '학교 검색 중 오류가 발생했습니다.';
      res.status(502).json({
        schools: [],
        hasApiKey: Boolean(getNeisApiKey()),
        message,
      });
    }
  });

  app.get('/api/meals', async (req, res) => {
    try {
      const officeCode = String(req.query.officeCode ?? '').trim();
      const schoolCode = String(req.query.schoolCode ?? '').trim();
      const from = String(req.query.from ?? '').trim();
      const to = String(req.query.to ?? from).trim();

      if (!/^[A-Za-z0-9]{2,10}$/.test(officeCode) || !/^\d{5,12}$/.test(schoolCode)) {
        res.status(400).json({
          meals: [],
          hasApiKey: Boolean(getNeisApiKey()),
          message: '올바른 교육청 코드와 학교 코드가 필요합니다.',
        });
        return;
      }

      if (!isValidYmd(from) || !isValidYmd(to)) {
        res.status(400).json({
          meals: [],
          hasApiKey: Boolean(getNeisApiKey()),
          message: '날짜 형식이 올바르지 않습니다. (YYYYMMDD)',
        });
        return;
      }

      const apiKey = getNeisApiKey();
      const {data, hasApiKey} = await fetchNeisJson('mealServiceDietInfo', {
        pSize: apiKey ? '100' : '5',
        ATPT_OFCDC_SC_CODE: officeCode,
        SD_SCHUL_CODE: schoolCode,
        MLSV_FROM_YMD: from,
        MLSV_TO_YMD: to,
      });

      const resultError = data.RESULT as {CODE?: string; MESSAGE?: string} | undefined;
      if (resultError) {
        if (resultError.CODE === 'INFO-200') {
          res.json({meals: [], hasApiKey});
          return;
        }
        res.status(400).json({
          meals: [],
          hasApiKey,
          message: resultError.MESSAGE || '급식 정보를 불러오지 못했습니다.',
        });
        return;
      }

      const mealBlocks = data.mealServiceDietInfo as
        | Array<{head?: unknown[]; row?: NeisMealRow[]}>
        | undefined;
      const rows = mealBlocks?.[1]?.row ?? [];

      const meals: MealEntry[] = rows.map((row) => {
        const parsedHeadcount =
          row.MLSV_FGR !== undefined && row.MLSV_FGR !== null && row.MLSV_FGR !== ''
            ? Number(row.MLSV_FGR)
            : null;
        return {
          officeCode: row.ATPT_OFCDC_SC_CODE,
          officeName: row.ATPT_OFCDC_SC_NM,
          schoolCode: row.SD_SCHUL_CODE,
          schoolName: row.SCHUL_NM,
          mealCode: row.MMEAL_SC_CODE,
          mealName: row.MMEAL_SC_NM,
          dateYmd: row.MLSV_YMD,
          headcount: Number.isFinite(parsedHeadcount) ? parsedHeadcount : null,
          calories: (row.CAL_INFO ?? '').trim(),
          dishes: parseDishes(row.DDISH_NM),
          nutrients: parseNutrients(row.NTR_INFO),
          origins: parseOrigins(row.ORPLC_INFO),
        };
      });

      res.json({meals, hasApiKey});
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '급식 정보를 불러오는 중 오류가 발생했습니다.';
      res.status(502).json({
        meals: [],
        hasApiKey: Boolean(getNeisApiKey()),
        message,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mint School Meal server listening on http://localhost:${PORT}`);
  });
}

startServer();
