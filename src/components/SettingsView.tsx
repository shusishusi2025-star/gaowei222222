import React, { useState, useEffect } from 'react';
import {
  Store,
  MapPin,
  Palette,
  Globe,
  Languages,
  CreditCard,
  ShoppingBag,
  Truck,
  Percent,
  Mail,
  Shield,
  FileText,
  Database,
  Check,
  Sparkles,
  CloudLightning
} from 'lucide-react';
import { StoreSettings } from '../types';
import { StoreAndBranding } from './settings/StoreAndBranding';
import { TransactionSettings } from './settings/TransactionSettings';
import { ComplianceAndData } from './settings/ComplianceAndData';

interface SettingsViewProps {
  settings: StoreSettings;
  onUpdateSettings: (s: StoreSettings) => void;
  localText: (en: string, zh: string) => string;
}

export const DEFAULT_ADVANCED_SETTINGS = {
  name: '自店',
  supportEmail: 'shop@test.com',
  phone: '13812345678',
  address: {
    street: '西湖大道88号',
    city: '杭州市',
    postalCode: '310000',
    country: '中国'
  },
  currency: 'CNY',
  timezone: 'GMT+8 (北京时间)',
  unit: 'Metric (公制)',
  status: 'Open',

  shopifyPaymentsEnabled: true,
  testMode: true,
  thirdPartyPayments: {
    paypal: { enabled: true, email: 'paypal@test.com' },
    alipay: { enabled: true, pnt: 'alipay@test.com' },
    wechat: { enabled: false, pnt: '' }
  },
  manualPayments: {
    bankTransfer: { enabled: true, instructions: '工商银行: 62220212020202022' },
    cod: { enabled: false, details: '' }
  },

  checkoutAccounts: 'Optional',
  checkoutForm: {
    nameRequired: true,
    phoneRequired: true,
    addressRequired: true
  },
  tippingEnabled: true,
  tippingPercentages: [10, 15, 20],
  orderNoteEnabled: true,
  abandonedRecoveryEnabled: true,
  abandonedRecoveryDelay: 1,

  shippingZones: [
    { id: '1', name: '全国内陆区', type: 'domestic', rate: 0 },
    { id: '2', name: '海外空运区', type: 'intl', rate: 120 }
  ],
  freeShippingThreshold: 299,
  localDeliveryEnabled: true,
  localPickupEnabled: true,
  carrierFedexEnabled: true,
  carrierDhlEnabled: true,

  taxRate: 8.5,
  taxAutoCalculate: true,
  taxInclusive: false,
  taxDigitalGoods: false,
  taxOverrides: [
    { country: '美国', rate: 10 },
    { country: '日本', rate: 8 }
  ],

  markets: [
    { id: '1', name: '主打亚太', currency: 'CNY', lang: '中文', domain: 'cn.store.com', active: true, pricingAdjustment: 0 },
    { id: '2', name: '欧美高端', currency: 'USD', lang: 'English', domain: 'us.store.com', active: true, pricingAdjustment: 15 }
  ],

  brandLogoSquare: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=150&q=80',
  brandLogoWide: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=400&q=80',
  brandPrimaryColor: '#10b981',
  brandSecondaryColor: '#6366f1',
  brandCoverImage: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=1200&q=80',
  brandBio: '传达东方器物之美',

  notifyEnabled: true,
  notifyTemplates: {
    orderConfirm: true,
    shippingShipped: true,
    orderRefunded: true
  },
  notifyStaffEmails: ['staff@test.com'],
  notifySmsEnabled: true,

  customDomain: 'mystore.com',
  primaryRedirect: true,
  domainsList: ['mystore.com', 'shop.mystore.com'],

  defaultLang: 'Chinese',
  activeLangs: ['Chinese', 'English'],

  staffAccounts: [
    { id: 's-1', name: '店长张三', email: 'zhang@test.com', role: 'Merchant', permissions: ['orders', 'products', 'settings'] },
    { id: 's-2', name: '客服李四', email: 'li@test.com', role: 'Staff', permissions: ['orders'] }
  ],

  refundPolicy: '我们提供自签收之日起 7 天无理由退换货服务。',
  privacyPolicy: '您的隐私权对我们至关重要。我们绝不向第三方透露或售卖您的任何信息。',
  termsOfService: '使用本服务即表示您同意本商店的所有服务细则。',
  shippingPolicy: '订单将在 48 小时内完成打包并发货，内陆地区 3-5 天妥投。',

  metafields: [
    { id: 'm-1', target: 'products', key: 'materials', type: 'text', value: '景德镇高岭土成泥/纯手工绘制拉坯' }
  ],
  metaobjects: [
    { id: 'mo-1', type: 'Story', fields: [{ name: '创始人寄语', type: 'text', value: '匠心雕琢，器物自鸣' }] }
  ],

  locations: [
    { id: 'l-1', name: '杭州一号分部仓', address: '西湖街道西湖大道88号', priority: 1 },
    { id: 'l-2', name: '上海二号备货中心', address: '黄浦区延安东路45号', priority: 2 }
  ]
};

export function SettingsView({
  settings,
  onUpdateSettings,
  localText
}: SettingsViewProps) {
  // Active Tab Selected
  const [activeTab, setActiveTab] = useState('详情');
  const [showToast, setShowToast] = useState(false);

  // Advanced Settings state
  const [advSettings, setAdvSettings] = useState(() => {
    const saved = localStorage.getItem('orion_shopify_settings_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_ADVANCED_SETTINGS;
      }
    }
    return DEFAULT_ADVANCED_SETTINGS;
  });

  // Save changes locally and alert parent
  const handleUpdate = (updated: any) => {
    setAdvSettings(updated);
    localStorage.setItem('orion_shopify_settings_v2', JSON.stringify(updated));

    // Synchronize parent standard properties
    onUpdateSettings({
      ...settings,
      name: updated.name || settings.name,
      currency: updated.currency || settings.currency,
      supportEmail: updated.supportEmail || settings.supportEmail,
      taxRate: updated.taxRate !== undefined ? updated.taxRate : settings.taxRate,
      language: updated.defaultLang || settings.language,
      themeColor: updated.brandPrimaryColor || settings.themeColor
    });

    // Provide instant responsive feedback
    setShowToast(true);
    const timer = setTimeout(() => setShowToast(false), 2000);
    return () => clearTimeout(timer);
  };

  // Grouped Sidebar items for easy navigation - strictly ≤ 4 characters
  const settingGroups = [
    {
      group: '店铺管理',
      items: [
        { name: '详情', icon: Store },
        { name: '位置', icon: MapPin },
        { name: '品牌', icon: Palette },
        { name: '域名', icon: Globe },
        { name: '语言', icon: Languages }
      ]
    },
    {
      group: '交易结算',
      items: [
        { name: '付款', icon: CreditCard },
        { name: '结账', icon: ShoppingBag },
        { name: '配送', icon: Truck },
        { name: '税费', icon: Percent }
      ]
    },
    {
      group: '多维安全',
      items: [
        { name: '市场', icon: Globe },
        { name: '通知', icon: Mail },
        { name: '权限', icon: Shield },
        { name: '政策', icon: FileText },
        { name: '数据', icon: Database }
      ]
    }
  ];

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50 font-sans p-4 sm:p-8 space-y-8 pb-20 justify-start relative">
      
      {/* Upper header action section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1 text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">设置</h1>
          <p className="text-slate-400 text-xs font-medium">配置全局店铺所有核心业务属性</p>
        </div>
        <div className="flex items-center gap-2 bg-[#10b981]/15 text-emerald-800 text-[11px] font-black px-3 py-1.5 rounded-full">
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-emerald-500" />
          <span>Shopify Engine</span>
        </div>
      </div>

      {/* Main split tab layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Hand Tab Selector Panel */}
        <div className="lg:col-span-1 bg-white border border-slate-100 rounded-[24px] p-4 space-y-6">
          {settingGroups.map((grp) => (
            <div key={grp.group} className="space-y-2">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 px-3 block text-left">
                {grp.group}
              </span>
              <div className="space-y-1">
                {grp.items.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.name;
                  return (
                    <button
                      key={tab.name}
                      onClick={() => setActiveTab(tab.name)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[16px] text-xs font-bold transition-all text-left group cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white shadow-md'
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-950'
                      }`}
                    >
                      <Icon className={`w-4 h-4 transition-colors ${active ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-800'}`} />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Right Hand Sub-Form Panels */}
        <div className="lg:col-span-3">
          {['详情', '位置', '品牌', '域名', '语言'].includes(activeTab) && (
            <StoreAndBranding
              data={advSettings}
              onChange={handleUpdate}
              subtab={activeTab}
            />
          )}

          {['付款', '结账', '配送', '税费', '市场'].includes(activeTab) && (
            <TransactionSettings
              data={advSettings}
              onChange={handleUpdate}
              subtab={activeTab}
            />
          )}

          {['通知', '权限', '政策', '数据'].includes(activeTab) && (
            <ComplianceAndData
              data={advSettings}
              onChange={handleUpdate}
              subtab={activeTab}
            />
          )}
        </div>

      </div>

      {/* Dynamic Saving Success Toast Notifications */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-[16px] border border-slate-800 shadow-xl flex items-center gap-2.5 max-w-xs text-xs font-bold animate-fade-in animate-none">
          <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
            <Check className="w-3 h-3 text-white stroke-[3px]" />
          </div>
          <span>设置参数已实时自动同步</span>
        </div>
      )}

    </div>
  );
}
