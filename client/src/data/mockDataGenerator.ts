/**
 * Bravo Market Analytics - Mock Data Generator
 * Generates realistic Azerbaijani retail data for all dashboard modules
 */

// ============ SEED & UTILITY ============
let seed = 42;
function seededRandom() {
  seed = (seed * 16807 + 0) % 2147483647;
  return (seed - 1) / 2147483646;
}

function randomInt(min: number, max: number) {
  return Math.floor(seededRandom() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals = 2) {
  return parseFloat((seededRandom() * (max - min) + min).toFixed(decimals));
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(seededRandom() * arr.length)];
}

function pickWeighted<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = seededRandom() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function powerLaw(min: number, max: number, alpha = 2): number {
  const u = seededRandom();
  return Math.floor(min + (max - min) * Math.pow(u, alpha));
}

function gaussianRandom(mean: number, std: number): number {
  let u = 0, v = 0;
  while (u === 0) u = seededRandom();
  while (v === 0) v = seededRandom();
  return mean + std * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

// ============ AZERBAIJANI NAMES ============
const maleNames = [
  'Əli', 'Rəşad', 'Vüsal', 'Tural', 'Elvin', 'Orxan', 'Rəvan', 'Kamran',
  'Fərid', 'Nihad', 'Cavid', 'Murad', 'Samir', 'Elnur', 'Ruslan', 'Anar',
  'Ceyhun', 'İlkin', 'Namiq', 'Rauf', 'Elşən', 'Fuad', 'Ramil', 'Zaur',
  'Xəyal', 'Natiq', 'Bəhruz', 'Elçin', 'Aqil', 'Kənan', 'Pərviz', 'Şahin',
  'Toğrul', 'Vasif', 'Yusif', 'Ziya', 'Arif', 'Babək', 'Dəyanət', 'Emil',
  'Fariz', 'Gündüz', 'Hikmət', 'İsmayıl', 'Jalə', 'Kamal', 'Ləman', 'Məmməd'
];

const femaleNames = [
  'Aysel', 'Leyla', 'Nigar', 'Səbinə', 'Günel', 'Nərmin', 'Aytən', 'Fidan',
  'Ülviyyə', 'Xəyalə', 'Könül', 'Lalə', 'Mehriban', 'Nuray', 'Pərvin', 'Rəna',
  'Samirə', 'Türkan', 'Vəfa', 'Zərifə', 'Aygün', 'Bənövşə', 'Cəmilə', 'Dilarə',
  'Elnara', 'Fatimə', 'Gülnarə', 'Həcər', 'İlahə', 'Jalə', 'Kəmalə', 'Lamiyə',
  'Mətanət', 'Nailə', 'Ofelya', 'Pakizə', 'Qəmər', 'Röya', 'Sevda', 'Tamara'
];

const surnames = [
  'Əliyev', 'Həsənov', 'Hüseynov', 'Məmmədov', 'Quliyev', 'Babayev', 'Rəhimov',
  'İsmayılov', 'Nəsirov', 'Əhmədov', 'Mustafayev', 'Kərimov', 'Abbasov', 'Cəfərov',
  'Sultanov', 'Rzayev', 'Bayramov', 'Əsgərov', 'Mirzəyev', 'Sadıqov', 'Tağıyev',
  'Vəliyev', 'Yusifov', 'Zamanov', 'Orucov', 'Paşayev', 'Şirinov', 'Novruzov'
];

// ============ PRODUCTS ============
interface ProductDef {
  category: string;
  categoryAz: string;
  items: { name: string; minPrice: number; maxPrice: number; minCost: number; maxCost: number }[];
}

const productDefs: ProductDef[] = [
  {
    category: 'Dairy', categoryAz: 'Süd məhsulları',
    items: [
      { name: 'Süd (1L)', minPrice: 1.2, maxPrice: 2.5, minCost: 0.8, maxCost: 1.8 },
      { name: 'Pendir (200q)', minPrice: 2.0, maxPrice: 5.0, minCost: 1.2, maxCost: 3.5 },
      { name: 'Qatıq (500ml)', minPrice: 1.0, maxPrice: 2.0, minCost: 0.6, maxCost: 1.4 },
      { name: 'Kefir (1L)', minPrice: 1.5, maxPrice: 3.0, minCost: 0.9, maxCost: 2.0 },
      { name: 'Yağ (200q)', minPrice: 2.5, maxPrice: 6.0, minCost: 1.5, maxCost: 4.0 },
      { name: 'Qaymaq (200q)', minPrice: 1.8, maxPrice: 3.5, minCost: 1.0, maxCost: 2.5 },
      { name: 'Süzme (300q)', minPrice: 2.0, maxPrice: 4.0, minCost: 1.2, maxCost: 2.8 },
      { name: 'Ayran (500ml)', minPrice: 0.8, maxPrice: 1.5, minCost: 0.4, maxCost: 1.0 },
    ]
  },
  {
    category: 'Bakery', categoryAz: 'Çörək və unlu məmulatlar',
    items: [
      { name: 'Çörək', minPrice: 0.5, maxPrice: 1.0, minCost: 0.3, maxCost: 0.7 },
      { name: 'Lavaş', minPrice: 0.8, maxPrice: 1.5, minCost: 0.4, maxCost: 1.0 },
      { name: 'Tort', minPrice: 8.0, maxPrice: 25.0, minCost: 5.0, maxCost: 18.0 },
      { name: 'Baton', minPrice: 0.6, maxPrice: 1.2, minCost: 0.3, maxCost: 0.8 },
      { name: 'Simit', minPrice: 0.5, maxPrice: 1.0, minCost: 0.2, maxCost: 0.6 },
      { name: 'Piroq', minPrice: 1.0, maxPrice: 3.0, minCost: 0.5, maxCost: 2.0 },
      { name: 'Kəklik çörəyi', minPrice: 1.5, maxPrice: 3.0, minCost: 0.8, maxCost: 2.0 },
    ]
  },
  {
    category: 'Meat & Fish', categoryAz: 'Ət və balıq',
    items: [
      { name: 'Mal əti (1kq)', minPrice: 12.0, maxPrice: 22.0, minCost: 8.0, maxCost: 16.0 },
      { name: 'Toyuq (1kq)', minPrice: 5.0, maxPrice: 9.0, minCost: 3.5, maxCost: 6.5 },
      { name: 'Balıq (1kq)', minPrice: 8.0, maxPrice: 18.0, minCost: 5.0, maxCost: 13.0 },
      { name: 'Qoyun əti (1kq)', minPrice: 14.0, maxPrice: 25.0, minCost: 9.0, maxCost: 18.0 },
      { name: 'Kolbasa (500q)', minPrice: 4.0, maxPrice: 10.0, minCost: 2.5, maxCost: 7.0 },
      { name: 'Sosis (400q)', minPrice: 3.0, maxPrice: 7.0, minCost: 1.8, maxCost: 5.0 },
      { name: 'Quş əti (1kq)', minPrice: 6.0, maxPrice: 12.0, minCost: 4.0, maxCost: 8.5 },
    ]
  },
  {
    category: 'Fruits & Vegetables', categoryAz: 'Meyvə-tərəvəz',
    items: [
      { name: 'Alma (1kq)', minPrice: 1.5, maxPrice: 4.0, minCost: 0.8, maxCost: 2.5 },
      { name: 'Pomidor (1kq)', minPrice: 1.0, maxPrice: 3.5, minCost: 0.5, maxCost: 2.0 },
      { name: 'Xiyar (1kq)', minPrice: 0.8, maxPrice: 2.5, minCost: 0.4, maxCost: 1.5 },
      { name: 'Kartof (1kq)', minPrice: 0.5, maxPrice: 1.5, minCost: 0.3, maxCost: 0.9 },
      { name: 'Soğan (1kq)', minPrice: 0.5, maxPrice: 1.5, minCost: 0.2, maxCost: 0.8 },
      { name: 'Banan (1kq)', minPrice: 1.5, maxPrice: 3.0, minCost: 0.8, maxCost: 2.0 },
      { name: 'Portağal (1kq)', minPrice: 2.0, maxPrice: 4.0, minCost: 1.0, maxCost: 2.5 },
      { name: 'Limon (1kq)', minPrice: 1.5, maxPrice: 3.5, minCost: 0.8, maxCost: 2.0 },
      { name: 'Badımcan (1kq)', minPrice: 1.0, maxPrice: 3.0, minCost: 0.5, maxCost: 1.8 },
      { name: 'Bibər (1kq)', minPrice: 1.5, maxPrice: 4.0, minCost: 0.7, maxCost: 2.5 },
    ]
  },
  {
    category: 'Beverages', categoryAz: 'İçkilər',
    items: [
      { name: 'Su (1.5L)', minPrice: 0.5, maxPrice: 1.0, minCost: 0.2, maxCost: 0.6 },
      { name: 'Çay (100q)', minPrice: 2.0, maxPrice: 6.0, minCost: 1.0, maxCost: 4.0 },
      { name: 'Qəhvə (200q)', minPrice: 5.0, maxPrice: 15.0, minCost: 3.0, maxCost: 10.0 },
      { name: 'Coca-Cola (1L)', minPrice: 1.5, maxPrice: 2.5, minCost: 0.8, maxCost: 1.5 },
      { name: 'Fanta (1L)', minPrice: 1.5, maxPrice: 2.5, minCost: 0.8, maxCost: 1.5 },
      { name: 'Sprite (1L)', minPrice: 1.5, maxPrice: 2.5, minCost: 0.8, maxCost: 1.5 },
      { name: 'Meyvə suyu (1L)', minPrice: 2.0, maxPrice: 4.0, minCost: 1.0, maxCost: 2.5 },
      { name: 'Mineral su (0.5L)', minPrice: 0.5, maxPrice: 1.0, minCost: 0.2, maxCost: 0.5 },
    ]
  },
  {
    category: 'Confectionery', categoryAz: 'Qənnadı',
    items: [
      { name: 'Şokolad (100q)', minPrice: 2.0, maxPrice: 6.0, minCost: 1.0, maxCost: 4.0 },
      { name: 'Konfet (200q)', minPrice: 3.0, maxPrice: 8.0, minCost: 1.5, maxCost: 5.0 },
      { name: 'Peçenye (300q)', minPrice: 2.0, maxPrice: 5.0, minCost: 1.0, maxCost: 3.0 },
      { name: 'Vafli (200q)', minPrice: 1.5, maxPrice: 4.0, minCost: 0.8, maxCost: 2.5 },
      { name: 'Halva (300q)', minPrice: 2.5, maxPrice: 5.0, minCost: 1.2, maxCost: 3.0 },
      { name: 'Marmelad (200q)', minPrice: 2.0, maxPrice: 4.0, minCost: 1.0, maxCost: 2.5 },
    ]
  },
  {
    category: 'Cleaning', categoryAz: 'Təmizlik',
    items: [
      { name: 'Yuyucu toz (1kq)', minPrice: 5.0, maxPrice: 12.0, minCost: 3.0, maxCost: 8.0 },
      { name: 'Qabyuyan (500ml)', minPrice: 2.0, maxPrice: 5.0, minCost: 1.0, maxCost: 3.0 },
      { name: 'Ağardıcı (1L)', minPrice: 1.5, maxPrice: 3.5, minCost: 0.8, maxCost: 2.0 },
      { name: 'Yumşaldıcı (1L)', minPrice: 3.0, maxPrice: 7.0, minCost: 1.5, maxCost: 4.5 },
      { name: 'Cam təmizləyici', minPrice: 2.0, maxPrice: 4.0, minCost: 1.0, maxCost: 2.5 },
    ]
  },
  {
    category: 'Personal Care', categoryAz: 'Şəxsi qulluq',
    items: [
      { name: 'Sabun (100q)', minPrice: 0.8, maxPrice: 3.0, minCost: 0.3, maxCost: 1.8 },
      { name: 'Şampun (400ml)', minPrice: 3.0, maxPrice: 10.0, minCost: 1.5, maxCost: 6.0 },
      { name: 'Diş pastası', minPrice: 2.0, maxPrice: 6.0, minCost: 1.0, maxCost: 3.5 },
      { name: 'Duş geli (400ml)', minPrice: 3.0, maxPrice: 8.0, minCost: 1.5, maxCost: 5.0 },
      { name: 'Deodorant', minPrice: 3.0, maxPrice: 8.0, minCost: 1.5, maxCost: 5.0 },
      { name: 'Krem (50ml)', minPrice: 4.0, maxPrice: 15.0, minCost: 2.0, maxCost: 9.0 },
    ]
  },
  {
    category: 'Grains & Pasta', categoryAz: 'Dənli məhsullar',
    items: [
      { name: 'Düyü (1kq)', minPrice: 2.0, maxPrice: 5.0, minCost: 1.0, maxCost: 3.0 },
      { name: 'Makaron (500q)', minPrice: 1.0, maxPrice: 3.0, minCost: 0.5, maxCost: 1.8 },
      { name: 'Un (2kq)', minPrice: 1.5, maxPrice: 3.5, minCost: 0.8, maxCost: 2.0 },
      { name: 'Yarma (1kq)', minPrice: 1.5, maxPrice: 3.0, minCost: 0.8, maxCost: 1.8 },
      { name: 'Ovs yulafı (500q)', minPrice: 2.0, maxPrice: 4.0, minCost: 1.0, maxCost: 2.5 },
    ]
  },
  {
    category: 'Snacks', categoryAz: 'Qəlyanaltılar',
    items: [
      { name: 'Çips (150q)', minPrice: 1.5, maxPrice: 4.0, minCost: 0.7, maxCost: 2.5 },
      { name: 'Qoz-fındıq (200q)', minPrice: 4.0, maxPrice: 12.0, minCost: 2.0, maxCost: 8.0 },
      { name: 'Kraker (200q)', minPrice: 1.0, maxPrice: 3.0, minCost: 0.5, maxCost: 1.8 },
      { name: 'Popcorn (100q)', minPrice: 1.0, maxPrice: 2.5, minCost: 0.4, maxCost: 1.5 },
    ]
  }
];

const suppliers = [
  'Azərsüd MMC', 'Bakı Çörək', 'Mil-Ət', 'AzərMeyvə', 'Xəzər İçki',
  'Şirin Dünya', 'Təmiz Ev', 'Gözəllik Plus', 'Taxıl-Azər', 'Lezzet Snacks',
  'Atena Süd', 'Quba Meyvə', 'Lənkəran Çay', 'Şəki Halva', 'Naxçıvan Bal'
];

// ============ BRANCHES ============
export interface Branch {
  id: string;
  name: string;
  address: string;
  manager: string;
  openingDate: string;
  sqMeters: number;
  lat: number;
  lng: number;
}

export const branches: Branch[] = [
  { id: 'B001', name: 'Nizami', address: 'Nizami küç. 45, Bakı', manager: 'Rəşad Əliyev', openingDate: '2019-03-15', sqMeters: 2400, lat: 40.3793, lng: 49.8493 },
  { id: 'B002', name: 'Yasamal', address: 'Ş.Bədəlbəyli küç. 12, Bakı', manager: 'Leyla Həsənova', openingDate: '2020-01-20', sqMeters: 1800, lat: 40.3889, lng: 49.8265 },
  { id: 'B003', name: 'Nəsimi', address: 'R.Behbudov küç. 78, Bakı', manager: 'Orxan Məmmədov', openingDate: '2020-06-10', sqMeters: 2100, lat: 40.3953, lng: 49.8671 },
  { id: 'B004', name: 'Xətai', address: 'Babək pr. 23, Bakı', manager: 'Günel Quliyeva', openingDate: '2021-02-28', sqMeters: 3200, lat: 40.3716, lng: 49.8953 },
  { id: 'B005', name: 'Səbail', address: 'Neftçilər pr. 95, Bakı', manager: 'Tural Babayev', openingDate: '2021-09-01', sqMeters: 2800, lat: 40.3631, lng: 49.8372 },
];

// ============ GENERATE PRODUCTS ============
export interface Product {
  id: string;
  name: string;
  category: string;
  categoryAz: string;
  price: number;
  cost: number;
  margin: number;
  supplier: string;
  elasticity: number;
  seasonality: number[];
}

function generateProducts(): Product[] {
  const products: Product[] = [];
  let id = 1;

  for (const def of productDefs) {
    for (const item of def.items) {
      // Create 2-4 variants per item
      const variants = randomInt(2, 4);
      for (let v = 0; v < variants; v++) {
        const price = randomFloat(item.minPrice, item.maxPrice);
        const cost = randomFloat(item.minCost, item.maxCost);
        const margin = parseFloat(((price - cost) / price * 100).toFixed(1));
        const elasticity = randomFloat(-3.0, -0.2);
        // Seasonal pattern: 12 months, 1.0 = normal
        const seasonality = Array.from({ length: 12 }, () => randomFloat(0.6, 1.5));

        products.push({
          id: `P${String(id).padStart(3, '0')}`,
          name: v === 0 ? item.name : `${item.name} (${pick(['Premium', 'Ekonom', 'Yerli', 'İdxal'])})`,
          category: def.category,
          categoryAz: def.categoryAz,
          price,
          cost,
          margin,
          supplier: pick(suppliers),
          elasticity,
          seasonality,
        });
        id++;
      }
    }
  }

  // Trim or pad to ~300
  while (products.length > 300) products.pop();
  return products;
}

// ============ GENERATE CUSTOMERS ============
export interface Customer {
  id: string;
  name: string;
  gender: 'M' | 'F';
  age: number;
  registrationDate: string;
  totalSpent: number;
  visitCount: number;
  lastVisit: string;
  avgBasketSize: number;
  preferredBranch: string;
  channel: string;
}

function generateCustomers(): Customer[] {
  const customers: Customer[] = [];
  const channels = ['Mağaza', 'Onlayn', 'Reklam', 'Tövsiyə', 'Sosial media'];
  const channelWeights = [40, 20, 15, 15, 10];
  const baseDate = new Date('2024-01-01');

  for (let i = 0; i < 1200; i++) {
    const gender = seededRandom() > 0.48 ? 'F' : 'M' as 'M' | 'F';
    const firstName = gender === 'M' ? pick(maleNames) : pick(femaleNames);
    const lastName = pick(surnames) + (gender === 'F' ? 'a' : '');
    const regDate = addDays(baseDate, -randomInt(0, 730));
    const totalSpent = powerLaw(50, 15000, 1.5);
    const visitCount = Math.max(1, Math.floor(totalSpent / randomFloat(15, 60)));
    const lastVisit = addDays(new Date('2025-12-15'), -powerLaw(0, 180, 1.8));

    customers.push({
      id: `C${String(i + 1).padStart(4, '0')}`,
      name: `${firstName} ${lastName}`,
      gender,
      age: randomInt(18, 72),
      registrationDate: formatDate(regDate),
      totalSpent,
      visitCount,
      lastVisit: formatDate(lastVisit),
      avgBasketSize: parseFloat((totalSpent / visitCount).toFixed(2)),
      preferredBranch: pick(branches).id,
      channel: pickWeighted(channels, channelWeights),
    });
  }
  return customers;
}

// ============ GENERATE EMPLOYEES ============
export interface Employee {
  id: string;
  name: string;
  role: string;
  roleAz: string;
  branch: string;
  hireDate: string;
  scanSpeed: number;
  accuracy: number;
  customerRating: number;
  voidRate: number;
  avgTransactionTime: number;
  salesPerHour: number;
}

const roles = [
  { role: 'Cashier', roleAz: 'Kassir', count: 25 },
  { role: 'Sales', roleAz: 'Satıcı', count: 12 },
  { role: 'Manager', roleAz: 'Müdir', count: 5 },
  { role: 'Warehouse', roleAz: 'Anbar', count: 8 },
];

function generateEmployees(): Employee[] {
  const employees: Employee[] = [];
  let id = 1;

  for (const r of roles) {
    for (let i = 0; i < r.count; i++) {
      const gender = seededRandom() > 0.5 ? 'M' : 'F';
      const firstName = gender === 'M' ? pick(maleNames) : pick(femaleNames);
      const lastName = pick(surnames) + (gender === 'F' ? 'a' : '');

      employees.push({
        id: `E${String(id).padStart(3, '0')}`,
        name: `${firstName} ${lastName}`,
        role: r.role,
        roleAz: r.roleAz,
        branch: pick(branches).id,
        hireDate: formatDate(addDays(new Date('2024-01-01'), -randomInt(30, 1200))),
        scanSpeed: randomFloat(15, 35),
        accuracy: randomFloat(95, 99.9),
        customerRating: randomFloat(3.0, 5.0, 1),
        voidRate: randomFloat(0.1, 4.0),
        avgTransactionTime: randomFloat(45, 180),
        salesPerHour: randomFloat(8, 25),
      });
      id++;
    }
  }
  return employees;
}

// ============ GENERATE TRANSACTIONS ============
export interface Transaction {
  id: string;
  customerId: string;
  products: { productId: string; quantity: number; price: number }[];
  total: number;
  date: string;
  time: string;
  branch: string;
  cashierId: string;
  paymentMethod: string;
}

function generateTransactions(customers: Customer[], products: Product[], employees: Employee[]): Transaction[] {
  const transactions: Transaction[] = [];
  const cashiers = employees.filter(e => e.role === 'Cashier');
  const paymentMethods = ['Nağd', 'Kart', 'Kart', 'Kart', 'Mobil ödəniş'];
  const baseDate = new Date('2025-01-01');

  for (let i = 0; i < 15000; i++) {
    const customer = pick(customers);
    const branch = pick(branches);
    const dayOffset = randomInt(0, 364);
    const date = addDays(baseDate, dayOffset);

    // More transactions on weekends
    const dayOfWeek = date.getDay();
    if ((dayOfWeek === 0 || dayOfWeek === 6) && seededRandom() < 0.3) continue;

    // Peak hours: 17:00-20:00
    let hour: number;
    const hourRand = seededRandom();
    if (hourRand < 0.35) hour = randomInt(17, 20);
    else if (hourRand < 0.6) hour = randomInt(12, 16);
    else if (hourRand < 0.8) hour = randomInt(9, 11);
    else hour = randomInt(8, 21);

    const minute = randomInt(0, 59);
    const itemCount = randomInt(1, 12);
    const items: { productId: string; quantity: number; price: number }[] = [];
    let total = 0;

    for (let j = 0; j < itemCount; j++) {
      const product = pick(products);
      const qty = randomInt(1, 3);
      const price = product.price * qty;
      items.push({ productId: product.id, quantity: qty, price: parseFloat(price.toFixed(2)) });
      total += price;
    }

    transactions.push({
      id: `T${String(i + 1).padStart(5, '0')}`,
      customerId: customer.id,
      products: items,
      total: parseFloat(total.toFixed(2)),
      date: formatDate(date),
      time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      branch: branch.id,
      cashierId: pick(cashiers).id,
      paymentMethod: pick(paymentMethods),
    });
  }

  return transactions.sort((a, b) => a.date.localeCompare(b.date));
}

// ============ GENERATE STOCK-OUT EVENTS ============
export interface StockOutEvent {
  id: string;
  productId: string;
  productName: string;
  branch: string;
  branchName: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  lostSales: number;
  category: string;
  dayOfWeek: number;
  hour: number;
  rootCause: string;
}

const rootCauses = [
  'Təchizatçı gecikməsi',
  'Gözlənilməz tələb artımı',
  'Anbar xətası',
  'Nəqliyyat problemi',
  'Sifarişin unudulması',
  'Mövsümi tələb',
  'Bayram tələbi',
  'Keyfiyyət problemi',
];

function generateStockOuts(products: Product[]): StockOutEvent[] {
  const events: StockOutEvent[] = [];
  const baseDate = new Date('2025-11-01');

  for (let i = 0; i < 500; i++) {
    const product = pick(products);
    const branch = pick(branches);
    const dayOffset = randomInt(0, 44);
    const date = addDays(baseDate, dayOffset);
    const hour = randomInt(8, 20);
    const duration = randomFloat(1, 24);
    const lostSales = randomFloat(20, 800);

    events.push({
      id: `SO${String(i + 1).padStart(3, '0')}`,
      productId: product.id,
      productName: product.name,
      branch: branch.id,
      branchName: branch.name,
      startTime: `${formatDate(date)} ${String(hour).padStart(2, '0')}:00`,
      endTime: `${formatDate(addDays(date, Math.floor(duration / 24)))} ${String((hour + Math.floor(duration)) % 24).padStart(2, '0')}:00`,
      durationHours: parseFloat(duration.toFixed(1)),
      lostSales: parseFloat(lostSales.toFixed(2)),
      category: product.categoryAz,
      dayOfWeek: date.getDay(),
      hour,
      rootCause: pick(rootCauses),
    });
  }

  return events;
}

// ============ COMPUTED DATA ============

// RFM Segmentation
export interface RFMCustomer extends Customer {
  recency: number;
  frequency: number;
  monetary: number;
  rScore: number;
  fScore: number;
  mScore: number;
  segment: string;
  segmentAz: string;
}

function computeRFM(customers: Customer[]): RFMCustomer[] {
  const now = new Date('2025-12-15');
  return customers.map(c => {
    const recency = Math.floor((now.getTime() - new Date(c.lastVisit).getTime()) / (1000 * 60 * 60 * 24));
    const frequency = c.visitCount;
    const monetary = c.totalSpent;

    const rScore = recency <= 14 ? 5 : recency <= 30 ? 4 : recency <= 60 ? 3 : recency <= 120 ? 2 : 1;
    const fScore = frequency >= 40 ? 5 : frequency >= 20 ? 4 : frequency >= 10 ? 3 : frequency >= 4 ? 2 : 1;
    const mScore = monetary >= 5000 ? 5 : monetary >= 2000 ? 4 : monetary >= 800 ? 3 : monetary >= 200 ? 2 : 1;

    let segment = 'Hibernating';
    let segmentAz = 'Yuxuda';
    const rfm = rScore * 100 + fScore * 10 + mScore;

    if (rScore >= 4 && fScore >= 4 && mScore >= 4) { segment = 'Champions'; segmentAz = 'Çempionlar'; }
    else if (rScore >= 3 && fScore >= 3 && mScore >= 3) { segment = 'Loyal'; segmentAz = 'Sadiq'; }
    else if (rScore >= 4 && fScore >= 2 && mScore >= 2) { segment = 'Potential Loyalists'; segmentAz = 'Potensial sadiq'; }
    else if (rScore >= 4 && fScore <= 2) { segment = 'New Customers'; segmentAz = 'Yeni müştərilər'; }
    else if (rScore >= 3 && fScore >= 1 && mScore >= 1) { segment = 'Promising'; segmentAz = 'Perspektivli'; }
    else if (rScore >= 2 && fScore >= 2 && mScore >= 2) { segment = 'Need Attention'; segmentAz = 'Diqqət lazım'; }
    else if (rScore <= 2 && fScore >= 3) { segment = 'At Risk'; segmentAz = 'Risk altında'; }
    else { segment = 'Hibernating'; segmentAz = 'Yuxuda'; }

    return { ...c, recency, frequency, monetary, rScore, fScore, mScore, segment, segmentAz };
  });
}

// CLV Calculation
export interface CLVCustomer extends RFMCustomer {
  clv: number;
  clvBracket: string;
}

function computeCLV(rfmCustomers: RFMCustomer[]): CLVCustomer[] {
  return rfmCustomers.map(c => {
    const avgOrderValue = c.totalSpent / Math.max(c.visitCount, 1);
    const purchaseFreq = c.visitCount / 24; // per month over 24 months
    const lifespan = c.segment === 'Champions' ? 60 : c.segment === 'Loyal' ? 48 : c.segment === 'At Risk' ? 12 : 24;
    const clv = parseFloat((avgOrderValue * purchaseFreq * lifespan).toFixed(2));

    let clvBracket = '0-500';
    if (clv >= 5000) clvBracket = '5000+';
    else if (clv >= 2000) clvBracket = '2000-5000';
    else if (clv >= 1000) clvBracket = '1000-2000';
    else if (clv >= 500) clvBracket = '500-1000';

    return { ...c, clv, clvBracket };
  });
}

// Basket Analysis
export interface BasketPair {
  product1: string;
  product2: string;
  product1Name: string;
  product2Name: string;
  support: number;
  confidence: number;
  lift: number;
  count: number;
}

function computeBasketPairs(transactions: Transaction[], products: Product[]): BasketPair[] {
  const productMap = new Map(products.map(p => [p.id, p]));
  const pairCounts = new Map<string, number>();
  const productCounts = new Map<string, number>();
  const total = transactions.length;

  for (const t of transactions) {
    const pids = [...new Set(t.products.map(p => p.productId))];
    for (const pid of pids) {
      productCounts.set(pid, (productCounts.get(pid) || 0) + 1);
    }
    for (let i = 0; i < pids.length; i++) {
      for (let j = i + 1; j < pids.length; j++) {
        const key = [pids[i], pids[j]].sort().join('|');
        pairCounts.set(key, (pairCounts.get(key) || 0) + 1);
      }
    }
  }

  const pairs: BasketPair[] = [];
  for (const [key, count] of pairCounts) {
    if (count < 20) continue;
    const [p1, p2] = key.split('|');
    const p1Count = productCounts.get(p1) || 1;
    const p2Count = productCounts.get(p2) || 1;
    const support = count / total;
    const confidence = count / p1Count;
    const lift = confidence / (p2Count / total);

    pairs.push({
      product1: p1,
      product2: p2,
      product1Name: productMap.get(p1)?.name || p1,
      product2Name: productMap.get(p2)?.name || p2,
      support: parseFloat(support.toFixed(4)),
      confidence: parseFloat(confidence.toFixed(4)),
      lift: parseFloat(lift.toFixed(2)),
      count,
    });
  }

  return pairs.sort((a, b) => b.lift - a.lift).slice(0, 50);
}

// Cohort Analysis
export interface CohortData {
  cohort: string;
  month: number;
  customers: number;
  retained: number;
  retentionRate: number;
  revenue: number;
}

function computeCohorts(customers: Customer[], transactions: Transaction[]): CohortData[] {
  const cohorts: CohortData[] = [];
  const cohortMonths = ['2024-01', '2024-04', '2024-07', '2024-10', '2025-01', '2025-04', '2025-07', '2025-10'];

  for (const cohortMonth of cohortMonths) {
    const cohortCustomers = customers.filter(c => c.registrationDate.startsWith(cohortMonth.substring(0, 7)));
    const initialCount = cohortCustomers.length || randomInt(40, 120);

    for (let m = 0; m < 8; m++) {
      const retentionRate = Math.max(5, 100 * Math.pow(0.78, m) + randomFloat(-5, 5));
      const retained = Math.floor(initialCount * retentionRate / 100);
      const revenue = retained * randomFloat(25, 80);

      cohorts.push({
        cohort: cohortMonth,
        month: m,
        customers: initialCount,
        retained,
        retentionRate: parseFloat(retentionRate.toFixed(1)),
        revenue: parseFloat(revenue.toFixed(2)),
      });
    }
  }
  return cohorts;
}

// Substitution Analysis
export interface SubstitutionPair {
  originalId: string;
  originalName: string;
  substituteId: string;
  substituteName: string;
  substitutionRate: number;
  leaveEmptyRate: number;
  category: string;
  revenueImpact: number;
  isCritical: boolean;
}

function computeSubstitutions(products: Product[]): SubstitutionPair[] {
  const subs: SubstitutionPair[] = [];
  const categoryProducts = new Map<string, Product[]>();

  for (const p of products) {
    const list = categoryProducts.get(p.category) || [];
    list.push(p);
    categoryProducts.set(p.category, list);
  }

  for (const [cat, prods] of categoryProducts) {
    for (let i = 0; i < Math.min(prods.length, 5); i++) {
      for (let j = i + 1; j < Math.min(prods.length, 5); j++) {
        const subRate = randomFloat(15, 65);
        const leaveEmpty = randomFloat(10, 40);
        subs.push({
          originalId: prods[i].id,
          originalName: prods[i].name,
          substituteId: prods[j].id,
          substituteName: prods[j].name,
          substitutionRate: subRate,
          leaveEmptyRate: leaveEmpty,
          category: prods[i].categoryAz,
          revenueImpact: randomFloat(-500, 200),
          isCritical: subRate > 50 || leaveEmpty > 30,
        });
      }
    }
  }
  return subs.slice(0, 80);
}

// ============ MAIN EXPORT ============
export interface DashboardData {
  products: Product[];
  customers: Customer[];
  employees: Employee[];
  transactions: Transaction[];
  stockOuts: StockOutEvent[];
  rfmCustomers: RFMCustomer[];
  clvCustomers: CLVCustomer[];
  basketPairs: BasketPair[];
  cohorts: CohortData[];
  substitutions: SubstitutionPair[];
  branches: Branch[];
}

let cachedData: DashboardData | null = null;

export function generateAllData(): DashboardData {
  if (cachedData) return cachedData;

  seed = 42; // Reset seed for consistency
  const products = generateProducts();
  const customers = generateCustomers();
  const employees = generateEmployees();
  const transactions = generateTransactions(customers, products, employees);
  const stockOuts = generateStockOuts(products);
  const rfmCustomers = computeRFM(customers);
  const clvCustomers = computeCLV(rfmCustomers);
  const basketPairs = computeBasketPairs(transactions, products);
  const cohorts = computeCohorts(customers, transactions);
  const substitutions = computeSubstitutions(products);

  cachedData = {
    products,
    customers,
    employees,
    transactions,
    stockOuts,
    rfmCustomers,
    clvCustomers,
    basketPairs,
    cohorts,
    substitutions,
    branches,
  };

  return cachedData;
}

// ============ REAL-TIME HELPERS ============
export function generateLiveTransaction(data: DashboardData): Transaction {
  const customer = pick(data.customers);
  const branch = pick(data.branches);
  const itemCount = randomInt(1, 8);
  const items: { productId: string; quantity: number; price: number }[] = [];
  let total = 0;

  for (let j = 0; j < itemCount; j++) {
    const product = pick(data.products);
    const qty = randomInt(1, 3);
    const price = product.price * qty;
    items.push({ productId: product.id, quantity: qty, price: parseFloat(price.toFixed(2)) });
    total += price;
  }

  const now = new Date();
  return {
    id: `TL${Date.now()}${Math.random().toString(36).slice(2, 7)}`,
    customerId: customer.id,
    products: items,
    total: parseFloat(total.toFixed(2)),
    date: formatDate(now),
    time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    branch: branch.id,
    cashierId: pick(data.employees.filter(e => e.role === 'Cashier')).id,
    paymentMethod: pick(['Nağd', 'Kart', 'Kart', 'Mobil ödəniş']),
  };
}

export function generateAlert(data: DashboardData): { message: string; type: 'warning' | 'success' | 'info'; time: string } {
  const alerts = [
    { message: `${pick(data.products).name} tükəndi - ${pick(data.branches).name} filialı`, type: 'warning' as const },
    { message: `Yüksək satış - ${pick(data.branches).name} filialı`, type: 'success' as const },
    { message: `Yeni müştəri qeydiyyatı - ${pick(data.customers).name}`, type: 'info' as const },
    { message: `Stok xəbərdarlığı: ${pick(data.products).name} az qalıb`, type: 'warning' as const },
    { message: `${pick(data.branches).name} - gündəlik hədəf aşıldı!`, type: 'success' as const },
    { message: `Kassada növbə - ${pick(data.branches).name} filialı`, type: 'warning' as const },
    { message: `Premium müştəri alış-verişi: ${randomFloat(50, 500).toFixed(2)} ₼`, type: 'info' as const },
  ];

  const alert = pick(alerts);
  return {
    ...alert,
    time: new Date().toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

// Format AZN
export function formatAZN(amount: number): string {
  return new Intl.NumberFormat('az-AZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount) + ' ₼';
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('az-AZ').format(num);
}
