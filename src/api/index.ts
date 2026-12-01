// Mock data generator exports
export {
  generateOrders,
  generateCustomers,
  mockProducts,
  getDailyRevenue,
  getCategoryData,
  getStatusData,
  getDivisionData,
  getTopCustomers,
} from './mock/generateData.js';

const MOCK_DELAY = 300; // ms network delay simulation

async function delay(ms = MOCK_DELAY): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ---- Orders API ----

export interface OrdersResponse {
  data: import('../types/index.js').Order[];
  meta: { page: number; perPage: number; total: number; totalPages: number };
}

export async function getOrders(
  filters?: { status?: string; search?: string; division?: string },
  page = 1,
  pageSize = 50
): Promise<OrdersResponse> {
  await delay();

  const { generateOrders } = await import('./mock/generateData.js');
  const allOrders = generateOrders(1000);

  let filtered = allOrders;

  if (filters?.status) {
    filtered = filtered.filter(o => o.status === filters.status);
  }

  if (filters?.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      o =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q)
    );
  }

  if (filters?.division) {
    filtered = filtered.filter(o => o.division === filters.division);
  }

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const orders = filtered.slice(start, start + pageSize);

  return {
    data: orders,
    meta: {
      page,
      perPage: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function getOrder(orderId: string): Promise<import('../types/index.js').Order | null> {
  await delay();

  const { generateOrders } = await import('./mock/generateData.js');
  const allOrders = generateOrders(1000);
  return allOrders.find(o => o.id === orderId) || null;
}

// ---- Dashboard Stats API ----

export async function getDashboardStats(
  dateRange?: { from: Date; to: Date }
) {
  await delay();

  const {
    generateOrders,
    getDailyRevenue,
    getCategoryData,
    getStatusData,
    getDivisionData,
    getTopCustomers,
  } = await import('./mock/generateData.js');

  const orders = generateOrders(1000);

  let filteredOrders = orders;
  if (dateRange) {
    filteredOrders = orders.filter(
      o => o.createdAt >= dateRange.from && o.createdAt <= dateRange.to
    );
  }

  const currentTotal = filteredOrders.reduce((sum, o) => sum + o.total, 0);
  const prevCount = Math.floor(filteredOrders.length * 0.8);
  const prevTotal = filteredOrders.slice(prevCount).reduce((sum, o) => sum + o.total, 0);

  return {
    revenue: {
      value: currentTotal,
      change: {
        value: currentTotal - prevTotal,
        percentage: ((currentTotal - prevTotal) / prevTotal) * 100,
      },
    },
    orders: {
      value: filteredOrders.length,
      change: {
        value: filteredOrders.length - prevCount,
        percentage: ((filteredOrders.length - prevCount) / prevCount) * 100,
      },
    },
    customers: {
      value: [...new Set(filteredOrders.map(o => o.customer.id))].length,
      change: { value: 42, percentage: 8.5 },
    },
    conversionRate: {
      value: 3.2,
      change: { value: 0.4, percentage: 14.3 },
    },
    charts: {
      dailyRevenue: Array.from(getDailyRevenue(filteredOrders, 30).entries())
        .map(([date, revenue]) => ({ date, revenue }))
        .reverse(),
      categoryBreakdown: getCategoryData(filteredOrders),
      orderStatusDistribution: getStatusData(filteredOrders),
      divisionBreakdown: getDivisionData(filteredOrders),
    },
    topCustomers: getTopCustomers(filteredOrders, 10),
  };
}

// ---- Customers API ----

export interface CustomersResponse {
  data: import('../types/index.js').Customer[];
  meta: { page: number; perPage: number; total: number; totalPages: number };
}

export async function getCustomers(
  page = 1,
  pageSize = 50
): Promise<CustomersResponse> {
  await delay();

  const { generateCustomers } = await import('./mock/generateData.js');
  const allCustomers = generateCustomers(200);

  const total = allCustomers.length;
  const start = (page - 1) * pageSize;
  const customers = allCustomers.slice(start, start + pageSize);

  return {
    data: customers,
    meta: {
      page,
      perPage: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function getCustomer(
  customerId: string
): Promise<import('../types/index.js').Customer | null> {
  await delay();

  const { generateCustomers } = await import('./mock/generateData.js');
  const allCustomers = generateCustomers(200);
  return allCustomers.find(c => c.id === customerId) || null;
}

export async function getCustomerGrowthChartData(days = 30) {
  await delay();

  const { generateOrders, generateCustomers } = await import('./mock/generateData.js');
  const orders = generateOrders(1000);
  const customers = generateCustomers(200);

  const chartData: { date: string; newCustomers: number; returningCustomers: number }[] = [];

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - days + i);
    const dateStr = date.toISOString().split('T')[0];

    const newCount = customers.filter(
      c => c.createdAt.toISOString().split('T')[0] === dateStr
    ).length;

    const existingIds = new Set(
      customers.filter(c => c.createdAt < date).map(c => c.id)
    );
    const ordersOnDate = orders.filter(
      o => o.createdAt.toISOString().split('T')[0] === dateStr
    );
    const returningCount = ordersOnDate.filter(o => existingIds.has(o.customer.id)).length;

    chartData.push({ date: dateStr, newCustomers: newCount, returningCustomers: returningCount });
  }

  return chartData;
}