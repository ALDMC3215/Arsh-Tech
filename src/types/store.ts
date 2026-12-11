export type CategoryId = 'digital' | 'gold' | 'building' | 'home' | 'care';

export type SortOrder = 'featured' | 'low' | 'high' | 'credit';

export type PaymentMethod = 'cash' | 'credit';

export type InfoTopic = 'about' | 'support' | 'shipping' | 'rules' | 'social';

export type AccountTab = 'orders' | 'credit' | 'profile';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortName: string;
  note: string;
  sampleRange: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  spec: string;
  highlights: readonly string[];
  description: string;
  category: CategoryId;
  image: string;
  price: number;
  credit: boolean;
  available: boolean;
  offer?: boolean;
  offerLabel?: string;
}

export type CartMap = Record<string, number>;

export interface CartLine {
  product: Product;
  quantity: number;
}

export interface CreditPlan {
  cashPrice: number;
  depositRate: number;
  deposit: number;
  financedPrincipal: number;
  installment: number;
  months: number;
  total: number;
  difference: number;
  lenderName: string;
}

export interface CartCreditSummary {
  eligible: boolean;
  cashTotal: number;
  plan: CreditPlan;
  ineligibleProducts: Product[];
}

export interface AddressItem {
  id: string;
  label: string;
  city: string;
  line: string;
  postalCode: string;
}

export interface UserProfile {
  phone: string;
  name: string;
  email: string;
  addresses: AddressItem[];
  selectedAddressId: string;
}

export interface OrderItemSummary {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  creditEligible: boolean;
}

export interface InstallmentRow {
  number: number;
  dueLabel: string;
  amount: number;
  status: 'pending-demo';
}

export interface Order {
  id: number;
  createdAtLabel: string;
  method: PaymentMethod;
  products: OrderItemSummary[];
  cashTotal: number;
  total: number;
  plan: CreditPlan;
  address: AddressItem;
  statusLabel: string;
  trackingCode: string;
  invoiceNumber: string;
  schedule: InstallmentRow[];
}

export interface SellerApplication {
  id: string;
  storeName: string;
  phone: string;
  category: CategoryId;
  city: string;
  monthlyVolume: string;
  createdAtLabel: string;
}

export type AuthDestination = 'account' | 'checkout';

export type RouteView =
  | { type: 'home' }
  | { type: 'catalog'; category?: CategoryId; query?: string; creditOnly?: boolean; offersOnly?: boolean; availableOnly?: boolean; sort?: SortOrder }
  | { type: 'not-found' }
  | { type: 'product'; productId: string }
  | { type: 'compare' }
  | { type: 'cart' }
  | { type: 'login'; destination: AuthDestination; phone?: string }
  | { type: 'otp'; destination: AuthDestination; phone: string }
  | { type: 'checkout' }
  | { type: 'success'; orderId: number }
  | { type: 'account'; tab?: AccountTab; orderId?: number }
  | { type: 'guide' }
  | { type: 'seller' }
  | { type: 'seller-success'; applicationId: string }
  | { type: 'info'; topic: InfoTopic };
