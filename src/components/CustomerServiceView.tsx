import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
} from 'lucide-react';
import { FnbCrestIcon } from './FnbBrandMark';
import { NavTab, TransactMode } from '../types/banking';

type FaqCategory = 'All' | 'Accounts' | 'Payments' | 'Cards' | 'Rewards & Settings';

interface NavigationFaq {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
  actionLabel: string;
  targetTab?: NavTab;
  targetTransactMode?: TransactMode;
  targetMoreSection?: 'support' | 'alerts' | 'settings';
}

const NAVIGATION_FAQS: NavigationFaq[] = [
  {
    id: 'faq-merchants',
    category: 'Payments',
    question: 'Where do I pay for Groceries, Amazon, Prime Pay, or Netflix?',
    answer:
      'Open the Transact tab from the navigation bar (or tap Pay in Quick Actions). Under Pay Merchants & Subscriptions, filter by Groceries, Shopping, or Streaming—or use the Merchants & Bills tab inside the Pay sheet—to select your merchant, enter your order or account email, and confirm payment.',
    actionLabel: 'Open Pay Merchants',
    targetTransactMode: 'pay',
  },
  {
    id: 'faq-accounts',
    category: 'Accounts',
    question: 'How do I switch accounts, filter history, or export a statement?',
    answer:
      'Stay on the Accounts tab and tap any account row (Premier Cheque, Money Maximiser, Credit Card, or eWallet). In the account ledger on the right (or full screen on mobile), filter by All, Money In, or Money Out, search by merchant or reference, tap any row for its receipt, or tap Export CSV.',
    actionLabel: 'Go to Accounts',
    targetTab: 'accounts',
  },
  {
    id: 'faq-ewallet-payshap',
    category: 'Payments',
    question: 'How do I send an eWallet or PayShap instant payment?',
    answer:
      'On the Accounts dashboard, tap eWallet or PayShap in the 8-tile Quick Actions grid. You can also open the Transact tab and pick Send eWallet (generates an ATM withdrawal PIN) or PayShap Instant (settles via ShapID or mobile number).',
    actionLabel: 'Send eWallet',
    targetTransactMode: 'ewallet',
  },
  {
    id: 'faq-beneficiaries',
    category: 'Payments',
    question: 'Where are Saved Beneficiaries and Once-Off EFT payments?',
    answer:
      'Visit the Transact tab and scroll to Saved Beneficiaries to pay an existing recipient in one tap. Inside the Pay dialog, switch between Merchants & Bills, Beneficiaries, and Once-Off EFT at the top, and optionally enable Immediate Payment (RTC).',
    actionLabel: 'Go to Transact',
    targetTab: 'transact',
  },
  {
    id: 'faq-cards',
    category: 'Cards',
    question: 'How do I freeze a card, view my CVV, or issue a Virtual Card?',
    answer:
      'Open the Cards tab from the top or bottom navigation bar. Choose your card at the top, tap Show Details to reveal the full 16-digit number and CVV, toggle Freeze Card or channel controls (Online, International, Contactless), adjust ATM/POS limits, or tap + New Virtual Card.',
    actionLabel: 'Manage Cards',
    targetTab: 'cards',
  },
  {
    id: 'faq-rewards',
    category: 'Rewards & Settings',
    question: 'Where can I check Cash Back Rewards, spending insights, and savings goals?',
    answer:
      'Tap Rewards in the main navigation bar (or tap the Cash Back Rewards box in your Dashboard hero card). You can convert reward points to Savings cash, claim Shell fuel credits, inspect your Spending Insights Breakdown by category, and top up or create Savings Goals.',
    actionLabel: 'Open Rewards & Insights',
    targetTab: 'rewards',
  },
  {
    id: 'faq-privacy-settings',
    category: 'Rewards & Settings',
    question: 'How do I hide balances, change currency (ZAR/USD/GBP), or switch Light/Dark mode?',
    answer:
      'Tap the Eye icon in the top header anytime to mask or unmask monetary amounts. To switch display currency (ZAR, USD, GBP), toggle Light/Dark banking mode, or lock the app (demo PIN 1234), open More and select Profile & Settings.',
    actionLabel: 'Open Profile & Settings',
    targetTab: 'more',
    targetMoreSection: 'settings',
  },
  {
    id: 'faq-alerts',
    category: 'Accounts',
    question: 'Where do I view inContact payment alerts and eStatement notices?',
    answer:
      'Tap the Bell icon in the mobile header, or navigate to More and choose inContact Alerts. Every payment, transfer, virtual card creation, and rewards redemption appears there with timestamps and unread indicators.',
    actionLabel: 'View inContact Alerts',
    targetTab: 'more',
    targetMoreSection: 'alerts',
  },
];

const STARTER_PROMPTS = [
  'How do I pay Amazon, Prime Pay, or Netflix?',
  'Where do I freeze my card or create a Virtual Card?',
  'How do I download my CSV bank statement?',
  'How do I switch currency or hide my balances?',
];

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome-1',
    role: 'model',
    text: 'Welcome to the FNB Customer Service Centre. Ask me anything about navigating the app, paying groceries or streaming subscriptions, managing your cards, or checking your Cash Back Rewards.',
  },
];

interface CustomerServiceViewProps {
  userName: string;
  onNavigateTab: (tab: NavTab, moreSection?: 'support' | 'alerts' | 'settings') => void;
  onOpenTransact: (mode: TransactMode) => void;
}

export const CustomerServiceView: React.FC<CustomerServiceViewProps> = ({
  userName,
  onNavigateTab,
  onOpenTransact,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  const [faqQuery, setFaqQuery] = useState('');
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('All');
  const [openFaqId, setOpenFaqId] = useState<string>('faq-merchants');

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return NAVIGATION_FAQS.filter((item) => {
      const matchesCat = faqCategory === 'All' || item.category === faqCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [faqQuery, faqCategory]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setChatError('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome-1')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/support/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach the FNB Customer Service assistant.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: data.reply!,
        },
      ]);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach Customer Service right now. Please try again.';
      setChatError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleResetChat = () => {
    setMessages(INITIAL_MESSAGES);
    setChatError('');
    setInput('');
  };

  const handleFaqAction = (faq: NavigationFaq) => {
    if (faq.targetTransactMode) {
      onOpenTransact(faq.targetTransactMode);
    } else if (faq.targetTab) {
      onNavigateTab(faq.targetTab, faq.targetMoreSection);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Customer Service Chatbot */}
      <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col">
        {/* Chat Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-gradient-to-r from-[#003B71] to-[#002B54] text-white">
          <div className="flex items-center gap-3 min-w-0">
            <FnbCrestIcon size={34} />
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold truncate">
                FNB Customer Service Centre
              </h2>
              <p className="text-xs text-blue-100/85 truncate">
                Banking Assistant for {userName}
              </p>
            </div>
          </div>

          {messages.length > 1 && (
            <button
              type="button"
              onClick={handleResetChat}
              className="flex items-center gap-1.5 rounded-xl bg-white/12 hover:bg-white/20 px-3 py-2 text-xs font-semibold text-white transition-colors shrink-0 min-h-[38px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Message Stream */}
        <div className="h-[360px] sm:h-[410px] overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-slate-50/50 dark:bg-[#0B1420]/50">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const segments = msg.text.split(/(\*\*[^*]+\*\*)/g);
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-[#003B71] text-white rounded-br-md'
                      : 'bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 text-[#0B1B2E] dark:text-slate-100 rounded-bl-md shadow-2xs'
                  }`}
                >
                  {segments.map((part, idx) =>
                    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
                      <strong key={idx} className="font-semibold">
                        {part.slice(2, -2)}
                      </strong>
                    ) : (
                      <React.Fragment key={idx}>{part}</React.Fragment>
                    )
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-md bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                FNB Support Assistant is typing...
              </div>
            </div>
          )}

          {chatError && (
            <div className="flex items-start gap-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-3 text-xs text-rose-700 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">{chatError}</p>
              </div>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Quick Topic Suggestions */}
        <div className="px-4 pt-3 pb-2 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#111B29]">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
            Common questions
          </p>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-2.5 py-1.5 text-xs font-medium text-[#0B1B2E] dark:text-slate-200 hover:border-[#003B71] hover:text-[#003B71] dark:hover:text-[#7CC0FF] disabled:opacity-50 transition-colors whitespace-nowrap min-h-[34px]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Composer */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 p-4 pt-2 bg-white dark:bg-[#111B29]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask how to navigate, pay, or manage your cards..."
            disabled={isLoading}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] px-3.5 py-2.5 text-sm text-[#0B1B2E] dark:text-white placeholder:text-slate-400 focus:border-[#003B71] focus:outline-none min-h-[46px]"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#003B71] hover:bg-[#002D5A] disabled:opacity-40 text-white px-4 py-2.5 text-sm font-semibold transition-colors min-h-[46px] shrink-0 whitespace-nowrap"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>
      </div>

      {/* Right Column: Frequently Asked Questions About Navigation */}
      <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#111B29] border border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#CE1126]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#0B1B2E] dark:text-white">
                Navigation Frequently Asked Questions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Step-by-step guides and instant shortcuts across every tab
              </p>
            </div>
          </div>

          {/* Search FAQs */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search FAQs (e.g. Amazon, freeze card, statement, rewards)..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1420] pl-10 pr-4 py-2.5 text-sm text-[#0B1B2E] dark:text-white placeholder:text-slate-400 focus:border-[#003B71] focus:outline-none min-h-[44px]"
            />
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(['All', 'Accounts', 'Payments', 'Cards', 'Rewards & Settings'] as const).map((cat) => {
              const active = faqCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFaqCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[34px] ${
                    active
                      ? 'bg-[#003B71] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion List */}
        {filteredFaqs.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No navigation FAQs matched "{faqQuery}".
            </p>
            <button
              type="button"
              onClick={() => sendMessage(faqQuery)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white px-4 py-2 text-xs font-semibold min-h-[40px]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Ask Customer Service Chatbot</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-start justify-between gap-3 text-left py-1 min-h-[44px]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#003B71] dark:text-[#7CC0FF]">
                        {faq.category}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#0B1B2E] dark:text-white">
                        {faq.question}
                      </p>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 mt-1 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#003B71] dark:text-[#7CC0FF]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="mt-2 pb-1 space-y-3">
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {faq.answer}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleFaqAction(faq)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#003B71] hover:bg-[#002D5A] text-white px-3.5 py-2 text-xs font-semibold transition-colors min-h-[38px]"
                        >
                          <span>{faq.actionLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => sendMessage(faq.question)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#0B1B2E] dark:text-white px-3.5 py-2 text-xs font-semibold transition-colors min-h-[38px]"
                        >
                          <MessageSquare className="h-3.5 w-3.5 text-[#CE1126]" />
                          <span>Ask Chatbot More</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
