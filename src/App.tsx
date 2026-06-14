import React, { useState, useEffect, useRef } from 'react';
import { locales, Language } from './locales';
import {
  LayoutDashboard,
  Package,
  Receipt,
  Sparkles,
  Settings,
  Menu,
  ChevronDown,
  SquarePen,
  AlertTriangle,
  Loader2,
  ImageIcon,
  Share2,
  ArrowLeft,
  Heart,
  Check,
  Minus,
  Plus,
  ShoppingCart,
  Truck,
  RotateCcw,
  ShieldCheck,
  Lock,
  Upload
} from 'lucide-react';

import { Product, Order, Campaign, StoreSettings, ChatMessage, Customer } from './types';
import { ChatView } from './components/ChatView';
import { DashboardView } from './components/DashboardView';
import { ProductsView } from './components/ProductsView';
import { SettingsView } from './components/SettingsView';
import { OrderAndCustomerHub } from './components/OrderAndCustomerHub';
import { StorefrontView } from './components/StorefrontView';
import { PublishProductView } from './components/PublishProductView';

// Initial Mock Datasets representing an exquisite boutique store
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-0',
    name: 'SoundWave Pro Wireless Headphones',
    price: 129,
    originalPrice: 199,
    rating: 4.8,
    reviewCount: 1200,
    colors: ['#e2e8f0', '#1e293b', '#1e3a8a', '#fda4af', '#86efac'], // Silver White, Black, Navy, Rose, Sage Green
    stock: 28,
    category: 'Consumer Electronics',
    status: 'Active',
    description: 'Premium sound, all-day comfort. Active noise cancellation and up to 40 hours of battery life with superior high-fidelity response.',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=400&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=400&q=80'
    ],
    salesCount: 85,
    sku: 'SND-WAV-PRO',
    barcode: '4901234567888',
    keyFeatures: [
      'Active Noise Cancellation',
      '40 Hours Battery Life',
      'High-Res Audio Certification',
      'Premium Soft Cushions'
    ],
    priceList: {
      retail: 129,
      vip: 109,
      wholesale: 89
    }
  },
  {
    id: 'gift-1',
    name: 'Orion $100 礼品卡',
    price: 100,
    originalPrice: 100,
    stock: 999,
    category: 'Gift Cards',
    status: 'Active',
    description: '适用于整个 Orion 出海艺术名店的尊享代金礼品券卡，一键赠送、快捷激活。',
    imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=400&q=80',
    salesCount: 12,
    sku: 'GFT-CARD-100',
    barcode: '4901234567999',
    isGiftCard: true,
    keyFeatures: [
      '瞬间电子送达',
      '无有效期限制',
      '可分多次抵扣消费'
    ],
    priceList: {
      retail: 100,
      vip: 90,
      wholesale: 80
    }
  },
  {
    id: 'prod-1',
    name: '茶碗',
    price: 129,
    stock: 12,
    category: 'Home & Living',
    status: 'Active',
    description: '京都手工匠人手作粗陶盖碗，手感温润，极简设计。',
    imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=400&q=80',
    salesCount: 4,
    sku: 'KYO-JAD-01',
    barcode: '4901234567890'
  },
  {
    id: 'prod-2',
    name: '外套',
    price: 249,
    stock: 4,
    category: 'Fashion Accessories',
    status: 'Active',
    description: '现代极简风格廓形开衫防风套衫。',
    imageUrl: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=400&q=80',
    salesCount: 2,
    sku: 'SHI-LN-KIM',
    barcode: '4901234567891'
  },
  {
    id: 'prod-3',
    name: '睡灯',
    price: 89,
    stock: 24,
    category: 'Consumer Electronics',
    status: 'Active',
    description: '微型助眠光波球体呼吸灯。',
    imageUrl: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=400&q=80',
    salesCount: 18,
    sku: 'HEL-SLP-ORB',
    barcode: '4901234567892'
  },
  {
    id: 'prod-4',
    name: '布袋',
    price: 39,
    stock: 45,
    category: 'Home & Living',
    status: 'Active',
    description: '双层加厚麻棉环保收纳袋。',
    imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=400&q=80',
    salesCount: 33,
    sku: 'LIN-ECO-SCK',
    barcode: '4901234567893'
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-5401',
    customerName: '客户',
    customerEmail: 'customer@test.com',
    amount: 129,
    status: 'Delivered',
    date: '2026-06-11',
    itemsList: [{ name: '茶碗', qty: 1, price: 129 }]
  },
  {
    id: 'ORD-5402',
    customerName: '伙伴',
    customerEmail: 'partner@test.com',
    amount: 378,
    status: 'Shipped',
    date: '2026-06-12',
    itemsList: [
      { name: '外套', qty: 1, price: 249 },
      { name: '茶碗', qty: 1, price: 129 }
    ]
  },
  {
    id: 'ORD-5403',
    customerName: '会员',
    customerEmail: 'vip@test.com',
    amount: 89,
    status: 'Paid',
    date: '2026-06-13',
    itemsList: [{ name: '睡灯', qty: 1, price: 89 }]
  },
  {
    id: 'ORD-5404',
    customerName: '访客',
    customerEmail: 'guest@test.com',
    amount: 178,
    status: 'Pending',
    date: '2026-06-13',
    itemsList: [{ name: '睡灯', qty: 2, price: 89 }]
  }
];

const INITIAL_CAMPAIGNS: Campaign[] = [
  { id: 'camp-1', code: 'SALE', type: 'percentage', value: 20, status: 'Active', useCount: 14 },
  { id: 'camp-2', code: 'SHIP', type: 'free_shipping', value: 0, status: 'Active', useCount: 29 }
];

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'CUST-1', name: '客户', email: 'customer@test.com', phone: '13812345678', totalSpent: 129, ordersCount: 1, country: 'CN', avatarColor: 'bg-neutral-500' },
  { id: 'CUST-2', name: '伙伴', email: 'partner@test.com', phone: '13987654321', totalSpent: 378, ordersCount: 1, country: 'CN', avatarColor: 'bg-neutral-800' },
  { id: 'CUST-3', name: '会员', email: 'vip@test.com', phone: '13599990000', totalSpent: 178, ordersCount: 2, country: 'CN', avatarColor: 'bg-neutral-600' },
  { id: 'CUST-4', name: '访客', email: 'guest@test.com', phone: '15011112222', totalSpent: 39, ordersCount: 1, country: 'CN', avatarColor: 'bg-neutral-700' }
];

const INITIAL_SETTINGS: StoreSettings = {
  name: '自店',
  currency: 'CNY',
  supportEmail: 'shop@test.com',
  taxRate: 8.5,
  language: 'Chinese',
  themeColor: 'Emerald'
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'marketing' | 'settings'>('marketing');
  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>('storefront');

  // Configuration and Localization
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const langCode: Language = settings.language === 'Chinese' || settings.language === 'zh' ? 'zh' : 'en';

  const localText = (en: string, zh: string) => {
    return langCode === 'zh' ? zh : en;
  };

  // Central Database States
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Strategic AI Consultant Chat states
  const [consultantMessages, setConsultantMessages] = useState<ChatMessage[]>([]);
  const [consultantInput, setConsultantInput] = useState('');
  const [isConsultantTyping, setIsConsultantTyping] = useState(false);
  const consultantEndRef = useRef<HTMLDivElement | null>(null);

  // Modal Workspace States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [previewColorName, setPreviewColorName] = useState('Silver White');
  const [previewQty, setPreviewQty] = useState(1);
  
  // Product Copilot Content Studio states
  const [aiProductObjective, setAiProductObjective] = useState('');
  const [aiProductTone, setAiProductTone] = useState('Sophisticated');
  const [isGeneratingProductDescription, setIsGeneratingProductDescription] = useState(false);
  const [isGeneratingProductImage, setIsGeneratingProductImage] = useState(false);
  const [aiProductError, setAiProductError] = useState('');

  // Load datasets on startup
  useEffect(() => {
    const localProds = localStorage.getItem('orion_shopify_products');
    const localOrders = localStorage.getItem('orion_shopify_orders');
    const localCampaigns = localStorage.getItem('orion_shopify_campaigns');
    const localSettings = localStorage.getItem('orion_shopify_settings');
    const localCustomers = localStorage.getItem('orion_shopify_customers');

    if (localProds) {
      let parsed = JSON.parse(localProds);
      if (!parsed.some((p: Product) => p.id === 'prod-0')) {
        parsed = [...INITIAL_PRODUCTS];
        localStorage.setItem('orion_shopify_products', JSON.stringify(parsed));
      }
      setProducts(parsed);
    }
    else {
      setProducts(INITIAL_PRODUCTS);
      localStorage.setItem('orion_shopify_products', JSON.stringify(INITIAL_PRODUCTS));
    }

    if (localOrders) setOrders(JSON.parse(localOrders));
    else {
      setOrders(INITIAL_ORDERS);
      localStorage.setItem('orion_shopify_orders', JSON.stringify(INITIAL_ORDERS));
    }

    if (localCampaigns) setCampaigns(JSON.parse(localCampaigns));
    else {
      setCampaigns(INITIAL_CAMPAIGNS);
      localStorage.setItem('orion_shopify_campaigns', JSON.stringify(INITIAL_CAMPAIGNS));
    }

    if (localSettings) setSettings(JSON.parse(localSettings));
    else {
      setSettings(INITIAL_SETTINGS);
      localStorage.setItem('orion_shopify_settings', JSON.stringify(INITIAL_SETTINGS));
    }

    if (localCustomers) setCustomers(JSON.parse(localCustomers));
    else {
      setCustomers(INITIAL_CUSTOMERS);
      localStorage.setItem('orion_shopify_customers', JSON.stringify(INITIAL_CUSTOMERS));
    }

    // Set up default welcoming strategic chat logs
    setConsultantMessages([
      {
        id: 'msg-init-1',
        role: 'model',
        content: langCode === 'zh' ? '您好，请问有什么我可以帮您的？' : 'Hello! How can I help you today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, []);

  // Bidirectional Router Hash Sync
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/admin-')) {
        setViewMode('admin');
        const tab = hash.replace('#/admin-', '') as any;
        if (['dashboard', 'products', 'orders', 'marketing', 'settings'].includes(tab)) {
          setActiveTab(tab);
        }
      } else if (hash === '#/storefront') {
        setViewMode('storefront');
      }
    };

    // Parse initial URL on mount
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Synchronize state changes back to Hash route
  useEffect(() => {
    if (viewMode === 'storefront') {
      if (window.location.hash !== '#/storefront') {
        window.location.hash = '#/storefront';
      }
    } else {
      const targetHash = `#/admin-${activeTab}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }
  }, [viewMode, activeTab]);

  const persistProducts = (updated: Product[]) => {
    setProducts(updated);
    localStorage.setItem('orion_shopify_products', JSON.stringify(updated));
  };

  const persistOrders = (updated: Order[]) => {
    setOrders(updated);
    localStorage.setItem('orion_shopify_orders', JSON.stringify(updated));
  };

  const persistCustomers = (updated: Customer[]) => {
    setCustomers(updated);
    localStorage.setItem('orion_shopify_customers', JSON.stringify(updated));
  };

  const persistSettings = (updated: StoreSettings) => {
    setSettings(updated);
    localStorage.setItem('orion_shopify_settings', JSON.stringify(updated));
  };

  // Scroll to bottom helper
  useEffect(() => {
    consultantEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consultantMessages, isConsultantTyping]);

  // Clear chat / Reset logs
  const handleClearChat = () => {
    setConsultantMessages([
      {
        id: `msg-reset-${Date.now()}`,
        role: 'model',
        content: `✨ Chat session restarted. How can I optimize your Shopify operations next?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // AI Advisory Agent Loop
  const handleConsultantChatSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || consultantInput;
    if (!textToSend.trim() || isConsultantTyping) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setConsultantMessages(prev => [...prev, userMsg]);
    if (!customPrompt) setConsultantInput('');
    setIsConsultantTyping(true);

    try {
      const systemContext = `You are a world-class Shopify Store Consultant & E-commerce Operations Co-pilot named "Orion Advisor".
You are advising the merchant of store "${settings.name}" operating in currency "${settings.currency}".
The inventory currently consists of these products: ${products.map(p => `${p.name} ($${p.price}, Categorized: ${p.category}, Stock: ${p.stock})`).join('; ')}.
Recent sales entries total ${orders.length} orders.
Provide extremely strategic, realistic, actionable e-commerce tactics. Format responses beautifully in clear Markdown with lists and bold markers. Maintain a supportive, elite professional consulting aura. Keep answers structured, highly readable and reasonably concise.`;

      const historicalAndNew = [...consultantMessages, userMsg].map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historicalAndNew,
          systemInstruction: systemContext,
          temperature: 0.7
        })
      });

      if (!response.ok) throw new Error('API issue');

      const data = await response.json();
      setConsultantMessages(prev => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'model',
          content: data.text || 'I have analyzed your request but encountered empty return states.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch {
      setConsultantMessages(prev => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          role: 'model',
          content: `⚠️ **Unable to synchronize with Gemini.** Please ensure the **` + '`GEMINI_API_KEY`' + `** environment variable is configured correctly. You can still fully use all local catalog management and customer hubs normally!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsConsultantTyping(false);
    }
  };

  // AI Copywriting generator
  const generateAICopywriting = async () => {
    if (!aiProductObjective.trim()) {
      setAiProductError('Please provide key features or outline notes for the AI model to polish.');
      return;
    }
    setIsGeneratingProductDescription(true);
    setAiProductError('');

    try {
      const response = await fetch('/api/task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'polish',
          sourceText: aiProductObjective,
          options: { tone: aiProductTone }
        })
      });

      if (!response.ok) throw new Error('API failure');
      const data = await response.json();
      
      if (editingProduct) {
        setEditingProduct(prev => ({
          ...prev,
          description: data.text || prev?.description || ''
        }));
      }
      setAiProductObjective('');
    } catch {
      setAiProductError('AI copywriting server offline. Please verify credentials in your Settings tab.');
    } finally {
      setIsGeneratingProductDescription(false);
    }
  };

  // AI Product image generator
  const generateAIProductImage = async () => {
    const promptValue = editingProduct?.name || editingProduct?.description;
    if (!promptValue) {
      setAiProductError('Please fill in the Product Name first to provide image prompt context.');
      return;
    }
    setIsGeneratingProductImage(true);
    setAiProductError('');

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `High-fidelity elegant product catalog photo of: ${promptValue}, clean studio lit backdrop, professional setup.`,
          aspectRatio: '1:1'
        })
      });

      if (!response.ok) throw new Error('Generation issue');
      const data = await response.json();
      
      if (editingProduct && data.imageUrl) {
        setEditingProduct(prev => ({
          ...prev,
          imageUrl: data.imageUrl
        }));
      }
    } catch {
      setAiProductError('Image generator failed. Live drawings require Gemini credentials.');
    } finally {
      setIsGeneratingProductImage(false);
    }
  };

  // Product edits or save values
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || editingProduct.price === undefined || editingProduct.stock === undefined) return;

    if (editingProduct.id) {
      const updated = products.map(p => p.id === editingProduct.id ? (editingProduct as Product) : p);
      persistProducts(updated);
    } else {
      const newVal: Product = {
        id: `prod-${Date.now()}`,
        name: editingProduct.name,
        price: Number(editingProduct.price),
        originalPrice: editingProduct.originalPrice ? Number(editingProduct.originalPrice) : undefined,
        colors: editingProduct.colors || ['#e2e2e4', '#202022', '#2d4059', '#ebd1cf', '#7e9680'],
        stock: Number(editingProduct.stock),
        category: editingProduct.category || 'Home & Living',
        status: editingProduct.status || 'Active',
        description: editingProduct.description || 'No description provided.',
        imageUrl: editingProduct.imageUrl || '',
        salesCount: 0,
        sku: editingProduct.sku || `SKU-${Date.now().toString().slice(-6)}`,
        barcode: editingProduct.barcode || `${Math.floor(100000000000 + Math.random() * 900000000000)}`
      };
      persistProducts([...products, newVal]);
    }
    setIsProductModalOpen(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm(localText('Are you sure you want to delete this item?', '确定要从店中撤柜下架该商品吗？'))) {
      const updated = products.filter(p => p.id !== id);
      persistProducts(updated);
    }
  };

  const handleOpenAddModal = () => {
    setEditingProduct({
      name: '',
      price: 0,
      originalPrice: 0,
      colors: ['#e2e2e4', '#202022', '#2d4059', '#ebd1cf', '#7e9680'],
      stock: 5,
      category: 'Home & Living',
      status: 'Active',
      description: '',
      imageUrl: '',
      sku: `SKU-${Date.now().toString().slice(-6)}`,
      barcode: `${Math.floor(100000000000 + Math.random() * 900000000000)}`
    });
    setAiProductError('');
    setIsProductModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setAiProductError('');
    setIsProductModalOpen(true);
  };

  // Derived indicators
  const totalRevenue = orders.reduce((sum, o) => o.status !== 'Pending' ? sum + o.amount : sum, 0);
  const pendingRevenue = orders.filter(o => o.status === 'Pending').reduce((sum, o) => sum + o.amount, 0);
  const fulfilledCount = orders.filter(o => o.status === 'Delivered' || o.status === 'Shipped').length;
  const averageValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

  return (
    <div id="shopify-root-container" className="min-h-screen bg-[#f9fafb] text-slate-800 font-sans antialiased flex flex-col">
      
      {/* A. Elegant Sticky Top Bar (ChatGPT Style Header) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 py-3 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-1 px-1.5 bg-slate-50 border border-slate-100 rounded-lg text-slate-400">
            <Menu className="w-4 h-4 cursor-pointer" />
          </div>
          
          <div className="flex items-center gap-1 hover:bg-slate-50 px-2 py-1 rounded-lg transition-all cursor-pointer">
            <span className="font-extrabold text-xs text-slate-800">
              {viewMode === 'storefront' ? localText('Storefront', '精品铺') : localText('AI Assistant', 'AI 助手')}
            </span>
          </div>
        </div>

        {/* Dynamic Storefront/Admin Segmented Toggle Switch */}
        <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
          <button
            onClick={() => setViewMode('storefront')}
            className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer ${
              viewMode === 'storefront'
                ? 'bg-[#10b981] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            🛍️ {localText('Buyer Storefront', '自营货架')}
          </button>
          <button
            onClick={() => setViewMode('admin')}
            className={`px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-black transition-all cursor-pointer ${
              viewMode === 'admin'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            ⚙️ {localText('Admin Controller', '智脑后台')}
          </button>
        </div>

        {activeTab === 'marketing' && viewMode === 'admin' && (
          <button
            onClick={handleClearChat}
            className="p-2 hover:bg-slate-50 text-slate-500 hover:text-slate-700 rounded-full transition-all cursor-pointer"
            title={localText('New session', '新建对话')}
          >
            <SquarePen className="w-4.5 h-4.5" />
          </button>
        )}
      </header>

      {/* B. Core Responsive Stage Container */}
      <main className="flex-1 flex flex-col min-h-0 min-w-0 pb-16">
        {viewMode === 'storefront' ? (
          <StorefrontView
            products={products}
            orders={orders}
            onUpdateOrders={persistOrders}
            onUpdateProducts={persistProducts}
            customers={customers}
            onUpdateCustomers={persistCustomers}
            campaigns={campaigns}
            localText={localText}
            settings={settings}
          />
        ) : (
          <>
            {activeTab === 'marketing' && (
              <ChatView
                messages={consultantMessages}
                input={consultantInput}
                setInput={setConsultantInput}
                isTyping={isConsultantTyping}
                onSend={handleConsultantChatSend}
                endRef={consultantEndRef}
                products={products}
                orders={orders}
                settings={settings}
                localText={localText}
              />
            )}

            {activeTab === 'dashboard' && (
              <DashboardView
                orders={orders}
                products={products}
                campaigns={campaigns}
                totalRevenue={totalRevenue}
                pendingRevenue={pendingRevenue}
                fulfilledCount={fulfilledCount}
                averageValue={averageValue}
                localText={localText}
                settings={settings}
                setActiveTab={setActiveTab}
              />
            )}

            {activeTab === 'products' && (
              isProductModalOpen && editingProduct ? (
                <PublishProductView
                  editingProduct={editingProduct}
                  setEditingProduct={setEditingProduct}
                  onCancel={() => {
                    setIsProductModalOpen(false);
                    setEditingProduct(null);
                    setAiProductError('');
                  }}
                  onSave={handleSaveProduct}
                  localText={localText}
                  isGeneratingDescription={isGeneratingProductDescription}
                  isGeneratingImage={isGeneratingProductImage}
                  onGenerateDescription={generateAICopywriting}
                  onGenerateImage={generateAIProductImage}
                  aiProductObjective={aiProductObjective}
                  setAiProductObjective={setAiProductObjective}
                  aiProductTone={aiProductTone}
                  setAiProductTone={setAiProductTone}
                  aiProductError={aiProductError}
                />
              ) : (
                <ProductsView
                  products={products}
                  settings={settings}
                  onEditProduct={handleOpenEditModal}
                  onDeleteProduct={handleDeleteProduct}
                  onOpenAddModal={handleOpenAddModal}
                  localText={localText}
                />
              )
            )}

            {activeTab === 'orders' && (
              <div className="flex-1 overflow-y-auto">
                <OrderAndCustomerHub
                  orders={orders}
                  customers={customers}
                  products={products}
                  currentLang={langCode}
                  dict={locales[langCode] || locales['en']}
                  onUpdateOrders={persistOrders}
                  onUpdateCustomers={persistCustomers}
                />
              </div>
            )}

            {activeTab === 'settings' && (
              <SettingsView
                settings={settings}
                onUpdateSettings={persistSettings}
                localText={localText}
              />
            )}
          </>
        )}
      </main>

      {/* C. 5-Icon Elite Bottom Navigation Console */}
      {viewMode === 'admin' && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-100 flex justify-around items-center py-2 px-1 shadow-lg shrink-0">
          {/* TAB 1: Chat Copilot (Marketing Pane) */}
          <button
            onClick={() => setActiveTab('marketing')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
              activeTab === 'marketing'
                ? 'text-purple-600 scale-105 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Sparkles className={`w-5.5 h-5.5 mb-0.5 ${activeTab === 'marketing' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            <span className="text-[10px] tracking-tight">{localText('Advisor Chat', '智脑助理')}</span>
          </button>

          {/* TAB 2: Performance (Dashboard Pane) */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'text-emerald-500 scale-105 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <LayoutDashboard className={`w-5.5 h-5.5 mb-0.5 ${activeTab === 'dashboard' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            <span className="text-[10px] tracking-tight">{localText('Overview', '店铺看板')}</span>
          </button>

          {/* TAB 3: Inventory (Products Pane) */}
          <button
            onClick={() => setActiveTab('products')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
              activeTab === 'products'
                ? 'text-emerald-500 scale-105 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Package className={`w-5.5 h-5.5 mb-0.5 ${activeTab === 'products' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            <span className="text-[10px] tracking-tight">{localText('Inventory', '商品录入')}</span>
          </button>

          {/* TAB 4: Orders (Orders Hub Hub Pane) */}
          <button
            onClick={() => setActiveTab('orders')}
            className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'text-emerald-500 scale-105 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {orders.filter(o => o.status === 'Pending').length > 0 && (
              <span className="absolute top-1 right-3.5 w-1.5 h-1.5 bg-red-500 rounded-full ring-2 ring-white"></span>
            )}
            <Receipt className={`w-5.5 h-5.5 mb-0.5 ${activeTab === 'orders' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            <span className="text-[10px] tracking-tight">{localText('Orders Log', '订单核销')}</span>
          </button>

          {/* TAB 5: General Setup */}
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'text-emerald-500 scale-105 font-bold'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Settings className={`w-5.5 h-5.5 mb-0.5 ${activeTab === 'settings' ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            <span className="text-[10px] tracking-tight">{localText('Account', '参数设置')}</span>
          </button>
        </nav>
      )}

      {/* D. PRODUCT ACTIONS WORKSPACE DIALOG (Polishing & Artwork copilot) */}
      {false && isProductModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="bg-slate-50 rounded-3xl max-w-5xl w-full border border-slate-200 overflow-hidden shadow-2xl flex flex-col max-h-[92vh] animate-fade-in text-xs font-semibold text-slate-700">
            {/* Modal header */}
            <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <h3 className="font-extrabold text-sm uppercase tracking-wider">
                  {editingProduct.id ? localText('Product Recording & Preview', '商品录入与实时预览') : localText('Add New Store Product & Preview', '新品发布与实时预览')}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsProductModalOpen(false);
                  setEditingProduct(null);
                  setAiProductError('');
                }}
                className="text-slate-350 hover:text-white transition-all text-xl font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Scrollable Workspace: Double Grid Layout */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 text-slate-600 bg-slate-100/60 font-sans">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* COLUMN 1: Real-Time High-Fidelity Preview (col-span-6) */}
                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-md flex flex-col relative w-full font-sans text-[#111827]">
                  {/* Header/Actions bar */}
                  <div className="px-5 py-3.5 flex items-center justify-between bg-slate-50 border-b border-slate-100 select-none">
                    <span className="text-xs font-extrabold text-slate-800 tracking-wider uppercase flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                      {localText('Live Preview', '实时发布效果预览')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button type="button" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition text-slate-800">
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button type="button" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition text-slate-800 relative">
                        <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                          2
                        </span>
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Main Product Layout Body (Fluid and Spacious, styled after Image 2) */}
                  <div className="p-6 space-y-6 max-h-[72vh] overflow-y-auto">
                    {/* Image Area layout inside mock context - Split layout matching Image 2 */}
                    <div className="grid grid-cols-12 gap-3 items-stretch">
                      
                      {/* Left: Main Large Cover Photo Area (Takes 9 cols) */}
                      <div className="col-span-9 relative bg-[#f8fafc] rounded-2xl overflow-hidden flex items-center justify-center border border-slate-150 aspect-square">
                        {/* Bestseller Badge */}
                        <span className="absolute top-4 left-4 bg-indigo-600 text-white text-[9px] font-black tracking-wider px-2.5 py-1 rounded-md uppercase shadow-sm select-none">
                          Bestseller
                        </span>

                        {/* Favorite Heart Button Overlaid */}
                        <button type="button" className="absolute top-4 right-4 w-9 h-9 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-slate-800 shadow-sm transition active:scale-95 border border-slate-100">
                          <Heart className="w-4.5 h-4.5 text-slate-400 fill-slate-50" />
                        </button>

                        {/* Cover Photo */}
                        {editingProduct.imageUrl ? (
                          <img
                            src={editingProduct.imageUrl}
                            alt={editingProduct.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain p-2"
                          />
                        ) : (
                          <div className="w-full aspect-square flex flex-col items-center justify-center text-slate-300 gap-2 p-6 text-center">
                            <Package className="w-14 h-14 stroke-[1.2]" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-normal">
                              {localText('Photo Preview Placeholder', '商品高清配图预览')}
                            </span>
                          </div>
                        )}

                        {/* Image index indicator dots */}
                        <span className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm text-white font-mono text-[9px] px-2.5 py-1 rounded-full select-none">
                          1 / 6
                        </span>
                      </div>

                      {/* Right: Vertical Thumbnail Columns (Takes 3 cols) matching Image 2 */}
                      <div className="col-span-3 flex flex-col justify-between gap-1.5 pl-1 select-none">
                        {/* Active Image Thumbnail */}
                        <div className="w-full aspect-square rounded-xl bg-[#f8fafc] border-2 border-purple-500 overflow-hidden p-0.5 flex items-center justify-center shadow-xs transition hover:scale-102">
                          {editingProduct.imageUrl ? (
                            <img src={editingProduct.imageUrl} alt="thumbnail 1" className="w-full h-full object-contain" />
                          ) : (
                            <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300 text-xs font-bold">1</div>
                          )}
                        </div>

                        {/* Additional package/detail thumbnail mocks */}
                        <div className="w-full aspect-square rounded-xl bg-slate-50 border border-slate-150 overflow-hidden p-0.5 flex items-center justify-center hover:bg-slate-100 cursor-pointer text-base">
                          🎧
                        </div>
                        
                        <div className="w-full aspect-square rounded-xl bg-slate-50 border border-slate-150 overflow-hidden p-0.5 flex items-center justify-center hover:bg-slate-100 cursor-pointer text-base">
                          📦
                        </div>

                        <div className="w-full aspect-square rounded-xl bg-slate-50 border border-slate-150 overflow-hidden p-0.5 flex items-center justify-center hover:bg-slate-100 cursor-pointer text-base">
                          💼
                        </div>

                        {/* View all drop trigger */}
                        <div className="w-full flex flex-col items-center justify-center text-[#64748b] hover:text-slate-900 border border-slate-100 hover:border-slate-200 rounded-xl py-1 cursor-pointer transition">
                          <ChevronDown className="w-3.5 h-3.5" />
                          <span className="text-[8px] font-extrabold whitespace-nowrap uppercase leading-none scale-90">View all</span>
                        </div>
                      </div>

                    </div>

                    {/* Meta Section */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h1 className="text-base font-extrabold tracking-tight text-[#111827] leading-snug break-words flex-1">
                          {editingProduct.name || localText('New Product Concept', '新品未命名条目')}
                        </h1>
                        <span className="text-amber-500 font-extrabold text-[11px] shrink-0 whitespace-nowrap">
                          ★ 4.8 <span className="text-slate-400 font-normal text-[9px]">(1.2K)</span>
                        </span>
                      </div>

                      {/* Live Calculated pricing block with original price discount ratio */}
                      <div className="flex items-center gap-2 pt-0.5 select-none">
                        <span className="text-purple-600 font-extrabold text-lg">
                          ${editingProduct.price || 0}
                        </span>
                        
                        {/* If originalPrice is specified and higher, calculate real percentage offset */}
                        {editingProduct.originalPrice && editingProduct.originalPrice > (editingProduct.price || 0) ? (
                          <>
                            <span className="text-slate-400 line-through text-xs font-normal">
                              ${editingProduct.originalPrice}
                            </span>
                            <span className="bg-rose-50 border border-rose-100 text-rose-500 font-black px-1.5 py-0.5 rounded text-[9px]">
                              -{Math.round(((editingProduct.originalPrice - (editingProduct.price || 0)) / editingProduct.originalPrice) * 100)}%
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-slate-400 line-through text-xs font-normal">
                              ${Math.round((editingProduct.price || 0) * 1.5 || 199)}
                            </span>
                            <span className="bg-rose-50 border border-rose-100 text-rose-500 font-black px-1.5 py-0.5 rounded text-[9px]">
                              -35%
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Description body with light text */}
                    <div className="text-slate-500 text-xs font-normal leading-relaxed text-left break-words">
                      <p>
                        {editingProduct.description || localText(
                          'Premium premium sound, all-day comfort. Experience ultra-crisp acoustics powered by active multi-channel noise cancellation and stellar battery autonomy.',
                          '纯正无暇音色，提供全天候透气佩戴体验。多通道主动降噪引擎智能过滤杂音，配合智能续航保障设计。'
                        )}
                      </p>
                      <button type="button" className="text-purple-600 hover:text-purple-700 font-black flex items-center gap-0.5 mt-1 select-none cursor-pointer">
                        <span>Read more</span>
                        <ChevronDown className="w-3.5 h-3.5 inline" />
                      </button>
                    </div>

                    {/* Color selection strip matching image swatches */}
                    <div className="space-y-1.5 text-left">
                      <span className="text-[11px] font-bold text-slate-500 block">
                        {localText('Color:', '配置颜色:')} <span className="text-slate-800 font-extrabold">{previewColorName}</span>
                      </span>
                      <div className="flex items-center gap-2 select-none">
                        {[
                          { name: 'Silver White', colorClass: 'bg-[#e2e2e4]', colorHex: '#e2e2e4' },
                          { name: 'Charcoal Black', colorClass: 'bg-[#202022]', colorHex: '#202022' },
                          { name: 'Navy Blue', colorClass: 'bg-[#2d4059]', colorHex: '#2d4059' },
                          { name: 'Soft Rose', colorClass: 'bg-[#ebd1cf]', colorHex: '#ebd1cf' },
                          { name: 'Moss Green', colorClass: 'bg-[#7e9680]', colorHex: '#7e9680' }
                        ].map((swatch) => (
                          <button
                            key={swatch.name}
                            type="button"
                            onClick={() => setPreviewColorName(swatch.name)}
                            className={`w-7 h-7 rounded-full ${swatch.colorClass} border transition-all relative flex items-center justify-center p-[1.5px] cursor-pointer ${
                              previewColorName === swatch.name 
                                ? 'ring-2 ring-purple-600 ring-offset-2 border-transparent scale-105' 
                                : 'border-slate-300 hover:scale-102'
                            }`}
                          >
                            {previewColorName === swatch.name && (
                              <span className="w-1.5 h-1.5 rounded-full bg-white block shadow-sm"></span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Qty and stock section */}
                    <div className="flex items-center gap-4 text-left select-none pt-1">
                      <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                        <button
                          type="button"
                          onClick={() => setPreviewQty(Math.max(1, previewQty - 1))}
                          className="px-2.5 py-1.5 text-slate-500 hover:bg-slate-100 transition active:scale-90 font-bold"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 font-extrabold text-xs text-slate-800">{previewQty}</span>
                        <button
                          type="button"
                          onClick={() => setPreviewQty(previewQty + 1)}
                          className="px-2.5 py-1.5 text-slate-500 hover:bg-slate-100 transition active:scale-90 font-bold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1 text-emerald-600 font-extrabold text-xs">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>{Number(editingProduct.stock || 0) > 0 ? localText('In Stock', '现货销售中') : localText('Out of Stock', '库存紧张')}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-medium">
                          {localText('Ships in 1–2 business days', '预计 1 至 2 个工作日发货')}
                        </p>
                      </div>
                    </div>

                    {/* Trust Badges Grid (4 badges) */}
                    <div className="grid grid-cols-2 gap-2 text-left bg-slate-50 border border-slate-100 p-2.5 rounded-2xl select-none">
                      <div className="flex items-start gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-purple-600 mt-0.5 shrink-0" />
                        <div className="leading-tight">
                          <span className="font-extrabold text-[#111827] text-[9px] block">Free Shipping</span>
                          <span className="text-slate-400 text-[8px]">On orders over $50</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <RotateCcw className="w-3.5 h-3.5 text-purple-600 mt-0.5 shrink-0" />
                        <div className="leading-tight">
                          <span className="font-extrabold text-[#111827] text-[9px] block">30-Day Returns</span>
                          <span className="text-slate-400 text-[8px]">Easy returns</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-1.5 border-t border-slate-100/80 pt-1.5 col-span-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-purple-600 mt-0.5 shrink-0" />
                        <div className="leading-tight">
                          <span className="font-extrabold text-[#111827] text-[9px] block">2-Year Warranty</span>
                          <span className="text-slate-400 text-[8px]">Peace of mind</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-1.5 border-t border-slate-100/80 pt-1.5 col-span-1">
                        <Lock className="w-3.5 h-3.5 text-purple-600 mt-0.5 shrink-0" />
                        <div className="leading-tight">
                          <span className="font-extrabold text-[#111827] text-[9px] block">Secure Checkout</span>
                          <span className="text-slate-400 text-[8px]">100% secure</span>
                        </div>
                      </div>
                    </div>

                    {/* Key Features Bullets checklist */}
                    <div className="space-y-1.5 text-left pt-1 border-t border-slate-100 select-none">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">{localText('Key Features', '核心卖点亮点')}</span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-700 text-xs font-bold">
                          <div className="w-4 h-4 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">✓</div>
                          <span>Active Noise Cancellation</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-700 text-xs font-bold">
                          <div className="w-4 h-4 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">✓</div>
                          <span>40 Hours Battery Life</span>
                        </div>
                      </div>
                    </div>

                    {/* Phone frame bottom checkout bars */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100 shrink-0">
                      <button type="button" className="flex-1 max-w-[40px] h-10 border border-slate-200 hover:border-slate-400 rounded-xl flex items-center justify-center text-slate-500 font-bold text-lg cursor-pointer">
                        💬
                      </button>
                      <button type="button" className="flex-1 h-10 border border-purple-600 text-purple-600 hover:bg-purple-50 rounded-xl font-extrabold text-[11px] uppercase tracking-wide tracking-[0.2px] cursor-pointer">
                        {localText('Add To Cart', '加进购物车')}
                      </button>
                      <button type="button" className="flex-1 h-10 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-extrabold text-[11px] uppercase tracking-wide tracking-[0.2px] cursor-pointer">
                        {localText('Buy Now', '一键秒杀')}
                      </button>
                    </div>
                  </div>
                </div>

                {/* COLUMN 2: Fields Management Settings & inputs Form View (col-span-7) */}
                <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
                  <form id="product-form-workspace" onSubmit={handleSaveProduct} className="space-y-5">
                    
                    {/* Part A: Basic info */}
                    <div className="space-y-1.5 text-left">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{localText('Product Title', '商品名称')}</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                        placeholder="e.g. SoundWave Pro Wireless Headphones"
                        className="w-full text-xs font-bold p-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-600 transition"
                      />
                    </div>

                    {/* Part B: Prices & Stock */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5 text-left">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{localText('Promotional Price ($)', '销售价 / 折后首售价')}</label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={editingProduct.price !== undefined ? editingProduct.price : ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                          className="w-full text-xs font-black p-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-600 transition text-purple-600"
                        />
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{localText('Original List Price ($)', '原价 / 杠线假价')}</label>
                        <input
                          type="number"
                          min="0"
                          value={editingProduct.originalPrice !== undefined ? editingProduct.originalPrice : ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })}
                          placeholder="e.g. 199"
                          className="w-full text-xs font-black p-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-600 transition text-slate-400"
                        />
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{localText('Stock (Qty)', '实物可用库存')}</label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={editingProduct.stock !== undefined ? editingProduct.stock : ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                          className="w-full text-xs font-black p-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-600 transition"
                        />
                      </div>
                    </div>

                    {/* Part C: Classification, Status & EAN */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5 text-left">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{localText('Category Label', '所属大类')}</label>
                        <select
                          value={editingProduct.category || 'Home & Living'}
                          onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                          className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                        >
                          <option value="Consumer Electronics">Consumer Electronics</option>
                          <option value="Home & Living">Home & Living</option>
                          <option value="Fashion Accessories">Fashion Accessories</option>
                        </select>
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{localText('Display Status', '上架状态')}</label>
                        <select
                          value={editingProduct.status || 'Active'}
                          onChange={(e) => setEditingProduct({ ...editingProduct, status: e.target.value as any })}
                          className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none text-slate-700"
                        >
                          <option value="Active">{localText('Active (Normal)', '上架销售 (Active)')}</option>
                          <option value="Draft">{localText('Draft (Hold)', '草稿暂存 (Draft)')}</option>
                        </select>
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{localText('EAN Barcode / Code', '货源条形码')}</label>
                        <input
                          type="text"
                          value={editingProduct.barcode || ''}
                          onChange={(e) => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                          className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Part D: Dynamic Media Assets Upload Portal */}
                    <div className="space-y-2 text-left">
                      <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block">
                        {localText('Product Photo Upload', '商品招牌照片上传（拖拽/点击选择）')}
                      </label>
                      
                      {/* Interactive Drag & Drop Area */}
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.add('border-purple-500', 'bg-purple-50/10');
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.remove('border-purple-500', 'bg-purple-50/10');
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.currentTarget.classList.remove('border-purple-500', 'bg-purple-50/10');
                          const file = e.dataTransfer.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              if (event.target?.result) {
                                setEditingProduct({
                                  ...editingProduct,
                                  imageUrl: event.target.result as string
                                });
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        onClick={() => {
                          const inputEl = document.getElementById('product-file-upload-input');
                          if (inputEl) inputEl.click();
                        }}
                        className="border-2 border-dashed border-slate-300 hover:border-purple-500 hover:bg-slate-50/50 rounded-2xl p-5 text-center cursor-pointer transition-all duration-200 relative group flex flex-col items-center justify-center min-h-[140px] bg-slate-50"
                      >
                        <input
                          id="product-file-upload-input"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                if (event.target?.result) {
                                  setEditingProduct({
                                    ...editingProduct,
                                    imageUrl: event.target.result as string
                                  });
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        
                        {editingProduct.imageUrl ? (
                          <div className="w-full flex flex-col items-center gap-2">
                            <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 bg-white p-1 shadow-sm relative group">
                              <img src={editingProduct.imageUrl} alt="uploaded" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingProduct({ ...editingProduct, imageUrl: '' });
                                }}
                                className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] rounded-full flex items-center justify-center shadow-md cursor-pointer border border-white"
                                title="Delete Photo"
                              >
                                ✕
                              </button>
                            </div>
                            <span className="text-[11px] font-extrabold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full">{localText('Photo selected - Click to change', '照片已选定 - 点击更换')}</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-purple-100 group-hover:text-purple-600 transition">
                              <Upload className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-extrabold text-slate-700">{localText('Upload Photo File', '选择本地文件或拍摄照片')}</span>
                            <span className="text-[9.5px] text-slate-400 font-medium">{localText('Drag image here, or click to browse', '或将图片拖拽到这里即刻发布')}</span>
                          </div>
                        )}
                      </div>

                      {/* URL input field collapsed as backup optional toggle */}
                      <div className="pt-1.5">
                        <details className="group">
                          <summary className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer list-none focus:outline-none flex items-center gap-1 font-bold">
                            <span>🔗 {localText('Or use external URL instead...', '或者使用外部网络图片 URL...')}</span>
                          </summary>
                          <input
                            type="text"
                            placeholder="https://images.unsplash.com/photo-..."
                            value={editingProduct.imageUrl || ''}
                            onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                            className="w-full text-xs font-bold p-2.5 mt-1.5 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none transition font-mono tracking-tight text-slate-600"
                          />
                        </details>
                      </div>
                    </div>

                    {/* Part E: Editorial detail description */}
                    <div className="space-y-1.5 text-left">
                      <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{localText('SEO Details Description', '商品卖点文案详情')}</label>
                      <textarea
                        rows={3}
                        value={editingProduct.description || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                        placeholder="Provide deep product highlights..."
                        className="w-full text-xs font-bold p-3 bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-purple-600 transition"
                      />
                    </div>

                    {/* Submit action rows */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProductModalOpen(false);
                          setEditingProduct(null);
                          setAiProductError('');
                        }}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold rounded-xl transition cursor-pointer"
                      >
                        {localText('Cancel', '放弃返回')}
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-neutral-905 hover:bg-neutral-900 bg-slate-900 text-white font-extrabold rounded-xl transition cursor-pointer"
                      >
                        {localText('Save and Publish', '保存并发布到架上')}
                      </button>
                    </div>
                  </form>

                  {/* COPILOT STUDIO COLLAPSED ASSISTANT */}
                  <div className="pt-4 border-t border-slate-200 space-y-3 bg-slate-50/50 p-4 rounded-2xl">
                    <div className="flex items-center gap-1 text-purple-600">
                      <Sparkles className="w-4 h-4 stroke-[2.2]" />
                      <span className="font-extrabold text-xs uppercase tracking-wider">{localText('AI Intelligence Copilot Studio', '双语智脑创意精修协理')}</span>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1 text-left">
                        <textarea
                          rows={2}
                          value={aiProductObjective}
                          onChange={(e) => setAiProductObjective(e.target.value)}
                          placeholder="e.g. matte headphones, 40 hours battery life, noise cancelling..."
                          className="w-full text-xs font-bold p-3 bg-white border border-slate-200 rounded-xl focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <span>{localText('Tone:', '调性:')}</span>
                          <select
                            value={aiProductTone}
                            onChange={(e) => setAiProductTone(e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-700 font-bold"
                          >
                            <option value="Sophisticated">Sophisticated (Elegant)</option>
                            <option value="Excited">Urgent (Persuasive)</option>
                            <option value="Minimalist">Minimalist</option>
                          </select>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={generateAICopywriting}
                            disabled={isGeneratingProductDescription}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer transition active:scale-95"
                          >
                            {isGeneratingProductDescription ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <>
                                <Sparkles className="w-3 h-3" /> {localText('Write Description', '一键润色详情')}
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={generateAIProductImage}
                            disabled={isGeneratingProductImage}
                            className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer transition active:scale-95"
                          >
                            {isGeneratingProductImage ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <>
                                <ImageIcon className="w-3 h-3" /> {localText('Draw Photo', '智脑自动画图')}
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {aiProductError && (
                        <p className="text-red-500 font-semibold flex items-center gap-1 text-[11px] bg-red-50 p-2.5 rounded-lg border border-red-100">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {aiProductError}
                        </p>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
