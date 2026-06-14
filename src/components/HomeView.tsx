import React, { useState, useEffect } from 'react';
import { 
  Sparkle, Sparkles, MessageSquare, ArrowUp, RefreshCw, ChevronRight, 
  TrendingUp, ShoppingCart, CreditCard, Users, PlusCircle, ShoppingBag
} from 'lucide-react';
import { ChatMessage, Product, Order } from '../types';

interface HomeViewProps {
  orders: Order[];
  products: Product[];
  campaigns: any[];
  totalRevenue: number;
  pendingRevenue: number;
  fulfilledCount: number;
  averageValue: number;
  localText: (en: string, zh: string) => string;
  settings: any;
  setActiveTab: (tab: any) => void;
  messages: ChatMessage[];
  input: string;
  setInput: (val: string) => void;
  isTyping: boolean;
  onSend: (customPrompt?: string) => void;
  endRef: React.RefObject<HTMLDivElement | null>;
  onClearChat: () => void;
}

export function HomeView({
  orders,
  products,
  totalRevenue,
  fulfilledCount,
  averageValue,
  messages,
  input,
  setInput,
  isTyping,
  onSend,
  endRef,
  onClearChat
}: HomeViewProps) {
  const [chatActive, setChatActive] = useState(false);
  const [barIndex, setBarIndex] = useState(4); // default index

  const weekRevenue = [1200, 1800, 900, 2200, 3100, 1500, 2600];
  const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  const prompts = [
    { name: '分析趋势', desc: '诊断本周经营状态', text: '请分析最近一周的销量走势并给出后续备货建议' },
    { name: '库存预警', desc: '找出急需补货类目', text: '找出目前在库库存低于安全线15个的风险商品' },
    { name: '营销方案', desc: '生成限时打折活动', text: '制定一个面向流失用户的节日专属返场折扣方案' },
    { name: '寻找爆款', desc: '抓取海外流行选品', text: '对比目前最流行的简约设计风格推荐3个出海爆品' }
  ];

  const recents = [
    { title: '销量诊断', text: '诊断本季主推爆款' },
    { title: '文案优化', text: '优化出海商品名' },
    { title: '定价策略', text: '自适应利润测算' }
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#f8fafc]">
      
      {/* 顶部导航标题区 */}
      <div className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center">
            <Sparkle className="w-4 h-4 text-[#10b981]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-slate-800 leading-none">智脑首页</h1>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">在线</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {chatActive ? (
            <button
              onClick={() => setChatActive(false)}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer transition"
            >
              返回简报
            </button>
          ) : (
            <button
              onClick={() => setChatActive(true)}
              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold border border-indigo-100/50 flex items-center gap-1.5 cursor-pointer transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              发起提问
            </button>
          )}
          {messages.length > 1 && (
            <button
              onClick={onClearChat}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {chatActive ? (
        /* AI 智脑专家问答面板 */
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
            <div className="max-w-2xl mx-auto space-y-4">
              {messages.map((m) => {
                const isUser = m.role === 'user';
                return (
                  <div key={m.id} className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-slate-950 flex items-center justify-center text-white shrink-0 border border-slate-800">
                        <Sparkles className="w-4 h-4 text-[#10b981]" />
                      </div>
                    )}
                    <div className={`max-w-[85%] rounded-[16px] px-4 py-3 text-xs leading-relaxed ${
                      isUser ? 'bg-slate-900 text-white rounded-tr-none shadow-sm' : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none shadow-sm'
                    }`}>
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    </div>
                  </div>
                );
              })}
              {isTyping && (
                <div className="flex items-start gap-3 justify-start">
                  <div className="w-8 h-8 rounded-xl bg-slate-950 flex items-center justify-center text-white shrink-0 border border-slate-800">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#10b981]" />
                  </div>
                  <div className="rounded-xl px-4 py-3 bg-white border border-slate-100 text-slate-400 text-xs shadow-sm">
                    智脑计算中
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>

          {/* 输入安全发送栏 (输入框圆角20) */}
          <div className="p-4 bg-white border-t border-slate-100 shrink-0">
            <div className="max-w-2xl mx-auto bg-slate-50 border border-slate-200/80 rounded-[20px] p-2 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSend();
                }}
                placeholder="发送工作令..."
                className="flex-1 bg-transparent border-none text-xs text-slate-800 focus:outline-none focus:ring-0 px-3 py-2"
              />
              <button
                onClick={() => onSend()}
                disabled={!input.trim() || isTyping}
                className="w-8 h-8 bg-slate-900 hover:bg-slate-800 text-white rounded-xl flex items-center justify-center transition disabled:opacity-35 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 智能简报桌面 */
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          
          {/* Hero 模块 */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900">你好主理人 👋</h2>
              <p className="text-slate-400 text-xs">店铺状况优良</p>
            </div>
            <div 
              onClick={() => setChatActive(true)}
              className="bg-slate-50 hover:bg-slate-100 border border-slate-200/50 rounded-[20px] px-4 py-2 flex items-center justify-between text-xs text-slate-400 cursor-pointer w-full md:max-w-xs transition font-medium"
            >
              <span>发起决策支持提问...</span>
              <div className="bg-slate-900 text-white w-6 h-6 rounded-lg flex items-center justify-center">
                <ArrowUp className="w-3 h-3" />
              </div>
            </div>
          </div>

          {/* 推荐问题 (限卡片规范: 图标, 标题, 副标题, 操作; 每个必须有) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">智脑推荐</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {prompts.map((p, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-100 p-4 rounded-2xl flex flex-col justify-between space-y-3 shadow-sm hover:shadow transition"
                >
                  <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{p.name}</h4>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{p.desc}</p>
                  </div>
                  <button
                    onClick={() => {
                      setChatActive(true);
                      onSend(p.text);
                    }}
                    className="w-full text-center py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[10px] font-bold rounded-xl transition cursor-pointer border border-slate-100"
                  >
                    即刻执行
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 数据概览 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">成交总额</span>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="mt-2">
                <h4 className="text-lg font-black text-slate-800">¥{totalRevenue}</h4>
                <p className="text-[9px] text-[#10b981] font-bold">本周平稳增长</p>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">累积单量</span>
                <ShoppingCart className="w-3.5 h-3.5 text-indigo-500" />
              </div>
              <div className="mt-2">
                <h4 className="text-lg font-black text-slate-800">{orders.length}单</h4>
                <p className="text-[9px] text-indigo-500 font-bold">已妥投 {fulfilledCount}单</p>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">笔均客单</span>
                <CreditCard className="w-3.5 h-3.5 text-purple-500" />
              </div>
              <div className="mt-2">
                <h4 className="text-lg font-black text-slate-800">¥{averageValue}</h4>
                <p className="text-[9px] text-[#10b981] font-bold">高溢价定位</p>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">活跃顾客</span>
                <Users className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <div className="mt-2">
                <h4 className="text-lg font-black text-slate-800">{products.length}款</h4>
                <p className="text-[9px] text-amber-500 font-bold">在售丰富度优</p>
              </div>
            </div>
          </div>

          {/* 趋势与活动诊断 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* 趋势柱状图卡片 */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 md:col-span-2 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-xs">周营业额分布</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">点击查阅详细</p>
                </div>
                <span className="text-[10px] bg-slate-50 border border-slate-100 px-2 py-1 rounded font-mono font-bold text-indigo-600">
                  日均较佳
                </span>
              </div>

              <div className="h-32 flex items-end justify-between gap-3 px-1 pt-4 text-center">
                {weekRevenue.map((val, idx) => {
                  const maxVal = Math.max(...weekRevenue);
                  const hPercent = (val / maxVal) * 100;
                  const isS = barIndex === idx;

                  return (
                    <button
                      key={idx}
                      onClick={() => setBarIndex(idx)}
                      className="flex-1 flex flex-col items-center gap-2 group cursor-pointer focus:outline-none"
                    >
                      <div className="relative w-full flex justify-center">
                        <span className={`absolute -top-6 text-[9px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded shadow whitespace-nowrap z-10 transition-opacity ${
                          isS ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}>
                          ¥{val}
                        </span>
                        <div
                          style={{ height: `${hPercent}%` }}
                          className={`w-full max-w-[20px] min-h-[8px] rounded-t-md transition-all duration-300 ${
                            isS ? 'bg-slate-900 shadow-md' : 'bg-slate-100 group-hover:bg-slate-200'
                          }`}
                        />
                      </div>
                      <span className={`text-[9px] font-bold ${isS ? 'text-slate-900' : 'text-slate-400'}`}>
                        {weekDays[idx]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 离线会话/最近活动存档 (必须符合卡片规范: 有图标、标题、副标题、操作) */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-sm">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-800">历史提问</h4>
                <p className="text-[10px] text-slate-400 leading-tight">快速调取历史决策模型</p>
              </div>

              <div className="space-y-2">
                {recents.map((rc, rIdx) => (
                  <button
                    key={rIdx}
                    onClick={() => {
                      setChatActive(true);
                      onSend(rc.text);
                    }}
                    className="w-full p-2.5 text-left bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100 transition flex items-center justify-between text-[11px] font-bold text-slate-700 group cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{rc.title}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition" />
                  </button>
                ))}
              </div>

              <div className="p-2 bg-emerald-50 rounded-xl text-[10px] text-emerald-800 font-bold border border-emerald-100 pb-2">
                智脑通过商品库存实时自我迭代
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
