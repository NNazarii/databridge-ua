import type { CompanyData, SearchResult } from '@/types';

// ============================================================
// Demo Data — 5 Ukrainian companies (MVP, all financials in UAH)
// financials: newest year first (2023 → 2022 → 2021)
// ============================================================

const DEMO_COMPANIES: CompanyData[] = [
  // ── 1. Укрнафта ─ Oil & Gas · Low Risk ──────────────────
  {
    edrpou: '00032112',
    name: 'ПАТ "Укрнафта"',
    nameEn: 'PJSC "Ukrnafta"',
    status: 'active',
    registrationDate: '1994-08-26',
    address: '04053, м. Київ, Несторівський пров., 3-5',
    activities: [
      'Добування сирої нафти (06.10)',
      'Добування природного газу (06.20)',
      'Оптова торгівля нафтопродуктами (46.71)',
    ],
    authorizedCapital: 53_054_000,
    founders: [
      { name: 'НАК "Нафтогаз України"', share: 50.005, type: 'entity', country: 'UA', edrpou: '20077720' },
      { name: 'Compex Corporation Ltd', share: 8.33, type: 'entity', country: 'CY' },
      { name: 'Інші акціонери (free float)', share: 41.665, type: 'entity', country: 'UA' },
    ],
    beneficialOwners: [
      { name: 'Держава Україна (через НАК "Нафтогаз України")', country: 'UA', ownershipPercent: 50.005, isPep: false },
    ],
    financials: [
      { year: 2023, revenue: 28_500_000_000, profit: 3_200_000_000, assets: 42_100_000_000, employees: 17_000 },
      { year: 2022, revenue: 24_100_000_000, profit: 2_100_000_000, assets: 38_400_000_000, employees: 17_500 },
      { year: 2021, revenue: 18_700_000_000, profit: 1_500_000_000, assets: 34_200_000_000, employees: 18_000 },
    ],
    courtCases: [
      {
        id: 'CC-2023-UN-001',
        date: '2023-05-14',
        type: 'defendant',
        amount: 45_000_000,
        status: 'closed',
        description: 'Спір щодо договору підряду на буріння свердловин',
      },
    ],
    sanctions: [],
    procurements: [
      {
        id: 'PR-2023-UN-001',
        amount: 180_000_000,
        description: 'Закупівля нафтопромислового обладнання',
        date: '2023-09-01',
        customer: 'НАК "Нафтогаз України"',
        status: 'completed',
      },
    ],
  },

  // ── 2. Нова Пошта ─ Logistics · Low Risk · Strong Growth ─
  {
    edrpou: '32945678',
    name: 'ТОВ "Нова Пошта"',
    nameEn: 'LLC "Nova Poshta"',
    status: 'active',
    registrationDate: '2001-03-14',
    address: '04073, м. Київ, вул. Дегтярівська, 11В',
    activities: [
      "Діяльність поштового зв'язку (53.10)",
      'Вантажний автомобільний транспорт (49.41)',
      'Складське господарство (52.10)',
    ],
    authorizedCapital: 5_000_000,
    founders: [
      { name: 'Климець Вячеслав Валерійович', share: 50, type: 'individual', country: 'UA' },
      { name: 'Поперешнюк Вячеслав Миколайович', share: 50, type: 'individual', country: 'UA' },
    ],
    beneficialOwners: [
      { name: 'Климець Вячеслав Валерійович', country: 'UA', ownershipPercent: 50, isPep: false },
      { name: 'Поперешнюк Вячеслав Миколайович', country: 'UA', ownershipPercent: 50, isPep: false },
    ],
    financials: [
      { year: 2023, revenue: 32_100_000_000, profit: 4_800_000_000, assets: 18_500_000_000, employees: 35_000 },
      { year: 2022, revenue: 24_300_000_000, profit: 3_200_000_000, assets: 15_200_000_000, employees: 30_000 },
      { year: 2021, revenue: 18_600_000_000, profit: 2_400_000_000, assets: 12_800_000_000, employees: 25_000 },
    ],
    courtCases: [],
    sanctions: [],
    procurements: [],
  },

  // ── 3. ДТЕК Енерго ─ Energy · Medium Risk ────────────────
  //      partial EU sanction match on UBO · 2 court cases · net loss
  {
    edrpou: '21560766',
    name: 'АТ "ДТЕК Енерго"',
    nameEn: 'JSC "DTEK Energo"',
    status: 'active',
    registrationDate: '2001-10-31',
    address: '01601, м. Київ, вул. Євгена Коновальця, 70-Г',
    activities: [
      'Виробництво електроенергії тепловими станціями (35.11)',
      'Постачання електроенергії (35.14)',
      "Добування кам'яного вугілля (05.10)",
    ],
    authorizedCapital: 8_000_000_000,
    founders: [
      { name: 'DTEK Holdings B.V.', share: 100, type: 'entity', country: 'NL' },
    ],
    beneficialOwners: [
      { name: 'Ахметов Рінат Леонідович', country: 'UA', ownershipPercent: 100, isPep: true },
    ],
    financials: [
      { year: 2023, revenue: 45_200_000_000, profit: -8_300_000_000, assets: 120_000_000_000, employees: 40_000 },
      { year: 2022, revenue: 38_700_000_000, profit: -3_100_000_000, assets: 112_000_000_000, employees: 42_000 },
      { year: 2021, revenue: 32_100_000_000, profit: 2_800_000_000, assets: 105_000_000_000, employees: 44_000 },
    ],
    courtCases: [
      {
        id: 'CC-2022-DT-001',
        date: '2022-09-12',
        type: 'defendant',
        amount: 850_000_000,
        status: 'open',
        description: 'Позов щодо відшкодування збитків від пошкодження енергетичної інфраструктури',
      },
      {
        id: 'CC-2023-DT-002',
        date: '2023-03-28',
        type: 'defendant',
        amount: 420_000_000,
        status: 'appeal',
        description: 'Спір щодо тарифів на передачу електроенергії з НЕК "Укренерго"',
      },
    ],
    sanctions: [
      {
        list: 'EU_CONSOLIDATED',
        entity: 'Akhmetov Rinat Leonidovych',
        matchType: 'ubo',
        matchScore: 72,
        addedDate: '2022-04-08',
      },
    ],
    procurements: [
      {
        id: 'PR-2023-DT-001',
        amount: 650_000_000,
        description: 'Постачання вугілля для теплових електростанцій',
        date: '2023-07-15',
        customer: 'НЕК "Укренерго"',
        status: 'completed',
      },
    ],
  },

  // ── 4. Ощадбанк ─ Banking · Low Risk · State-Owned ───────
  {
    edrpou: '14360570',
    name: 'АТ "Ощадбанк"',
    nameEn: 'JSC "Oschadbank"',
    status: 'active',
    registrationDate: '1991-07-25',
    address: '01001, м. Київ, вул. Госпітальна, 12-Г',
    activities: [
      'Банківська діяльність (64.19)',
      'Надання кредитів (64.92)',
      'Інші допоміжні фінансові послуги (66.19)',
    ],
    authorizedCapital: 21_000_000_000,
    founders: [
      { name: 'Держава Україна в особі КМУ', share: 100, type: 'entity', country: 'UA', edrpou: '00032106' },
    ],
    beneficialOwners: [
      { name: 'Держава Україна', country: 'UA', ownershipPercent: 100, isPep: false },
    ],
    financials: [
      { year: 2023, revenue: 18_900_000_000, profit: 5_200_000_000, assets: 280_000_000_000, employees: 12_000 },
      { year: 2022, revenue: 14_200_000_000, profit: 2_800_000_000, assets: 250_000_000_000, employees: 13_000 },
      { year: 2021, revenue: 11_800_000_000, profit: 1_900_000_000, assets: 220_000_000_000, employees: 14_000 },
    ],
    courtCases: [],
    sanctions: [],
    procurements: [
      {
        id: 'PR-2023-OS-001',
        amount: 2_500_000_000,
        description: 'Обслуговування бюджетних рахунків центральних органів влади',
        date: '2023-01-01',
        customer: 'Державна казначейська служба України',
        status: 'ongoing',
      },
    ],
  },

  // ── 5. Розетка ─ E-commerce · Low Risk ───────────────────
  {
    edrpou: '41462280',
    name: 'ТОВ "Розетка"',
    nameEn: 'LLC "Rozetka"',
    status: 'active',
    registrationDate: '2017-04-17',
    address: '04073, м. Київ, вул. Набережно-Рибальська, 3',
    activities: [
      'Роздрібна торгівля через мережу Інтернет (47.91)',
      'Складське господарство та зберігання (52.10)',
      'Рекламна діяльність (73.11)',
    ],
    authorizedCapital: 1_000_000,
    founders: [
      { name: 'Baltico Trading Ltd', share: 100, type: 'entity', country: 'MT' },
    ],
    beneficialOwners: [
      { name: 'Балута Владислав Олегович', country: 'UA', ownershipPercent: 100, isPep: false },
    ],
    financials: [
      { year: 2023, revenue: 15_300_000_000, profit: 1_200_000_000, assets: 8_500_000_000, employees: 8_000 },
      { year: 2022, revenue: 13_800_000_000, profit: 900_000_000, assets: 7_200_000_000, employees: 7_500 },
      { year: 2021, revenue: 12_100_000_000, profit: 700_000_000, assets: 6_100_000_000, employees: 7_000 },
    ],
    courtCases: [],
    sanctions: [],
    procurements: [],
  },
];

// ============================================================
// Helpers
// ============================================================

function simulateDelay(): Promise<void> {
  const ms = 300 + Math.random() * 500; // 300–800 ms
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toSearchResult(c: CompanyData): SearchResult {
  return {
    edrpou: c.edrpou,
    name: c.name,
    nameEn: c.nameEn,
    status: c.status,
    address: c.address,
    activities: c.activities,
  };
}

// ============================================================
// Public API
// ============================================================

/**
 * Search companies by name or EDRPOU code.
 * Simulates a 300–800 ms network delay.
 */
export async function searchCompanies(
  query: string,
  type: 'name' | 'edrpou',
): Promise<SearchResult[]> {
  await simulateDelay();
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return DEMO_COMPANIES.filter((c) => {
    if (type === 'edrpou') return c.edrpou.startsWith(q) || c.edrpou === q;
    return c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q);
  }).map(toSearchResult);
}

/**
 * Fetch full company data by exact EDRPOU code.
 * Simulates a 300–800 ms network delay.
 * Returns null if the company is not found in the demo dataset.
 */
export async function getCompanyByEdrpou(edrpou: string): Promise<CompanyData | null> {
  await simulateDelay();
  return DEMO_COMPANIES.find((c) => c.edrpou === edrpou.trim()) ?? null;
}
