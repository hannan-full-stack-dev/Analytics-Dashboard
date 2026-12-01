import { Product, Customer, Order } from '../src/types/index.js';

const CATEGORIES = ['Electronics', 'Clothing', 'Home & Garden', 'Sports', 'Books', 'Beauty'];
const STATUS: Order['status'][] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const DIVISIONS = ['Dhaka', 'Chittagong', 'Khulna', 'Rajshahi', 'Barishal', 'Rangpur', 'Sylhet'];
const REGIONS = ['Central', 'Northern', 'Southern', 'Eastern', 'Western'];
const SEGMENTS: Customer['segment'][] = ['whale', 'dolphin', 'seal', 'bass'];

const NAMES = [
  'Ahmed', 'Fatima', 'Karim', 'Salma', 'Rahim', 'Nusrat', 'Kabir', 'Rokeya',
  'Jabbar', 'Hasina', 'Rashid', 'Farida', 'Bilal', 'Moyeen', 'Nasrin', 'Shanto'
];

export const mockProducts: Product[] = CATEGORIES.map((category, i) => ({
  id: `prod_${i + 1}`,
  name: `${category} - Premium Series`,
  category,
  price: Math.floor(Math.random() * 5000) + 500,
}));

function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function formatCurrency(amount: number): string {
  return `৳${amount.toLocaleString('en-BD')}`;
}

function generateOrderNumber(): string {
  const prefix = ['ORD', 'INV', 'TRX'][randomInt(0, 2)];
  const year = new Date().getFullYear();
  const random = randomInt(1000, 9999).toString().padStart(4, '0');
  return `${prefix}-${year}-${random}`;
}

function generateCustomer(randomSeed?: number): Customer {
  const name = `${randomItem(NAMES)} ${randomItem(NAMES)}`;
  const totalSpent = randomInt(5000, 500000);
  const segment = totalSpent > 100000 ? 'whale' : totalSpent > 20000 ? 'dolphin' : totalSpent > 10000 ? 'seal' : 'bass';
  const yearAgo = new Date();
  yearAgo.setFullYear(yearAgo.getFullYear() - randomInt(1, 5));

  return {
    id: `cust_${generateOrderNumber()}`,
    name,
    email: `${name.toLowerCase().replace(/\s/g, '.')}@example.com`,
    phone: `+8801${randomInt(30, 99)}${randomInt(1000, 9999)}`,
    createdAt: randomDate(yearAgo, new Date()),
    totalSpent,
    orderCount: randomInt(5, 50),
    region: randomItem(REGIONS),
    segment,
  };
}

export function generateCustomers(count: number = 200): Customer[] {
  return Array.from({ length: count }, (_, i) => generateCustomer(i));
}

function generateOrderItems(productCount: number = 5, product?: Product): OrderItem[] {
  const itemCount = randomInt(1, productCount);
  const items: OrderItem[] = [];
  const selectedProducts = product ? [product] : mockProducts;

  for (let i = 0; i < itemCount; i++) {
    const product = randomItem(selectedProducts);
    const quantity = randomInt(1, 10);
    const basePrice = product.price;
    const price = basePrice * randomInt(90, 110) / 100;
    const subtotal = price * quantity;

    items.push({
      productId: product.id,
      quantity,
      price,
      subtotal,
    });
  }

  return items;
}

function generateOrder(customer: Customer, seed?: number): Order {
  const orderNumber = generateOrderNumber();
  const status = randomInt(1, 100) > 95 ? 'cancelled' : randomItem(['pending', 'processing', 'shipped', 'delivered'] as const);
  const createdAt = randomDate(new Date('2025-01-01'), new Date());
  const items = generateOrderItems(8);
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  return {
    id: seed ? `ord_${seed}` : generateOrderNumber(),
    orderNumber,
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
    },
    items,
    status,
    total,
    currency: 'BDT',
    createdAt,
    updatedAt: randomDate(createdAt, new Date()),
    division: randomItem(DIVISIONS),
  };
}

export function generateOrders(count: number = 1000, customer?: Customer): Order[] {
  const customers = customer ? [customer] : generateCustomers(Math.ceil(count / 10));
  const orders: Order[] = [];

  for (let i = 0; i < count; i++) {
    orders.push(generateOrder(randomItem(customers), i));
  }

  // Sort by date descending
  return orders.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function generateRecentOrders(count: number = 50): Order[] {
  return generateOrders(count).slice(0, count);
}

// Helper for getting daily revenue data
export function getDailyRevenue(orders: Order[], days: number = 30): Map<string, number> {
  const revenueMap = new Map<string, number>();

  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - days + i);
    const dateStr = date.toISOString().split('T')[0];
    revenueMap.set(dateStr, 0);
  }

  orders.forEach((order) => {
    const dateStr = order.createdAt.toISOString().split('T')[0];
    const current = revenueMap.get(dateStr) || 0;
    revenueMap.set(dateStr, current + order.total);
  });

  return revenueMap;
}

// Helper for category breakdown
export function getCategoryData(orders: Order[]): CategoryData[] {
  const categoryMap = new Map<string, number>();

  orders.forEach((order) => {
    order.items.forEach((item) => {
      const product = mockProducts.find(p => p.id === item.productId);
      if (product) {
        const current = categoryMap.get(product.category) || 0;
        categoryMap.set(product.category, current + item.subtotal);
      }
    });
  });

  return Array.from(categoryMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

// Helper for status breakdown
export function getStatusData(orders: Order[]): OrderStatusData[] {
  const statusMap = new Map<Order['status'], number>();

  STATUS.forEach(status => statusMap.set(status, 0));
  orders.forEach((order) => {
    const current = statusMap.get(order.status) || 0;
    statusMap.set(order.status, current + 1);
  });

  return Array.from(statusMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

// Helper for division breakdown
export function getDivisionData(orders: Order[]): DivisionData[] {
  const divisionMap = new Map<string, number>();

  orders.forEach((order) => {
    const current = divisionMap.get(order.division) || 0;
    divisionMap.set(order.division, current + 1);
  });

  return Array.from(divisionMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

// Helper for top customers
export function getTopCustomers(orders: Order[], count: number = 10): CustomerStats[] {
  const customerStats = new Map<string, CustomerStats>();

  orders.forEach((order) => {
    const customer = order.customer;
    const existing = customerStats.get(customer.id);

    if (existing) {
      existing.totalSpent += order.total;
      existing.orderCount += 1;
    } else {
      customerStats.set(customer.id, {
        id: customer.id,
        name: customer.name,
        totalSpent: order.total,
        orderCount: 1,
      });
    }
  });

  return Array.from(customerStats.values())
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, count);
}

// Main export for running as script
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('Generating mock data...');

  const orderCount = 1000;
  const customerCount = 200;

  const orders = generateOrders(orderCount);
  const customers = generateCustomers(customerCount);

  console.log(`Generated ${orders.length} orders`);
  console.log(`Generated ${customers.length} customers`);
  console.log(`Generated ${mockProducts.length} products`);

  // Save to files
  const fs = await import('fs/promises');
  const path = await import('path');

  const dataDir = path.join(process.cwd(), 'src', 'api', 'mock');
  await fs.mkdir(dataDir, { recursive: true });

  await fs.writeFile(
    path.join(dataDir, 'orders.json'),
    JSON.stringify(orders, null, 2)
  );

  await fs.writeFile(
    path.join(dataDir, 'customers.json'),
    JSON.stringify(customers, null, 2)
  );

  await fs.writeFile(
    path.join(dataDir, 'products.json'),
    JSON.stringify(mockProducts, null, 2)
  );

  console.log(`Saved mock data to ${dataDir}`);
}