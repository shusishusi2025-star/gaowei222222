import React from 'react';
import { Sparkles, ArrowUp, Paperclip, Globe, SlidersHorizontal, Loader2 } from 'lucide-react';
import { ChatMessage, Product, Order, StoreSettings } from '../types';

interface ChatViewProps {
  messages: ChatMessage[];
  input: string;
  setInput: (val: string) => void;
  isTyping: boolean;
  onSend: (customPrompt?: string) => void;
  endRef: React.RefObject<HTMLDivElement | null>;
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
  localText: (en: string, zh: string) => string;
}

export function ChatView({
  messages,
  input,
  setInput,
  isTyping,
  onSend,
  endRef,
  products,
  orders,
  settings,
  localText
}: ChatViewProps) {
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const quickActions = [
    {
      title: localText('Store Overview', '业绩整体简报'),
      desc: localText('Get a summary of your store', '深度透视本周销量与经营状态'),
      icon: (
        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
          📊
        </div>
      ),
      prompt: localText(
        "Generate a diagnostic operational report analyzing our live inventory catalogue and latest transaction revenues. Highlight any key recommendations to boost growth.",
        "深入透视我们本周的店铺营业和商品销售表现，提出战略性经营优化建议。"
      )
    },
    {
      title: localText('Product Ideas', '选品爆款策划'),
      desc: localText('Suggest winning products', '基于热销趋势发掘新品灵感'),
      icon: (
        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
          💡
        </div>
      ),
      prompt: localText(
        "Based on recent consumer lifestyle trends, propose 3 highly innovative, premium products that fit our store's catalog direction, including target pricing and SEO keywords.",
        "针对当前年轻一代生活方式潮流，推荐 3 款适合我们店铺上架的创意爆款新品，提供定价以及种草关键字。"
      )
    },
    {
      title: localText('Marketing Plan', '促销折扣排期'),
      desc: localText('Create a marketing strategy', '自动策划并一键部署营销玩法'),
      icon: (
        <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
          📢
        </div>
      ),
      prompt: localText(
        "Design an engaging seasonal promo newsletter and coupon recommendation strategy. Tailor it to current retail segments to maximize shopping conversion rates.",
        "帮我策划一份高点击率的节日限时优惠促销方案，包含折扣策略与小红书带货文案推荐。"
      )
    },
    {
      title: localText('Sales Analysis', '漏斗转化诊断'),
      desc: localText('Analyze sales and trends', '审计支付周期与买家复购路径'),
      icon: (
        <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
          📈
        </div>
      ),
      prompt: localText(
        "Evaluate our sales conversion data, check active listings and pending orders, and outline actionable steps to double average check values (AOV).",
        "审计当前的订单支付表现和库存结构，并提供可行的订单连带率提升包（提升 AOV 笔均单价）。"
      )
    },
    {
      title: localText('Content Writer', 'SEO 详情文案'),
      desc: localText('Write product descriptions', '秒级生成高转化率商品文案'),
      icon: (
        <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
          ✍️
        </div>
      ),
      prompt: localText(
        "Write a highly engaging, emotional and descriptive SEO advertisement copy for our leading catalog products to inspire purchase intent.",
        "精选一款我们店现有的特色商品，为其撰写极具感染力、适合多平台营销的奢华感详情页说明文案。"
      )
    }
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#f9fafb]">
      {/* Scrollable messages container */}
      <div className="flex-1 overflow-y-auto px-4 py-8 md:px-8 space-y-8">
        
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {/* AI Avatar */}
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center text-white shrink-0 shadow-sm">
                    <Sparkles className="w-4 h-4 text-[#10b981]" />
                  </div>
                )}

                {/* Bubble body */}
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser 
                    ? 'bg-neutral-800 text-white rounded-tr-none font-medium' 
                    : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none shadow-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <span className={`block text-[10px] mt-1.5 ${isUser ? 'text-slate-400 text-right' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-start gap-4 justify-start">
              <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center text-white shrink-0 shadow-sm">
                <Loader2 className="w-4 h-4 animate-spin text-[#10b981]" />
              </div>
              <div className="max-w-[80%] rounded-2xl px-5 py-3.5 bg-white border border-slate-100 text-slate-400 text-xs flex items-center gap-2 rounded-tl-none shadow-sm font-medium">
                <span className="font-semibold">{localText('AI is thinking...', 'AI 正在撰写中...')}</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

      </div>

      {/* Prompts input block */}
      <div className="px-4 py-3 bg-transparent shrink-0 space-y-2.5">
        <div className="max-w-2xl mx-auto bg-white border border-slate-200/80 rounded-3xl shadow-md p-2.5 space-y-2">
          {/* Main textarea input element */}
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={localText('Ask me anything...', '给 AI 发出口令：例如“诊断整体销量”、“生成优惠码 GIFT10”、“帮陶瓷套装写文案”...')}
            rows={2}
            className="w-full text-sm font-medium text-slate-800 bg-transparent border-none placeholder-slate-400 resize-none focus:outline-none focus:ring-0 px-2 pt-1"
          />

          {/* Sub Row Actions */}
          <div className="flex items-center justify-between border-t border-slate-50 pt-2 px-1">
            <div className="flex items-center gap-1.5 text-slate-400">
              <button className="p-2 hover:bg-slate-50 hover:text-slate-600 rounded-full transition-all duration-200 cursor-pointer">
                <Paperclip className="w-4.5 h-4.5" />
              </button>
              <button 
                onClick={() => onSend(localText("Perform a real-time diagnostic research evaluation of our store's current health status.", "进行实时的全店诊断战略检索"))}
                className="p-2 hover:bg-slate-50 hover:text-emerald-500 rounded-full transition-all duration-200 cursor-pointer"
                title={localText("Ground on Web Strategy Research", "接入智脑检索")}
              >
                <Globe className="w-4.5 h-4.5" />
              </button>
              <button className="p-2 hover:bg-slate-50 hover:text-slate-600 rounded-full transition-all duration-200 cursor-pointer">
                <SlidersHorizontal className="w-4.5 h-4.5" />
              </button>
            </div>

            <button
              onClick={() => onSend()}
              disabled={!input.trim() || isTyping}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                input.trim() && !isTyping
                  ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <ArrowUp className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* 4 Small Buttons in a single row right under the white card layout */}
        <div className="max-w-2xl mx-auto flex items-center justify-center gap-1.5 md:gap-2 flex-wrap">
          <button
            onClick={() => onSend(quickActions[0].prompt)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 hover:text-slate-900 font-extrabold text-[10px] md:text-xs rounded-xl transition-all shadow-sm flex items-center gap-1 border border-slate-200/30 cursor-pointer"
          >
            📊 {quickActions[0].title}
          </button>
          <button
            onClick={() => onSend(quickActions[1].prompt)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 hover:text-slate-900 font-extrabold text-[10px] md:text-xs rounded-xl transition-all shadow-sm flex items-center gap-1 border border-slate-200/30 cursor-pointer"
          >
            💡 {quickActions[1].title}
          </button>
          <button
            onClick={() => onSend(quickActions[2].prompt)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 hover:text-slate-900 font-extrabold text-[10px] md:text-xs rounded-xl transition-all shadow-sm flex items-center gap-1 border border-slate-200/30 cursor-pointer"
          >
            📢 {quickActions[2].title}
          </button>
          <button
            onClick={() => onSend(quickActions[3].prompt)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 hover:text-slate-900 font-extrabold text-[10px] md:text-xs rounded-xl transition-all shadow-sm flex items-center gap-1 border border-slate-200/30 cursor-pointer"
          >
            📈 {quickActions[3].title}
          </button>
        </div>
      </div>

    </div>
  );
}
