export interface VillageLandPlot {
  name: string;
  areaMu: number;
}

export interface VillageLandResource {
  totalMu: number;
  categoryLabel: string;
  plots: VillageLandPlot[];
}

export interface VillageIdleHouses {
  count: number;
  totalAreaSqm: number;
  note?: string;
}

export interface VillageHomestay {
  name: string;
  rooms?: number;
  beds?: number;
  contact?: string;
  phone?: string;
}

export interface VillageHomestayResource {
  totalCount: number;
  totalRooms: number;
  totalBeds: number;
  items: VillageHomestay[];
}

export interface VillageRestaurant {
  name: string;
  contact?: string;
  phone?: string;
}

export interface VillageRestaurantResource {
  totalCount: number;
  items: VillageRestaurant[];
  note?: string;
}

export interface VillageCraftSkill {
  skill: string;
  count: number;
}

export interface VillageLaborResource {
  idleLaborCount: number;
  craftsmanCount: number;
  skills: VillageCraftSkill[];
}

export interface VillageResourceRecord {
  id: string;
  name: string;
  pinyin: string;
  hotspot: { left: number; top: number };
  posterSrc: string;
  locationNote: string;
  distanceKm: number;
  areaSqKm?: number;
  groupsCount: number;
  households: number;
  totalPopulation: number;
  residentPopulation: number;
  dominantIndustry: string;
  highlights: string[];
  summary: string;
  land?: VillageLandResource;
  idleHouses?: VillageIdleHouses;
  homestays?: VillageHomestayResource;
  restaurants?: VillageRestaurantResource;
  labor: VillageLaborResource;
  linkedCultureVillageIds: string[];
  linkedExtraArchiveIds?: string[];
  cultureLinkNote?: string;
}

export const GLOBAL_MAP_IMAGE = '/jiuhua-map/figs/map.jpg';

export const VILLAGE_RESOURCES: VillageResourceRecord[] = [
  {
    id: 'xinzhaicun',
    name: '新宅村',
    pinyin: 'Xinzhaicun',
    hotspot: { left: 53.0, top: 42.4 },
    posterSrc: '/jiuhua-map/figs/新宅村.jpg',
    locationNote: '九华乡北部山区，大荫山下，组团片区核心区',
    distanceKm: 5,
    areaSqKm: 5.079,
    groupsCount: 16,
    households: 572,
    totalPopulation: 1265,
    residentPopulation: 1060,
    dominantIndustry: '经济作物种植',
    highlights: ['大荫山丛林飞越探险乐园', '文化古街'],
    summary:
      '新宅村位于九华乡北部山区，大荫山下，组团片区核心区，距乡政府 5 公里，村域面积 5.079 平方公里，下辖 16 个村民小组，现有农户 572 户、总人口 1265 人，常住人口 1060 人。村集体经济以经济作物种植为主导产业，特色资源为大荫山丛林飞越探险乐园、文化古街，道路、饮水、照明、文化活动等公共服务设施齐全。',
    land: {
      totalMu: 31,
      categoryLabel: '果园地 31 亩',
      plots: [
        { name: '地块一', areaMu: 13 },
        { name: '地块二', areaMu: 8 },
        { name: '地块三', areaMu: 10 },
      ],
    },
    idleHouses: { count: 40, totalAreaSqm: 2800 },
    homestays: {
      totalCount: 4,
      totalRooms: 31,
      totalBeds: 58,
      items: [
        { name: '云梦阁', rooms: 12, beds: 24, contact: '郑慧珍', phone: '13819005557' },
        { name: '七朵云民宿', rooms: 7, beds: 14, contact: '郑佳琴', phone: '18305019988' },
        { name: '荣亮民宿', rooms: 6, beds: 11, contact: '郑金荣', phone: '18357299102' },
        { name: '伟红民宿', rooms: 6, beds: 10, contact: '郑伟红', phone: '15057005539' },
      ],
    },
    restaurants: {
      totalCount: 6,
      items: [
        { name: '溪畔人家', contact: '张慧芳', phone: '13059705200' },
        { name: '丛林小厨饭店', contact: '傅秀英', phone: '13357021868' },
        { name: '大荫山云山农家饭店', contact: '沈云山', phone: '13616702480' },
        { name: '张田福农家菜', contact: '张田福', phone: '13362001899' },
        { name: '庙源溪农庄', contact: '郑慧珍', phone: '13819005557' },
        { name: '香聚农家', contact: '郑显芬', phone: '15057015243' },
      ],
    },
    labor: {
      idleLaborCount: 12,
      craftsmanCount: 40,
      skills: [
        { skill: '木工', count: 8 },
        { skill: '泥瓦匠', count: 12 },
        { skill: '竹编', count: 20 },
      ],
    },
    linkedCultureVillageIds: ['V02'],
  },
  {
    id: 'yuankoucun',
    name: '源口村',
    pinyin: 'Yuankoucun',
    hotspot: { left: 56.6, top: 52.0 },
    posterSrc: '/jiuhua-map/figs/源口村.jpg',
    locationNote: '九华乡北部山区，组团片区核心区',
    distanceKm: 6,
    areaSqKm: 4.3,
    groupsCount: 6,
    households: 168,
    totalPopulation: 652,
    residentPopulation: 511,
    dominantIndustry: '蔬果种植',
    highlights: ['水蜜桃', '灵羽岛', '灵羽岛集', '共富绿洲'],
    summary:
      '源口村位于九华乡北部山区，组团片区核心区，距乡政府 6 公里，村域面积 4.3 平方公里，下辖 6 个村民小组，现有农户 168 户、总人口 652 人，常住人口 511 人。村集体经济以蔬果种植为主导产业，特色资源为水蜜桃、灵羽岛、灵羽岛集、共富绿洲等，村内业态集聚，公共服务设施齐全。',
    idleHouses: { count: 15, totalAreaSqm: 1000 },
    homestays: {
      totalCount: 4,
      totalRooms: 20,
      totalBeds: 32,
      items: [
        { name: '三月桃境', contact: '郑艺辉', phone: '19701175330' },
        { name: '伴山溪舍', contact: '郑爱珍', phone: '18268975706' },
        { name: '美食坊民宿', contact: '郑雪清', phone: '17369988896' },
        { name: '妙源溪民宿', contact: '郑利祥', phone: '15057095323' },
      ],
    },
    restaurants: {
      totalCount: 1,
      items: [{ name: '三樟小院', contact: '郑佳琴', phone: '18305019988' }],
    },
    labor: {
      idleLaborCount: 11,
      craftsmanCount: 12,
      skills: [
        { skill: '木工', count: 4 },
        { skill: '泥瓦匠', count: 6 },
        { skill: '竹编', count: 2 },
      ],
    },
    linkedCultureVillageIds: ['V03'],
  },
  {
    id: 'jinshancun',
    name: '近山村',
    pinyin: 'Jinshancun',
    hotspot: { left: 47.4, top: 54.3 },
    posterSrc: '/jiuhua-map/figs/近山村.jpg',
    locationNote: '九华乡北部山区',
    distanceKm: 3.5,
    areaSqKm: 3,
    groupsCount: 6,
    households: 220,
    totalPopulation: 540,
    residentPopulation: 520,
    dominantIndustry: '苗木种植',
    highlights: ['乡居家养老中心', '残疾人之家', '古树人家'],
    summary:
      '近山村位于九华乡北部山区，距乡政府 3.5 公里，村域面积 3 平方公里，下辖 6 个村民小组，现有农户 220 户、总人口 540 人，常住人口 520 人。村集体经济以苗木种植为主导产业，村内设有乡居家养老中心、残疾人之家等便民服务阵地，道路、饮水、照明、文化活动等公共服务设施齐全。',
    land: {
      totalMu: 30,
      categoryLabel: '耕地 30 亩',
      plots: [
        { name: '地块一', areaMu: 10 },
        { name: '地块二', areaMu: 20 },
      ],
    },
    idleHouses: { count: 1, totalAreaSqm: 110 },
    labor: {
      idleLaborCount: 5,
      craftsmanCount: 5,
      skills: [
        { skill: '木工', count: 2 },
        { skill: '泥瓦匠', count: 3 },
      ],
    },
    linkedCultureVillageIds: ['V14'],
  },
  {
    id: 'gukoucun',
    name: '谷口村',
    pinyin: 'Gukoucun',
    hotspot: { left: 56.6, top: 59.0 },
    posterSrc: '/jiuhua-map/figs/谷口村.jpg',
    locationNote: '九华乡北部山区，组团片区核心区',
    distanceKm: 3,
    areaSqKm: 6.72,
    groupsCount: 12,
    households: 289,
    totalPopulation: 892,
    residentPopulation: 576,
    dominantIndustry: '农业种植与青创入乡实践',
    highlights: ['灵鹫青谷青年入乡实践基地', '野玩自然图书馆', '谷口咖啡'],
    summary:
      '谷口村位于九华乡北部山区，组团片区核心区，距乡政府 3 公里，村域面积 6.72 平方公里，下辖 12 个村民小组，现有农户 289 户、总人口 892 人，常住人口 576 人。村集体经济以种植为主导产业，特色资源为灵鹫青谷青年入乡实践基地、野玩自然图书馆，基础设施较为完善。',
    idleHouses: { count: 7, totalAreaSqm: 1200 },
    homestays: {
      totalCount: 5,
      totalRooms: 57,
      totalBeds: 98,
      items: [
        { name: '谷都民宿', rooms: 6, beds: 8, contact: '郑土祥', phone: '13175749627' },
        { name: '春田花间民宿（谷口咖啡）', rooms: 5, beds: 6, contact: '胡志仙', phone: '13505709801' },
        { name: '山涧民宿', rooms: 6, beds: 8, contact: '郑卸树', phone: '15355702262' },
        { name: '艺谷山居民宿', rooms: 5, beds: 6, contact: '郑龙刚', phone: '15158774368' },
        { name: '青年入乡基地', rooms: 35, beds: 70, contact: '王劲', phone: '18967008999' },
      ],
    },
    restaurants: {
      totalCount: 1,
      items: [{ name: '稻来山房·叶叔厨房', contact: '叶佳明', phone: '13906707618' }],
    },
    labor: {
      idleLaborCount: 15,
      craftsmanCount: 6,
      skills: [
        { skill: '木工', count: 2 },
        { skill: '泥瓦匠', count: 4 },
      ],
    },
    linkedCultureVillageIds: ['V11', 'V12'],
    linkedExtraArchiveIds: ['A09', 'A26', 'A36', 'A37'],
    cultureLinkNote: '旧志与乡野口述中的“谷口”涵盖外宅、云头一带，此处为你一并关联外宅、云头与谷口片区故事。',
  },
  {
    id: 'guanxicun',
    name: '关溪村',
    pinyin: 'Guanxicun',
    hotspot: { left: 38.2, top: 56.3 },
    posterSrc: '/jiuhua-map/figs/关溪村.jpg',
    locationNote: '九华乡西北山区',
    distanceKm: 3,
    areaSqKm: 7.2,
    groupsCount: 12,
    households: 345,
    totalPopulation: 914,
    residentPopulation: 623,
    dominantIndustry: '经济作物种植、休闲康养产业',
    highlights: ['关溪口水库', '房车露营基地', '大考山', '“七月七”民俗节'],
    summary:
      '关溪村位于九华乡西北山区，距乡政府 3 公里，村域面积 7.2 平方公里，下辖 12 个村民小组，现有农户 345 户、总人口 914 人，常住人口 623 人。村集体经济以经济作物种植、休闲康养产业为主导产业，特色资源为关溪口水库、房车露营基地、大考山、“七月七”民俗节等，公共服务设施齐全。',
    land: {
      totalMu: 150,
      categoryLabel: '耕地 150 亩',
      plots: [
        { name: '地块一', areaMu: 120 },
        { name: '地块二', areaMu: 30 },
      ],
    },
    idleHouses: { count: 7, totalAreaSqm: 1200 },
    homestays: {
      totalCount: 2,
      totalRooms: 48,
      totalBeds: 50,
      items: [
        { name: '关西山房', contact: '苜苜', phone: '13282077051' },
        { name: '吴善炳民居', contact: '吴善炳', phone: '13732503627' },
      ],
    },
    labor: {
      idleLaborCount: 48,
      craftsmanCount: 30,
      skills: [
        { skill: '木工', count: 10 },
        { skill: '泥瓦匠', count: 20 },
      ],
    },
    linkedCultureVillageIds: ['V05'],
  },
  {
    id: 'shangqingcun',
    name: '上清村',
    pinyin: 'Shangqingcun',
    hotspot: { left: 54.7, top: 67.0 },
    posterSrc: '/jiuhua-map/figs/上清村.jpg',
    locationNote: '九华乡中部',
    distanceKm: 0.5,
    groupsCount: 8,
    households: 315,
    totalPopulation: 1007,
    residentPopulation: 780,
    dominantIndustry: '农业种植与物业服务',
    highlights: ['省级“红色根脉强基”示范村', '420亩连片可用耕地', '灵鹫小院'],
    summary:
      '上清村位于九华乡中部，距乡政府 0.5 公里，下辖 8 个村民小组，现有农户 315 户、总人口 1007 人，常住人口 780 人。村集体经济以农业种植和物业服务为主导产业，基层治理优异，是省级“红色根脉强基”示范村，基础设施较为完善。',
    land: {
      totalMu: 420,
      categoryLabel: '耕地 420 亩',
      plots: [
        { name: '地块一', areaMu: 210 },
        { name: '地块二', areaMu: 180 },
        { name: '地块三', areaMu: 30 },
      ],
    },
    idleHouses: { count: 17, totalAreaSqm: 6600 },
    homestays: {
      totalCount: 1,
      totalRooms: 5,
      totalBeds: 8,
      items: [{ name: '灵鹫小院', rooms: 5, beds: 8, contact: '方景景', phone: '15067027195' }],
    },
    restaurants: {
      totalCount: 2,
      items: [
        { name: '灵鹫小院', contact: '方景景', phone: '15067027195' },
        { name: '清潭土菜馆', contact: '吴钢', phone: '18857046833' },
      ],
    },
    labor: {
      idleLaborCount: 35,
      craftsmanCount: 12,
      skills: [
        { skill: '木工', count: 4 },
        { skill: '泥瓦匠', count: 7 },
        { skill: '竹编', count: 1 },
      ],
    },
    linkedCultureVillageIds: [],
  },
  {
    id: 'muercun',
    name: '沐二村',
    pinyin: 'Muercun',
    hotspot: { left: 58.0, top: 70.1 },
    posterSrc: '/jiuhua-map/figs/沐二村.jpg',
    locationNote: '九华乡集镇片',
    distanceKm: 0.5,
    areaSqKm: 1.09,
    groupsCount: 8,
    households: 180,
    totalPopulation: 678,
    residentPopulation: 546,
    dominantIndustry: '水稻、油菜种植',
    highlights: ['田野风光', '沐尘古韵'],
    summary:
      '沐二村位于九华乡集镇片，距乡政府 0.5 公里，村域面积 1.09 平方公里，下辖 8 个村民小组，现有农户 180 户、总人口 678 人，常住人口 546 人。村集体经济以水稻、油菜种植为主导产业，特色资源为田野风光，具有优良的治理基础，公共服务设施齐全。',
    idleHouses: { count: 4, totalAreaSqm: 500 },
    homestays: {
      totalCount: 2,
      totalRooms: 25,
      totalBeds: 37,
      items: [
        { name: '一方亚舍', rooms: 5, beds: 5, contact: '杨晨晨', phone: '13505701788' },
        { name: '十园润泽民宿', rooms: 20, beds: 32, contact: '方金水', phone: '13511402276' },
      ],
    },
    restaurants: {
      totalCount: 1,
      items: [{ name: '小鲫鱼饭店', contact: '舒凯强', phone: '13515703705' }],
    },
    labor: {
      idleLaborCount: 28,
      craftsmanCount: 10,
      skills: [
        { skill: '木工', count: 6 },
        { skill: '泥瓦匠', count: 4 },
      ],
    },
    linkedCultureVillageIds: ['V16'],
  },
  {
    id: 'shangpucun',
    name: '上铺村',
    pinyin: 'Shangpucun',
    hotspot: { left: 42.0, top: 71.3 },
    posterSrc: '/jiuhua-map/figs/上铺村.jpg',
    locationNote: '九华乡西南方位',
    distanceKm: 2,
    areaSqKm: 2.5,
    groupsCount: 9,
    households: 214,
    totalPopulation: 762,
    residentPopulation: 710,
    dominantIndustry: '水稻、油菜种植与乡村运动青创',
    highlights: ['“上铺”模式改革典型案例', '青创基地', '射箭馆', '越野车基地与赛道'],
    summary:
      '上铺村位于九华乡西南方位，距乡政府 2 公里，村域面积 2.5 平方公里，下辖 9 个村民小组，现有农户 214 户、总人口 762 人，常住人口 710 人。创新“上铺”模式，入选浙江省强村富民乡村集成改革典型案例。运动基因深厚，域内青创基地、射箭馆、越野车基地、越野车赛道集聚。',
    land: {
      totalMu: 20,
      categoryLabel: '耕地 20 亩',
      plots: [{ name: '可用耕地', areaMu: 20 }],
    },
    restaurants: {
      totalCount: 1,
      items: [{ name: '闲云饭店', contact: '江雪财', phone: '13705702432' }],
    },
    labor: {
      idleLaborCount: 20,
      craftsmanCount: 11,
      skills: [
        { skill: '木工', count: 1 },
        { skill: '泥瓦匠', count: 7 },
      ],
    },
    linkedCultureVillageIds: [],
  },
  {
    id: 'muyicun',
    name: '沐一村',
    pinyin: 'Muyicun',
    hotspot: { left: 57.3, top: 77.7 },
    posterSrc: '/jiuhua-map/figs/沐一村.jpg',
    locationNote: '九华乡集镇，乡政府所在地',
    distanceKm: 0,
    areaSqKm: 1.35,
    groupsCount: 6,
    households: 283,
    totalPopulation: 773,
    residentPopulation: 580,
    dominantIndustry: '水稻、油菜种植',
    highlights: ['九华乡政府所在地', '集镇生活配套完善'],
    summary:
      '沐一村位于九华乡集镇，乡政府所在地，村域面积 1.35 平方公里，下辖 6 个村民小组，现有农户 283 户、总人口 773 人，常住人口 580 人。村内交通便利，山林、耕地、水系资源禀赋良好，集体经济以水稻、油菜种植为主导产业，公共服务设施齐全。',
    idleHouses: { count: 25, totalAreaSqm: 2000 },
    homestays: {
      totalCount: 1,
      totalRooms: 4,
      totalBeds: 6,
      items: [{ name: '无悔民宿', rooms: 4, beds: 6, contact: '方剑', phone: '15372729158' }],
    },
    restaurants: {
      totalCount: 3,
      items: [
        { name: '百味饭店' },
        { name: '开心饭店' },
        { name: '实惠饭店' },
      ],
    },
    labor: {
      idleLaborCount: 45,
      craftsmanCount: 13,
      skills: [
        { skill: '木工', count: 3 },
        { skill: '泥瓦匠', count: 7 },
        { skill: '竹编', count: 3 },
      ],
    },
    linkedCultureVillageIds: ['V15'],
  },
  {
    id: 'jiuhuacun',
    name: '九华村',
    pinyin: 'Jiuhuacun',
    hotspot: { left: 49.2, top: 78.7 },
    posterSrc: '/jiuhua-map/figs/九华村.jpg',
    locationNote: '九华乡南部，集镇全区，九华乡南门户',
    distanceKm: 0.5,
    areaSqKm: 2.5,
    groupsCount: 16,
    households: 676,
    totalPopulation: 1758,
    residentPopulation: 1100,
    dominantIndustry: '生态农业种植',
    highlights: ['九华乡南门户', '古村落风光', '休闲康养'],
    summary:
      '九华村位于九华乡南部，集镇全区是九华乡的南门户，距乡政府 0.5 公里，村域面积 2.5 平方公里，下辖 16 个村民小组，现有农户 676 户、总人口 1758 人，常住人口 1100 人。村集体经济以生态农业种植为主导产业，特色资源为古村落风光、休闲康养，基础设施较为完善。',
    land: {
      totalMu: 30,
      categoryLabel: '耕地 30 亩',
      plots: [
        { name: '地块一', areaMu: 5 },
        { name: '地块二', areaMu: 25 },
      ],
    },
    idleHouses: { count: 35, totalAreaSqm: 2800 },
    homestays: {
      totalCount: 2,
      totalRooms: 15,
      totalBeds: 21,
      items: [
        { name: '沐辰民宿', rooms: 12, beds: 14, contact: '郑进峰', phone: '13505706589' },
        { name: '探春阁民宿', rooms: 3, beds: 7, contact: '祝毓杰', phone: '18758984956' },
      ],
    },
    restaurants: {
      totalCount: 3,
      items: [],
      note: '村内共有 3 家农家乐（具体门店信息待补充）',
    },
    labor: {
      idleLaborCount: 20,
      craftsmanCount: 16,
      skills: [
        { skill: '木工', count: 6 },
        { skill: '泥瓦匠', count: 10 },
      ],
    },
    linkedCultureVillageIds: ['V13'],
  },
];

export type ResourceFilterCategory =
  | 'all'
  | 'homestay'
  | 'restaurant'
  | 'idleHouse'
  | 'land'
  | 'craftsman';

export const RESOURCE_FILTER_OPTIONS: { key: ResourceFilterCategory; label: string }[] = [
  { key: 'all', label: '全部村庄' },
  { key: 'homestay', label: '有民宿' },
  { key: 'restaurant', label: '有农家乐' },
  { key: 'idleHouse', label: '有闲置农房' },
  { key: 'land', label: '有可用土地' },
  { key: 'craftsman', label: '有本地工匠' },
];

export function findResourceVillageById(id: string | null | undefined): VillageResourceRecord | undefined {
  if (!id) return undefined;
  return VILLAGE_RESOURCES.find((v) => v.id === id);
}

export function findResourceVillageByCultureVillageId(
  cultureVillageId: string | null | undefined,
): VillageResourceRecord | undefined {
  if (!cultureVillageId) return undefined;
  return VILLAGE_RESOURCES.find((v) => v.linkedCultureVillageIds.includes(cultureVillageId));
}

export function filterResourceVillages(
  category: ResourceFilterCategory,
  query: string,
): VillageResourceRecord[] {
  const q = query.trim().toLocaleLowerCase();
  return VILLAGE_RESOURCES.filter((v) => {
    if (category === 'homestay' && !(v.homestays && v.homestays.totalCount > 0)) return false;
    if (category === 'restaurant' && !(v.restaurants && v.restaurants.totalCount > 0)) return false;
    if (category === 'idleHouse' && !(v.idleHouses && v.idleHouses.count > 0)) return false;
    if (category === 'land' && !(v.land && v.land.totalMu > 0)) return false;
    if (category === 'craftsman' && !(v.labor.craftsmanCount > 0)) return false;

    if (!q) return true;
    const searchable = [
      v.name,
      v.pinyin,
      v.locationNote,
      v.dominantIndustry,
      v.summary,
      ...v.highlights,
      ...(v.homestays?.items.flatMap((h) => [h.name, h.contact || '', h.phone || '']) || []),
      ...(v.restaurants?.items.flatMap((r) => [r.name, r.contact || '', r.phone || '']) || []),
      ...v.labor.skills.map((s) => s.skill),
      v.land?.categoryLabel || '',
      v.cultureLinkNote || '',
    ]
      .join(' ')
      .toLocaleLowerCase();
    return searchable.includes(q);
  });
}

export function getResourceOverviewTotals() {
  return VILLAGE_RESOURCES.reduce(
    (acc, v) => {
      acc.villages += 1;
      acc.homestays += v.homestays?.totalCount || 0;
      acc.homestayBeds += v.homestays?.totalBeds || 0;
      acc.restaurants += v.restaurants?.totalCount || 0;
      acc.idleHouses += v.idleHouses?.count || 0;
      acc.idleHouseSqm += v.idleHouses?.totalAreaSqm || 0;
      acc.landMu += v.land?.totalMu || 0;
      acc.craftsmen += v.labor.craftsmanCount || 0;
      return acc;
    },
    {
      villages: 0,
      homestays: 0,
      homestayBeds: 0,
      restaurants: 0,
      idleHouses: 0,
      idleHouseSqm: 0,
      landMu: 0,
      craftsmen: 0,
    },
  );
}
