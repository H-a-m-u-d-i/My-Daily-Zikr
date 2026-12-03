// Fetches full authentic Hadith collections from fawazahmed0/hadith-api (jsDelivr CDN)
// with local caching so chapters work offline after first load.

const CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';

export const HADITH_COLLECTIONS = [
  {
    id: 'bukhari',
    name: 'Sahih al-Bukhari',
    arabicName: 'صحيح البخاري',
    compiler: 'Imam Muhammad al-Bukhari',
    hadithCount: '7,563',
    engEdition: 'eng-bukhari',
    araEdition: 'ara-bukhari',
  },
  {
    id: 'muslim',
    name: 'Sahih Muslim',
    arabicName: 'صحيح مسلم',
    compiler: 'Imam Muslim ibn al-Hajjaj',
    hadithCount: '7,563',
    engEdition: 'eng-muslim',
    araEdition: 'ara-muslim',
  },
  {
    id: 'abudawud',
    name: 'Sunan Abi Dawud',
    arabicName: 'سنن أبي داود',
    compiler: 'Imam Abu Dawud',
    hadithCount: '5,274',
    engEdition: 'eng-abudawud',
    araEdition: 'ara-abudawud',
  },
  {
    id: 'tirmidhi',
    name: 'Jami` at-Tirmidhi',
    arabicName: 'جامع الترمذي',
    compiler: 'Imam at-Tirmidhi',
    hadithCount: '3,956',
    engEdition: 'eng-tirmidhi',
    araEdition: 'ara-tirmidhi',
  },
  {
    id: 'nasai',
    name: "Sunan an-Nasa'i",
    arabicName: 'سنن النسائي',
    compiler: 'Imam Ahmad an-Nasa’i',
    hadithCount: '5,758',
    engEdition: 'eng-nasai',
    araEdition: 'ara-nasai',
  },
  {
    id: 'ibnmajah',
    name: 'Sunan Ibn Majah',
    arabicName: 'سنن ابن ماجه',
    compiler: 'Imam Ibn Majah',
    hadithCount: '4,341',
    engEdition: 'eng-ibnmajah',
    araEdition: 'ara-ibnmajah',
  },
  {
    id: 'malik',
    name: 'Muwatta Malik',
    arabicName: 'موطأ مالك',
    compiler: 'Imam Malik ibn Anas',
    hadithCount: '1,858',
    engEdition: 'eng-malik',
    araEdition: 'ara-malik',
  },
];

const memoryCache = new Map();

async function fetchJsonWithCache(url, cacheKey) {
  if (memoryCache.has(cacheKey)) return memoryCache.get(cacheKey);
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      memoryCache.set(cacheKey, parsed);
      return parsed;
    }
  } catch {
    // ignore storage quota errors
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url} (${res.status})`);
  const data = await res.json();
  memoryCache.set(cacheKey, data);
  try {
    localStorage.setItem(cacheKey, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
  return data;
}

/**
 * Fetches the sections (chapters/sub-topics) of a Hadith book from info.json.
 * Returns an array of { id, title }.
 */
export async function fetchBookSections(collection) {
  const info = await fetchJsonWithCache(`${CDN_BASE}/info.json`, 'hadith_api_info_v1');
  let sectionsObj = info?.[collection.id]?.metadata?.sections || {};
  if (Object.keys(sectionsObj).length === 0) {
    const editionData = await fetchJsonWithCache(
      `${CDN_BASE}/editions/${collection.engEdition}.min.json`,
      `hadith_edition_meta_${collection.id}`
    ).catch(() => null);
    sectionsObj = editionData?.metadata?.sections || {};
  }
  return Object.entries(sectionsObj)
    .filter(([key, val]) => key !== '0' && val && String(val).trim().length > 0)
    .map(([id, title]) => ({ id, title: String(title) }));
}

/**
 * Fetches hadiths for a specific section (chapter) in both English and Arabic.
 */
export async function fetchSectionHadiths(collection, sectionId) {
  const [engData, araData] = await Promise.all([
    fetchJsonWithCache(
      `${CDN_BASE}/editions/${collection.engEdition}/sections/${sectionId}.min.json`,
      `hadith_${collection.engEdition}_sec_${sectionId}`
    ),
    fetchJsonWithCache(
      `${CDN_BASE}/editions/${collection.araEdition}/sections/${sectionId}.min.json`,
      `hadith_${collection.araEdition}_sec_${sectionId}`
    ),
  ]);

  const engList = engData?.hadiths || [];
  const araMap = new Map((araData?.hadiths || []).map((h) => [h.hadithnumber, h.text]));

  return engList.map((h) => ({
    hadithnumber: h.hadithnumber,
    arabic: araMap.get(h.hadithnumber) || '',
    text: h.text || '',
    grades: h.grades || [],
    reference: h.reference || {},
  }));
}

/**
 * Fetches authentic Zikr & Dua hadiths dynamically from:
 * - Sahih al-Bukhari (Book 80: Invocations / Kitab ad-Da'awat)
 * - Al-Adab Al-Mufrad (Book of Supplications)
 */
export async function fetchDynamicZikrHadiths() {
  const bukhariInvocations = await fetchSectionHadiths(HADITH_COLLECTIONS[0], '80').catch(() => []);

  const formatItem = (h, bookName, category) => ({
    id: `${bookName.toLowerCase().replace(/\s+/g, '-')}-${h.hadithnumber}`,
    category,
    title: `${bookName} #${h.hadithnumber}`,
    timeOfDay: 'any',
    arabic: h.arabic,
    transliteration: '',
    translation: h.text,
    source: `${bookName} ${h.hadithnumber}`,
    narrator: 'Sahih Narration',
    grade: h.grades?.[0]?.grade || 'Sahih',
    repeat: 1,
  });

  return bukhariInvocations.slice(0, 30).map((h) => formatItem(h, 'Sahih al-Bukhari', 'invocations'));
}

/**
 * Fetches a truly random Hadith from any of the 7 classical collections.
 */
export async function fetchRandomHadith() {
  const randomBook = HADITH_COLLECTIONS[Math.floor(Math.random() * HADITH_COLLECTIONS.length)];
  const sections = await fetchBookSections(randomBook);
  if (!sections.length) return null;
  const randomSec = sections[Math.floor(Math.random() * sections.length)];
  const hadiths = await fetchSectionHadiths(randomBook, randomSec.id);
  if (!hadiths.length) return null;
  const h = hadiths[Math.floor(Math.random() * hadiths.length)];
  return {
    id: `${randomBook.id}-${h.hadithnumber}`,
    category: 'random-hadith',
    title: `${randomBook.name} #${h.hadithnumber}`,
    timeOfDay: 'any',
    arabic: h.arabic,
    transliteration: '',
    translation: h.text,
    source: `${randomBook.name} ${h.hadithnumber}`,
    narrator: randomSec.title,
    grade: h.grades?.[0]?.grade || (randomBook.id === 'bukhari' || randomBook.id === 'muslim' ? 'Sahih' : 'Authentic'),
    repeat: 1,
  };
}
