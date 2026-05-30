/**
 * RooydadPro Types Definitions
 */

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  status: 'active' | 'inactive';
}

export interface Service {
  id: string;
  customerId: string;
  type: 'domain' | 'server' | 'ssl';
  name: string;
  provider: string;
  cost: number; // Cost in Tomans / USD
  price: number; // Charge to Customer
  registrationDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  renewalStatus: 'paid' | 'unpaid' | 'pending' | 'suspended';
}

export interface GatewayConfig {
  smsUrl: string;
  smsApiKey: string;
  smsSender: string;
  smsPattern: string;
  baleToken: string;
  baleChatId: string;
}

export interface ReminderLog {
  id: string;
  serviceId: string;
  serviceName: string;
  customerName: string;
  channel: 'sms' | 'bale';
  status: 'sent' | 'failed';
  sentAt: string;
  message: string;
}
