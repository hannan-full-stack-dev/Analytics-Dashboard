import { generateOrders, generateCustomers } from '../src/api/mock/generateData.js';
import * as fs from 'fs/promises';
import * as path from 'path';

async function main() {
  const orders = generateOrders(1000);
  const customers = generateCustomers(200);

  await fs.mkdir(path.join(process.cwd(), 'src', 'api', 'mock'), { recursive: true });
  await fs.writeFile(path.join(process.cwd(), 'src', 'api', 'mock', 'orders.json'), JSON.stringify(orders));
  await fs.writeFile(path.join(process.cwd(), 'src', 'api', 'mock', 'customers.json'), JSON.stringify(customers));
  console.log('Generated:', orders.length, 'orders,', customers.length, 'customers');
}

main();