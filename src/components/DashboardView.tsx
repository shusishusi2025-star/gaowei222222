import React, { useState } from 'react';
import { 
  TrendingUp, 
  ShoppingCart, 
  CreditCard, 
  Activity, 
  Sparkles, 
  Plus, 
  Settings, 
  Search, 
  ArrowRight,
  Package,
  Boxes,
  Bell
} from 'lucide-react';
import { Order, Product, Campaign } from '../types';

interface DashboardViewProps {
  orders: Order[];
  products: Product[];
  campaigns: Campaign[];
  totalRevenue: number;
  pendingRevenue: number;
  fulfilledCount: number;
  averageValue: number;
  localText: (en: string, zh: string) => string;
  settings: any;
  setActiveTab: (tab: any) => void;
}

export function DashboardView({
  orders,
  products,
  campaigns,
  totalRevenue,
  pendingRevenue,
  fulfilledCount,
  averageValue,
  localText,
  settings,
  setActiveTab
}: DashboardViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const currencySymbol = settings.currency === 'USD' ? '$' : settings.currency === 'CNY' ? '¥' : '$';

  // Dynamic filter for simple interaction
  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50/50 p-4 md:p-8 space-y-6 text-left font-sans">
      
      {/* 1. HERO AREA - ROUNDED-24 */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white p-6 md:p-8 rounded-[24px] shadow-sm select-none border border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.15),transparent)] pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-[10px] font-black uppercase text-slate-200 tracking-wider">核心看板</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            店铺大盘
          </h1>
          <p className="text-slate-400 text-xs font-medium leading-none">
            实时数据报告
          </p>
        </div>
      </div>

      {/* 2. SEARCH ENTRANCE - ROUNDED-20 */}
      <div className="relative select-none">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="查找订单"
          className="w-full text-xs font-bold pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-[20px] focus:outline-none focus:border-indigo-500 shadow-xs transition duration-150 text-slate-705 placeholder-slate-400"
        />
      </div>

      {/* 3. QUICK SHORTCUTS - ROUNDED-16 FOR CARDS */}
      <div className="space-y-3">
        <h3 className="text-xs font-black text-slate-800 tracking-wider pl-1">
          快捷入口
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Item 1 */}
          <div 
            onClick={() => setActiveTab('products')}
            className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs hover:shadow-md transition duration-200 cursor-pointer flex flex-col justify-between min-h-[110px]"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </div>
              <button className="text-[10px] text-indigo-600 font-extrabold bg-indigo-50 px-2 py-0.5 rounded-lg">
                去发布
              </button>
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-800">上架新品</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">发布产品</p>
            </div>
          </div>

          {/* Item 2 */}
          <div 
            onClick={() => setActiveTab('orders')}
            className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs hover:shadow-md transition duration-200 cursor-pointer flex flex-col justify-between min-h-[110px]"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <button className="text-[10px] text-emerald-600 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-lg">
                去处理
              </button>
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-800">订单详情</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">查看账单</p>
            </div>
          </div>

          {/* Item 3 */}
          <div 
            onClick={() => setActiveTab('marketing')}
            className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs hover:shadow-md transition duration-200 cursor-pointer flex flex-col justify-between min-h-[110px]"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <button className="text-[10px] text-purple-600 font-extrabold bg-purple-50 px-2 py-0.5 rounded-lg">
                去营销
              </button>
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-800">营销活动</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">开展推广</p>
            </div>
          </div>

          {/* Item 4 */}
          <div 
            onClick={() => setActiveTab('settings')}
            className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs hover:shadow-md transition duration-200 cursor-pointer flex flex-col justify-between min-h-[110px]"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Settings className="w-4 h-4" />
              </div>
              <button className="text-[10px] text-rose-600 font-extrabold bg-rose-50 px-2 py-0.5 rounded-lg">
                去配置
              </button>
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-800">基本设置</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">修改参数</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. DATA OVERVIEW - ROUNDED-16 FOR CARDS */}
      <div className="space-y-3">
        <h3 className="text-xs font-black text-slate-800 tracking-wider pl-1">
          数据概览
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Revenue */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50/50 px-2.5 py-0.5 rounded-full">
                已结款项
              </span>
            </div>
            <div className="mt-4 space-y-1">
              <h4 className="text-xs font-extrabold text-slate-450 uppercase leading-none">店铺营收</h4>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-slate-900 tracking-tight">{currencySymbol}{totalRevenue}</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">本月实收额</p>
            </div>
          </div>

          {/* Card 2: Orders */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50/50 px-2.5 py-0.5 rounded-full">
                代签订单
              </span>
            </div>
            <div className="mt-4 space-y-1">
              <h4 className="text-xs font-extrabold text-slate-450 uppercase leading-none">成交订单</h4>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-slate-900 tracking-tight">{orders.length}</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">已付款订单</p>
            </div>
          </div>

          {/* Card 3: AOV */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <span className="text-[10px] text-purple-600 font-bold bg-purple-50/50 px-2.5 py-0.5 rounded-full">
                客单消费
              </span>
            </div>
            <div className="mt-4 space-y-1">
              <h4 className="text-xs font-extrabold text-slate-450 uppercase leading-none">每单均价</h4>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-slate-900 tracking-tight">{currencySymbol}{averageValue}</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">笔单均价</p>
            </div>
          </div>

          {/* Card 4: Fulfillment */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <span className="text-[10px] text-amber-600 font-bold bg-amber-50/50 px-2.5 py-0.5 rounded-full">
                送达妥投
              </span>
            </div>
            <div className="mt-4 space-y-1">
              <h4 className="text-xs font-extrabold text-slate-450 uppercase leading-none">配送履约</h4>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-slate-900 tracking-tight">
                  {orders.length > 0 ? Math.round((fulfilledCount / orders.length) * 100) : 100}%
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">发货妥投率</p>
            </div>
          </div>
        </div>
      </div>

      {/* 5. TWO COLUMN LOWER GRIDS (RECOMMENDED CONTENT / RECENT ACTIVITY) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* RECOMMENDED CONTENT - MATCHING "每个卡片必须：图标、标题、副标题、操作" */}
        <div className="space-y-3">
          <h3 className="text-xs font-black text-slate-800 tracking-wider pl-1">
            推荐内容
          </h3>
          <div className="space-y-3">
            {/* Recommendation 1 */}
            <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs flex items-center justify-between gap-3 hover:shadow-md transition duration-150">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-black text-slate-800">智脑助手</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-none">AI 生成文案</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveTab('marketing')}
                className="bg-purple-50 hover:bg-purple-100 text-purple-600 text-[10px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition shrink-0"
              >
                全自动
              </button>
            </div>

            {/* Recommendation 2 */}
            <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs flex items-center justify-between gap-3 hover:shadow-md transition duration-150">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <Boxes className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-black text-slate-800">库存警戒</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-none">低库存警告</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveTab('products')}
                className="bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition shrink-0"
              >
                去补货
              </button>
            </div>
          </div>
        </div>

        {/* RECENT ACTIVITY */}
        <div className="space-y-3">
          <h3 className="text-xs font-black text-slate-800 tracking-wider pl-1">
            最近活动
          </h3>
          <div className="space-y-3">
            {/* Dynamic Activity 1 */}
            {orders.length > 0 ? (
              <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs flex items-center justify-between gap-3 hover:shadow-md transition duration-150">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <ShoppingCart className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-black text-slate-800">订单支付</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-none">买家付款成</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveTab('orders')}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-[10px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition shrink-0"
                >
                  去处理
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <Bell className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-black text-slate-205">暂无活动</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-none">静待买家临</p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-350">等待中</span>
              </div>
            )}

            {/* Dynamic Activity 2 */}
            {products.length > 0 ? (
              <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs flex items-center justify-between gap-3 hover:shadow-md transition duration-150">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Package className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-black text-slate-800">商品上新</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-none">新商品就绪</p>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveTab('products')}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-[10px] font-black px-3 py-1.5 rounded-xl cursor-pointer transition shrink-0"
                >
                  看详情
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Package className="w-4.5 h-4.5" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-black text-slate-800">暂无新品</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-none">商品列表空</p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-350">去添加</span>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
