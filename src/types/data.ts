export interface Order {
  orderNo: string;
  productOrderNo: string;
  orderMessage: string;
  shippingMethod: string;
  courier: string;
  trackingNo: string;
  orderStatus: string;
  orderDate: Date | null;
  paymentDate: Date | null;
  preparedDate: Date | null;
  shippedDate: Date | null;
  deliveredDate: Date | null;
  confirmedDate: Date | null;
  purchaseCount: number;
  buyerId: string;
  buyerName: string;
  receiverName: string;
  productNo: string;
  itemNo: string;
  productName: string;
  productNameNormalized: string;
  optionInfo: string;
  optionItemNo: string;
  quantity: number;
  productPrice: number;
  productDiscount: number;
  optionPrice: number;
  coupon: number;
  point: number;
  totalOrderAmount: number;
  extraShippingFee: number;
  buyerPhone: string;
  receiverPhone: string;
  address: string;
  zipCode: string;
  deliveryMessage: string;
  paymentMethod: string;
}

export interface Settlement {
  settlementMonth: string; // "YYYY-MM"
  settlementAmount: number;
  salesAmount: number;
  couponShareAmount: number;
  feeTotal: number;
  receiptRate: number; // %
  couponShareRate: number; // %
  feeRate: number; // %
}

export interface UnitPrice {
  productName: string;
  category: string;
  output: number;
  material: string;
  casting: number;
  craft: number;
  plating: number;
  parts: number;
  package: number;
  productionCost: number;
  finalProductionCost: number;
  recommendedPrice: number;
  consumerPrice: number;
  priceRaw: string;
  marginRate: number;
}

export interface SheetsResponse {
  orders: Order[];
  settlements: Settlement[];
  unitPrices: UnitPrice[];
  lastUpdated: string;
}

export interface SheetsErrorResponse {
  error: string;
}
