// Data Types
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: Date;
  totalSpent: number;
  orderCount: number;
  region: string;
  segment: 'whale' | 'dolphin' | 'seal' | 'bass';
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: {
    id: string;
    name: string;
    email: string;
  };
  items: OrderItem[];
  status: OrderStatus;
  total: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
  paymentMethod?: string;
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  division: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  meta?: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

// Dashboard Stats Types
export interface DashboardStats {
  revenue: {
    value: number;
    change: {
      value: number;
      percentage: number;
    };
  };
  orders: {
    value: number;
    change: {
      value: number;
      percentage: number;
    };
  };
  customers: {
    value: number;
    change: {
      value: number;
      percentage: number;
    };
  };
  conversionRate: {
    value: number;
    change: {
      value: number;
      percentage: number;
    };
  };
}

// Chart Data Types
export interface DailyRevenueData {
  date: string;
  revenue: number;
}

export interface CategoryData {
  name: string;
  value: number;
}

export interface OrderStatusData {
  name: string;
  value: number;
}

export interface DivisionData {
  name: string;
  value: number;
}

export interface CustomerStats {
  id: string;
  name: string;
  totalSpent: number;
  orderCount: number;
}

// Filter Types
export interface OrderFilters {
  status?: OrderStatus;
  startDate?: Date;
  endDate?: Date;
  search?: string;
  division?: string;
}

export interface DateRange {
  from: Date;
  to: Date;
}

// Theme
export type Theme = 'light' | 'dark';

export interface Settings {
  theme: Theme;
  language: 'en' | 'bn';
  dateFormat: string;
}