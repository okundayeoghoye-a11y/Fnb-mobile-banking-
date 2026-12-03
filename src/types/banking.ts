export type CurrencyCode = 'ZAR' | 'USD' | 'GBP';

export type AccountType = 'cheque' | 'savings' | 'credit' | 'ewallet';

export type TransactionCategory =
  | 'Groceries'
  | 'Shopping'
  | 'Subscriptions'
  | 'Dining'
  | 'Utilities'
  | 'Transport'
  | 'Transfers'
  | 'Salary'
  | 'Prepaid'
  | 'eWallet'
  | 'Rewards';

export type MerchantGroup = 'Groceries' | 'Shopping' | 'Streaming' | 'Bills';

export interface PayMerchant {
  id: string;
  name: string;
  group: MerchantGroup;
  category: TransactionCategory;
  subtitle: string;
  defaultReference: string;
  suggestedAmountZar: number;
  identifierLabel: string;
  defaultIdentifier: string;
  instantEbucksRate?: string;
}

export type NavTab = 'accounts' | 'transact' | 'cards' | 'rewards' | 'more';

export type TransactMode = 'pay' | 'transfer' | 'ewallet' | 'buy' | 'payshap';

export interface BankAccount {
  id: string;
  name: string;
  shortName: string;
  type: AccountType;
  accountNumber: string;
  maskedNumber: string;
  branchCode: string;
  swiftCode: string;
  balance: number;
  availableBalance: number;
  creditLimit?: number;
  interestRate?: string;
  accentColor: string;
  holderName: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  title: string;
  subtitle: string;
  category: TransactionCategory;
  amount: number; // positive = inflow, negative = outflow
  dateISO: string;
  displayDate: string;
  displayTime: string;
  reference: string;
  status: 'Settled' | 'Pending';
  cardLast4?: string;
  merchantId?: string;
  merchantCity?: string;
  tokenCode?: string; // for eWallet PIN or prepaid electricity token
}

export interface Beneficiary {
  id: string;
  name: string;
  bankName: string;
  accountNumber: string;
  branchCode: string;
  defaultReference: string;
  lastPaidDate?: string;
  isOwnOrFrequent?: boolean;
}

export interface BankCard {
  id: string;
  accountId: string;
  label: string;
  cardType: 'Premier Cheque' | 'Premier Credit' | 'Virtual Card';
  network: 'VISA' | 'Mastercard';
  cardNumberMasked: string;
  cardNumberFull: string;
  last4: string;
  expiry: string;
  cvv: string;
  holderName: string;
  frozen: boolean;
  onlineEnabled: boolean;
  internationalEnabled: boolean;
  contactlessEnabled: boolean;
  atmLimit: number;
  maxAtmLimit: number;
  posLimit: number;
  maxPosLimit: number;
  theme: 'teal' | 'obsidian' | 'virtual';
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  monthlyAutoSave: number;
}

export interface InContactMessage {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  category: 'Payment' | 'Security' | 'Rewards' | 'Statement';
  unread: boolean;
}

export interface BankingState {
  userName: string;
  userEmail: string;
  userPhone: string;
  currency: CurrencyCode;
  hideBalances: boolean;
  darkMode: boolean;
  isAuthenticated: boolean;
  isLocked: boolean;
  rewardsBalance: number;
  rewardLevel: number;
  accounts: BankAccount[];
  transactions: Transaction[];
  beneficiaries: Beneficiary[];
  cards: BankCard[];
  savingsGoals: SavingsGoal[];
  messages: InContactMessage[];
  balanceRevision?: string;
}
