export const COLORS = {
  green: '#159a83',
  greenLight: '#72c7a8',
  blue: '#4c88a5',
  navy: '#173e52',
  amber: '#d6a14a',
  red: '#d56d64',
  gray: '#a4b2b7',
}

export const constructionRows = [
  { id: 'C-01', category: '围护结构', item: '地下连续墙', unit: 'm³', quantity: 12840, material: 12680.24, machinery: 925.60, source: 'CLCD 2023' },
  { id: 'C-02', category: '主体结构', item: '钢筋混凝土主体', unit: 'm³', quantity: 28650, material: 15320.60, machinery: 842.36, source: 'GB/T 51366' },
  { id: 'C-03', category: '土方工程', item: '基坑开挖与回填', unit: 'm³', quantity: 76320, material: 6842.30, machinery: 1265.40, source: '施工定额' },
  { id: 'C-04', category: '防水工程', item: '结构防水与止水', unit: 'm²', quantity: 18960, material: 4215.60, machinery: 362.80, source: 'CLCD 2023' },
  { id: 'C-05', category: '装饰装修', item: '站厅站台装饰', unit: 'm²', quantity: 16579.34, material: 5220.45, machinery: 428.60, source: 'Ecoinvent 3.3' },
  { id: 'C-06', category: '机电预留', item: '机电预留预埋', unit: '项', quantity: 1, material: 3786.50, machinery: 645.89, source: '工程清单' },
].map(row => ({ ...row, total: row.material + row.machinery }))

export const factorRows = [
  { name: '区域电网 CO₂ 排放因子', value: '0.742', unit: 'kgCO₂/kWh', year: '2020', source: '生态环境部区域电网因子', quality: 'A' },
  { name: '普通硅酸盐水泥', value: '0.735', unit: 'kgCO₂e/kg', year: '2023', source: 'CLCD', quality: 'A' },
  { name: '热轧带肋钢筋', value: '2.340', unit: 'kgCO₂e/kg', year: '2023', source: 'CLCD / Ecoinvent', quality: 'B' },
  { name: '商品混凝土 C30', value: '0.286', unit: 'kgCO₂e/kg', year: '2023', source: 'GB/T 51366', quality: 'A' },
  { name: '柴油（施工机械）', value: '3.095', unit: 'kgCO₂e/L', year: '2022', source: 'IPCC AR5', quality: 'A' },
]

export const technologies = [
  { id: 'geothermal', name: '浅层地热能利用', short: '浅层地热', category: '车站能源', rate: 7, reduction: 181.40, investment: 420, saving: 36.8, description: '利用地埋管换热系统替代部分传统冷热源，降低车站空调全年能耗。', color: '#159a83' },
  { id: 'plant', name: '高效制冷机房', short: '高效机房', category: '通风空调', rate: 10, reduction: 259.10, investment: 680, saving: 58.4, description: '通过主机群控、水泵变频与输配系统优化，提升制冷站综合能效。', color: '#4c88a5' },
  { id: 'traction', name: '列车牵引节能', short: '牵引节能', category: '列车运行', rate: 15, reduction: 205.56, investment: 350, saving: 49.3, description: '优化速度曲线与停站时分，减少区间牵引能耗并兼顾服务质量。', color: '#d6a14a' },
  { id: 'regen', name: '再生制动能量回收', short: '再生制动', category: '列车运行', rate: 12, reduction: 126.80, investment: 510, saving: 31.6, description: '配置能馈装置并协调相邻列车运行，提升制动能量回馈利用率。', color: '#7a91ba' },
  { id: 'lighting', name: '智能照明控制', short: '智能照明', category: '车站动力', rate: 18, reduction: 94.60, investment: 180, saving: 24.1, description: '基于客流密度、列车到发与天然采光分区调节照明功率。', color: '#72c7a8' },
]

export const historyData = {
  years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
  emissions: [17.59, 21.10, 25.83, 26.46, 30.87, 34.56, 42.69, 49.66, 51.75],
  efficiency: [3.43, 3.09, 2.74, 3.02, 2.97, 2.12, 2.28, 1.59, 2.17],
  gdpIndex: [100, 108.4, 118.2, 127.6, 137.5, 140.8, 153.7, 166.2, 181.5],
  gridFactor: [0.742, 0.712, 0.685, 0.655, 0.624, 0.581, 0.556, 0.528, 0.503],
}

export const regionalFactors = [
  { name: '华北', value: 0.6361 },
  { name: '东北', value: 0.5122 },
  { name: '华东', value: 0.5500 },
  { name: '华中', value: 0.5271 },
  { name: '西北', value: 0.5543 },
  { name: '南方', value: 0.4042 },
  { name: '西南', value: 0.2472 },
]

export const stationRanking = [
  { name: '两路口', value: 0.128 },
  { name: '牛角沱', value: 0.142 },
  { name: '观音桥', value: 0.153 },
  { name: '红旗河沟', value: 0.168 },
  { name: '重庆北站', value: 0.184 },
  { name: '江北机场', value: 0.197 },
]

export const scenarioComparison = [
  { id: 'A', name: '基准情景', total: 182091.84, annual: 0, cost: 0, reduction: 0, operation: 71.15, description: '维持既有设备与运行方案' },
  { id: 'B', name: '协同减排情景', total: 149788.84, annual: 646.06, cost: 1450, reduction: 17.74, operation: 64.56, description: '浅层地热 + 高效机房 + 牵引节能' },
  { id: 'C', name: '深度低碳情景', total: 136548.60, annual: 867.06, cost: 1960, reduction: 25.01, operation: 61.42, description: '协同方案叠加再生制动与智能照明' },
]

export const reportSections = [
  { id: 'boundary', name: '核算边界与方法学', detail: 'LCA 五阶段、50 年运营期、数据来源与不确定度' },
  { id: 'inventory', name: '活动数据与因子清单', detail: '工程量、能耗、材料与区域电网排放因子' },
  { id: 'lifecycle', name: '全生命周期核算结果', detail: '阶段构成、单位强度与文献案例对标' },
  { id: 'scenario', name: '减排情景与技术经济性', detail: '技术组合、年减碳量、投资与回收期' },
  { id: 'optimization', name: '列车运行优化建议', detail: '发车间隔、目标权重与敏感性分析' },
]

export const formatNumber = (value, digits = 2) => Number(value).toLocaleString('zh-CN', {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
})
