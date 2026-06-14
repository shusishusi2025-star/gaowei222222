import React, { useState, useEffect } from 'react';
import { Order, Customer, Product, DraftOrder, AbandonedCheckout } from '../types';
import { Language } from '../locales';
import { 
  Receipt, FileEdit, Trash2, Mail, CheckCircle2, 
  Plus, RefreshCw, Undo2, Ban, 
  Sparkles, Loader2, Phone, Search, ShoppingCart, UserCheck
} from 'lucide-react';

interface OrderAndCustomerHubProps {
  orders: Order[];
  customers: Customer[];
  products: Product[];
  currentLang: Language;
  dict: Record<string, string>;
  onUpdateOrders: (updated: Order[]) => void;
  onUpdateCustomers: (updated: Customer[]) => void;
}

export function OrderAndCustomerHub({
  orders,
  customers,
  products,
  currentLang,
  dict,
  onUpdateOrders,
  onUpdateCustomers
}: OrderAndCustomerHubProps) {
  // 🔘 顶部主Tab (≤4字)
  // '订单' | '草稿' | '废弃' | '退换' | '客户'
  const [activeTab, setActiveTab] = useState<'订单' | '草稿' | '废弃' | '退换' | '客户'>('订单');

  // 🔍 过滤器
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('全部');

  // 📝 详情选中对象
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedDraftOrder, setSelectedDraftOrder] = useState<DraftOrder | null>(null);
  const [selectedAbandoned, setSelectedAbandoned] = useState<AbandonedCheckout | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // ➕ 创建草稿模态框
  const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
  const [draftCustName, setDraftCustName] = useState('');
  const [draftCustEmail, setDraftCustEmail] = useState('');
  const [draftItems, setDraftItems] = useState<{ prodId: string; qty: number }[]>([]);

  // 🤖 AI 智能回复/写邮件状态
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDraftResult, setAiDraftResult] = useState('');
  const [aiSuccessMsg, setAiSuccessMsg] = useState('');

  // 💾 本地数据自驱动
  const [draftOrders, setDraftOrders] = useState<DraftOrder[]>([]);
  const [abandonedCheckouts, setAbandonedCheckouts] = useState<AbandonedCheckout[]>([]);

  // 初始化草稿与废弃结账 (严格绑定localStorage)
  useEffect(() => {
    const savedDrafts = localStorage.getItem('orion_shopify_draft_orders_v2');
    const savedAban = localStorage.getItem('orion_shopify_abandoned_v2');

    if (savedDrafts) {
      setDraftOrders(JSON.parse(savedDrafts));
    } else {
      const initialDrafts: DraftOrder[] = [
        {
          id: 'DFT-9801',
          customerName: '王凡',
          customerEmail: 'wangfan@test.com',
          amount: 250,
          status: 'Draft',
          date: '2026-06-12',
          itemsList: [{ name: '陶瓷盖碗', qty: 1, price: 250 }]
        },
        {
          id: 'DFT-9802',
          customerName: '李静',
          customerEmail: 'lijing@test.com',
          amount: 198,
          status: 'Draft',
          date: '2026-06-13',
          itemsList: [{ name: '手工茶杯', qty: 1, price: 198 }]
        }
      ];
      setDraftOrders(initialDrafts);
      localStorage.setItem('orion_shopify_draft_orders_v2', JSON.stringify(initialDrafts));
    }

    if (savedAban) {
      setAbandonedCheckouts(JSON.parse(savedAban));
    } else {
      const initialAban: AbandonedCheckout[] = [
        {
          id: 'ABN-3041',
          customerName: '陈伟',
          customerEmail: 'chenwei@test.com',
          phone: '13911122222',
          amount: 450,
          date: '2026-06-13',
          itemsList: [
            { name: '汝窑瓷壶', qty: 1, price: 250 },
            { name: '手工茶杯', qty: 1, price: 198 }
          ],
          recovered: false,
          recoveryEmailSent: false
        },
        {
          id: 'ABN-3042',
          customerName: '郭亮',
          customerEmail: 'guoliang@test.com',
          phone: '13866667777',
          amount: 198,
          date: '2026-06-14',
          itemsList: [{ name: '手工茶杯', qty: 1, price: 198 }],
          recovered: false,
          recoveryEmailSent: true
        }
      ];
      setAbandonedCheckouts(initialAban);
      localStorage.setItem('orion_shopify_abandoned_v2', JSON.stringify(initialAban));
    }
  }, []);

  // 保存变更Helper
  const persistDrafts = (newDrafts: DraftOrder[]) => {
    setDraftOrders(newDrafts);
    localStorage.setItem('orion_shopify_draft_orders_v2', JSON.stringify(newDrafts));
  };

  const persistAban = (newAban: AbandonedCheckout[]) => {
    setAbandonedCheckouts(newAban);
    localStorage.setItem('orion_shopify_abandoned_v2', JSON.stringify(newAban));
  };

  // 🔄 物品名库存同步递减Helper
  const decreaseProductStock = (itemName: string, qty: number) => {
    const matched = products.find(p => p.name === itemName);
    if (matched) {
      const updatedProds = products.map(p => {
        if (p.id === matched.id) {
          return { ...p, stock: Math.max(0, p.stock - qty) };
        }
        return p;
      });
      // 触发外部同步
      const localProds = localStorage.getItem('orion_shopify_products');
      if (localProds) {
        localStorage.setItem('orion_shopify_products', JSON.stringify(updatedProds));
      }
    }
  };

  // 🔄 物品名库存恢复递增Helper
  const increaseProductStock = (itemName: string, qty: number) => {
    const matched = products.find(p => p.name === itemName);
    if (matched) {
      const updatedProds = products.map(p => {
        if (p.id === matched.id) {
          return { ...p, stock: p.stock + qty };
        }
        return p;
      });
      const localProds = localStorage.getItem('orion_shopify_products');
      if (localProds) {
        localStorage.setItem('orion_shopify_products', JSON.stringify(updatedProds));
      }
    }
  };

  // 1️⃣ 订单状态流转与发货逻辑
  const handleFulfillOrder = (target: Order) => {
    const updated = orders.map(o => {
      if (o.id === target.id) {
        return { ...o, status: 'Shipped' as const };
      }
      return o;
    });
    onUpdateOrders(updated);
    if (selectedOrder?.id === target.id) {
      setSelectedOrder({ ...selectedOrder, status: 'Shipped' });
    }
  };

  const handleDeliverOrder = (target: Order) => {
    const updated = orders.map(o => {
      if (o.id === target.id) {
        return { ...o, status: 'Delivered' as const };
      }
      return o;
    });
    onUpdateOrders(updated);
    if (selectedOrder?.id === target.id) {
      setSelectedOrder({ ...selectedOrder, status: 'Delivered' });
    }
  };

  const handleCancelOrder = (target: Order) => {
    const updated = orders.map(o => {
      if (o.id === target.id) {
        return { ...o, status: 'Cancelled' as const };
      }
      return o;
    });
    onUpdateOrders(updated);
    if (selectedOrder?.id === target.id) {
      setSelectedOrder({ ...selectedOrder, status: 'Cancelled' });
    }
  };

  // 2️⃣ 手动创建草稿订单
  const handleAddDraftItem = () => {
    const activeProds = products.filter(p => p.status === 'Active');
    if (activeProds.length === 0) return;
    setDraftItems([...draftItems, { prodId: activeProds[0].id, qty: 1 }]);
  };

  const handleRemoveDraftItem = (index: number) => {
    setDraftItems(draftItems.filter((_, i) => i !== index));
  };

  const handleDraftItemChange = (index: number, field: 'prodId' | 'qty', value: any) => {
    const newItems = [...draftItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setDraftItems(newItems);
  };

  const handleSaveDraft = () => {
    if (!draftCustName || draftItems.length === 0) return;

    // 计算总金额
    let total = 0;
    const finalItemsList = draftItems.map(item => {
      const p = products.find(prod => prod.id === item.prodId);
      const price = p ? p.price : 0;
      const name = p ? p.name : '未知单品';
      total += price * item.qty;
      return { name, qty: item.qty, price };
    });

    const newDraft: DraftOrder = {
      id: `DFT-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: draftCustName,
      customerEmail: draftCustEmail || 'guest@test.com',
      amount: total,
      status: 'Draft',
      date: new Date().toISOString().split('T')[0],
      itemsList: finalItemsList
    };

    persistDrafts([newDraft, ...draftOrders]);
    setIsDraftModalOpen(false);
    setDraftCustName('');
    setDraftCustEmail('');
    setDraftItems([]);
  };

  // 3️⃣ 草稿订单转正交易 (转化为真实订单并扣减库存)
  const handleConvertDraftToOrder = (draft: DraftOrder) => {
    const newRealOrder: Order = {
      id: `ORD-${Math.floor(5000 + Math.random() * 5000)}`,
      customerName: draft.customerName,
      customerEmail: draft.customerEmail,
      amount: draft.amount,
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
      itemsList: draft.itemsList
    };

    // 扣除实际单品库存
    draft.itemsList.forEach(item => {
      decreaseProductStock(item.name, item.qty);
    });

    // 存入标准订单系统
    onUpdateOrders([newRealOrder, ...orders]);

    // 更新草稿状态为已完成
    const updatedDrafts = draftOrders.map(d => {
      if (d.id === draft.id) {
        return { ...d, status: 'Completed' as const };
      }
      return d;
    });
    persistDrafts(updatedDrafts);
    setSelectedDraftOrder(null);
  };

  // 4️⃣ AI 挽回丢弃结账 (调用Gemini智能生成挽回路标)
  const handleTriggerRecovery = async (aban: AbandonedCheckout) => {
    setAiLoading(true);
    setAiDraftResult('');
    setAiSuccessMsg('');
    
    const itemNames = aban.itemsList.map(i => `${i.name}x${i.qty}`).join(', ');
    const promptText = `你是一个出海Shopify店铺的资深店长。
请针对弃购顾客「${aban.customerName}」写一封极为得体甚至略带艺术美感的中文召回邮件。
他把「${itemNames}」遗留在购物车未结算，总计金额「¥${aban.amount}」。
请在邮件中承诺赠送他一张 9 折优惠券。
正文风格必须精简高级，无需系统行文，直接输入邮件内容。`;

    try {
      const response = await fetch('/api/task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'polish',
          sourceText: promptText,
          options: { tone: '雅致商业' }
        })
      });

      if (!response.ok) throw new Error();
      const res = await response.json();
      setAiDraftResult(res.text || '尊敬的顾客，您的购物车依然保留着艺术之作。我们已为您专属锁定库存，现附赠 9 折迎新券促进结算。');
      
      // 更新该笔丢弃结账为已发邮件
      const updatedAban = abandonedCheckouts.map(a => {
        if (a.id === aban.id) {
          return { ...a, recoveryEmailSent: true };
        }
        return a;
      });
      persistAban(updatedAban);
      if (selectedAbandoned?.id === aban.id) {
        setSelectedAbandoned({ ...selectedAbandoned, recoveryEmailSent: true });
      }
    } catch {
      // 优雅兜底
      setAiDraftResult(`尊敬的${aban.customerName}，

我们注意到您的器物购物车订单尚未核发完成（单品：${itemNames}）。
限时奉上 9 折优惠通道，期待您的再次垂青。

Orion 东方艺术部`);
      
      const updatedAban = abandonedCheckouts.map(a => {
        if (a.id === aban.id) {
          return { ...a, recoveryEmailSent: true };
        }
        return a;
      });
      persistAban(updatedAban);
      if (selectedAbandoned?.id === aban.id) {
        setSelectedAbandoned({ ...selectedAbandoned, recoveryEmailSent: true });
      }
    } finally {
      setAiLoading(false);
    }
  };

  // 手动模拟弃购已挽回 (直接转换为有效订单)
  const handleMarkAbandonedRecovered = (aban: AbandonedCheckout) => {
    const newRealOrder: Order = {
      id: `ORD-${Math.floor(7000 + Math.random() * 3000)}`,
      customerName: aban.customerName,
      customerEmail: aban.customerEmail,
      amount: aban.amount,
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
      itemsList: aban.itemsList
    };

    aban.itemsList.forEach(item => {
      decreaseProductStock(item.name, item.qty);
    });

    onUpdateOrders([newRealOrder, ...orders]);

    const updatedAban = abandonedCheckouts.map(a => {
      if (a.id === aban.id) {
        return { ...a, recovered: true };
      }
      return a;
    });
    persistAban(updatedAban);
    setSelectedAbandoned(null);
  };

  // 5️⃣ 退款退货逻辑 (将状态流转为Refunded，并选择性自动拨回单品库存)
  const handleProcessRefundAndReturn = (order: Order) => {
    const updated = orders.map(o => {
      if (o.id === order.id) {
        return { ...o, status: 'Refunded' as const };
      }
      return o;
    });

    // 真实业务：自动把售退的单品加回正常库存中！
    order.itemsList.forEach(item => {
      increaseProductStock(item.name, item.qty);
    });

    onUpdateOrders(updated);
    if (selectedOrder?.id === order.id) {
      setSelectedOrder({ ...selectedOrder, status: 'Refunded' });
    }
  };

  // 数据检索
  const filteredOrders = orders.filter(o => {
    const matchQuery = 
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === '全部') return matchQuery;
    if (statusFilter === '待付') return matchQuery && o.status === 'Pending';
    if (statusFilter === '已付') return matchQuery && o.status === 'Paid';
    if (statusFilter === '已发') return matchQuery && o.status === 'Shipped';
    if (statusFilter === '妥投') return matchQuery && o.status === 'Delivered';
    if (statusFilter === '退款') return matchQuery && o.status === 'Refunded';
    if (statusFilter === '取消') return matchQuery && o.status === 'Cancelled';
    return matchQuery;
  });

  const filteredDrafts = draftOrders.filter(d => 
    d.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAban = abandonedCheckouts.filter(a => 
    a.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="order-hub-container" className="flex-1 min-h-screen bg-slate-50 font-sans p-4 sm:p-6 pb-24 text-slate-850 text-xs">
      
      {/* 🚀 Apple 风格头部标题栏 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h1 id="page-hdr-title" className="text-2xl font-black tracking-tight text-slate-900 border-none antialiased">订单核销</h1>
          <p id="page-hdr-subtitle" className="text-slate-400 text-[11px] font-bold">处理订单、核销账期及出海链路</p>
        </div>
        
        {/* 🌱 顶部5-Tab 精密导航 (严格≤4字限制) */}
        <div id="top-tab-switcher" className="flex bg-slate-200/65 p-1 rounded-[16px] border border-slate-100/50">
          {(['订单', '草稿', '废弃', '退换', '客户'] as const).map(tab => (
            <button
              id={`t-tab-${tab}`}
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSearchQuery('');
                setSelectedOrder(null);
                setSelectedDraftOrder(null);
                setSelectedAbandoned(null);
                setSelectedCustomer(null);
              }}
              className={`px-4 py-2 rounded-[12px] text-xs font-black transition-all cursor-pointer ${
                activeTab === tab 
                  ? 'bg-slate-900 text-white shadow-xs scale-102' 
                  : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 🔍 检索工具一栏 */}
      <div id="search-bar-block" className="bg-white border border-slate-100 rounded-[20px] p-4 mb-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="relative w-full md:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            id="hub-search-input"
            type="text"
            placeholder={
              activeTab === '订单' ? '检索单号、买家...' :
              activeTab === '草稿' ? '检索草稿单号...' :
              activeTab === '废弃' ? '检索流失访客...' : '检索联系人...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white text-xs font-bold text-slate-905"
          />
        </div>

        {/* 🌿 订单特别：微状态筛选滑块 (≤4字) */}
        {activeTab === '订单' && (
          <div id="filter-status-row" className="flex gap-1.5 flex-wrap self-start md:self-auto">
            {['全部', '待付', '已付', '已发', '妥投', '退款', '取消'].map(st => (
              <button
                id={`st-flt-${st}`}
                key={st}
                onClick={() => {
                  setStatusFilter(st);
                  setSelectedOrder(null);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all border ${
                  statusFilter === st 
                    ? 'bg-slate-900 border-slate-900 text-white' 
                    : 'bg-slate-50 border-slate-100 text-slate-500 hover:text-slate-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}

        {/* 🌿 草稿特别：直接新建入口 */}
        {activeTab === '草稿' && (
          <button
            id="btn-new-draft"
            onClick={() => setIsDraftModalOpen(true)}
            className="px-4 py-2.5 bg-slate-950 hover:bg-slate-850 text-white font-extrabold rounded-[16px] flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新建</span>
          </button>
        )}
      </div>

      {/* 📖 主分屏区域 */}
      <div id="grid-ledger-panels" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* 左侧列表卡片区域 (7/12) */}
        <div id="left-ledger-list" className="lg:col-span-7 space-y-4">
          
          {/* ======================= T1 订单列表 ======================= */}
          {activeTab === '订单' && (
            <div className="bg-white border border-slate-100 rounded-[24px] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      <th className="px-5 py-3.5">单号</th>
                      <th className="px-5 py-3.5">买家</th>
                      <th className="px-5 py-3.5">金额</th>
                      <th className="px-5 py-3.5">状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs text-left">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-12 text-slate-500 font-extrabold">
                          无对应成交清单
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map(o => (
                        <tr
                          key={o.id}
                          onClick={() => setSelectedOrder(o)}
                          className={`hover:bg-slate-50 cursor-pointer transition-all ${
                            selectedOrder?.id === o.id ? 'bg-slate-100/70' : ''
                          }`}
                        >
                          <td className="px-5 py-3.5 font-mono">
                            <span className="font-extrabold text-slate-900 block">{o.id}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{o.date}</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-black text-slate-800 block text-[11px] leading-tight">{o.customerName}</span>
                            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{o.customerEmail}</span>
                          </td>
                          <td className="px-5 py-3.5 font-extrabold text-slate-900">
                            ¥{o.amount}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black tracking-tight ${
                              o.status === 'Paid' ? 'bg-purple-100 text-purple-700' :
                              o.status === 'Shipped' ? 'bg-blue-100 text-blue-750' :
                              o.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                              o.status === 'Refunded' ? 'bg-rose-100 text-rose-700' :
                              o.status === 'Cancelled' ? 'bg-slate-100 text-slate-500' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {o.status === 'Paid' ? '已付' :
                               o.status === 'Shipped' ? '已发' :
                               o.status === 'Delivered' ? '妥投' :
                               o.status === 'Refunded' ? '已退' :
                               o.status === 'Cancelled' ? '取消' : '待付'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= T2 草稿列表 ======================= */}
          {activeTab === '草稿' && (
            <div className="bg-white border border-slate-100 rounded-[24px] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      <th className="px-5 py-3.5">草稿单号</th>
                      <th className="px-5 py-3.5">预定买家</th>
                      <th className="px-5 py-3.5">估算金额</th>
                      <th className="px-5 py-3.5">核销状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs text-left">
                    {filteredDrafts.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-12 text-slate-500 font-extrabold">
                          无活动草稿订单
                        </td>
                      </tr>
                    ) : (
                      filteredDrafts.map(d => (
                        <tr
                          key={d.id}
                          onClick={() => setSelectedDraftOrder(d)}
                          className={`hover:bg-slate-50 cursor-pointer transition-all ${
                            selectedDraftOrder?.id === d.id ? 'bg-slate-100/70 font-semibold' : ''
                          }`}
                        >
                          <td className="px-5 py-3.5 font-mono">
                            <span className="font-extrabold text-slate-900 block">{d.id}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{d.date}</span>
                          </td>
                          <td className="px-5 py-3.5 text-left">
                            <span className="font-black text-slate-800 block text-[11px] leading-tight">{d.customerName}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{d.customerEmail}</span>
                          </td>
                          <td className="px-5 py-3.5 font-extrabold text-slate-900">
                            ¥{d.amount}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black tracking-tight ${
                              d.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}>
                              {d.status === 'Completed' ? '已转正' : '草稿'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= T3 废弃列表 ======================= */}
          {activeTab === '废弃' && (
            <div className="bg-white border border-slate-100 rounded-[24px] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      <th className="px-5 py-3.5">废弃单号</th>
                      <th className="px-5 py-3.5">留空访客</th>
                      <th className="px-5 py-3.5">金额</th>
                      <th className="px-5 py-3.5">挽回</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs text-left">
                    {filteredAban.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-12 text-slate-400 font-extrabold">
                          没有流失弃购访客
                        </td>
                      </tr>
                    ) : (
                      filteredAban.map(a => (
                        <tr
                          key={a.id}
                          onClick={() => setSelectedAbandoned(a)}
                          className={`hover:bg-slate-50 cursor-pointer transition-all ${
                            selectedAbandoned?.id === a.id ? 'bg-slate-100/70 font-semibold' : ''
                          }`}
                        >
                          <td className="px-5 py-3.5 font-mono">
                            <span className="font-extrabold text-slate-900 block">{a.id}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{a.date}</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-black text-slate-800 block text-[11px] leading-tight">{a.customerName}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">{a.phone}</span>
                          </td>
                          <td className="px-5 py-3.5 font-extrabold text-slate-905">
                            ¥{a.amount}
                          </td>
                          <td className="px-5 py-3.5 text-left">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black tracking-tight ${
                              a.recovered ? 'bg-emerald-100 text-emerald-700' :
                              a.recoveryEmailSent ? 'bg-indigo-100 text-indigo-700' : 'bg-rose-100 text-rose-700'
                            }`}>
                              {a.recovered ? '已挽' : a.recoveryEmailSent ? '已发信' : '未付'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= T4 退换列表 ======================= */}
          {activeTab === '退换' && (
            <div className="bg-white border border-slate-100 rounded-[24px] overflow-hidden shadow-xs">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-black text-slate-900 text-sm">选择并办理退款退货</h3>
                <p className="text-slate-400 text-[10px] mt-0.5">筛选已付款或发货的客户直接开始核销</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      <th className="px-5 py-3.5">单号</th>
                      <th className="px-5 py-3.5">买家</th>
                      <th className="px-5 py-3.5">订单金额</th>
                      <th className="px-5 py-3.5">核销</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs text-left">
                    {orders.filter(o => o.status === 'Paid' || o.status === 'Shipped' || o.status === 'Delivered' || o.status === 'Refunded').length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-12 text-slate-500 font-extrabold">
                          无符合退换订单
                        </td>
                      </tr>
                    ) : (
                      orders.filter(o => o.status === 'Paid' || o.status === 'Shipped' || o.status === 'Delivered' || o.status === 'Refunded').map(o => (
                        <tr
                          key={o.id}
                          onClick={() => setSelectedOrder(o)}
                          className={`hover:bg-slate-50 cursor-pointer transition-all ${
                            selectedOrder?.id === o.id ? 'bg-slate-100/70 font-semibold' : ''
                          }`}
                        >
                          <td className="px-5 py-3.5 font-mono">
                            <span className="font-extrabold text-slate-900 block">{o.id}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{o.date}</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-black text-slate-800 block text-[11px] leading-tight">{o.customerName}</span>
                          </td>
                          <td className="px-5 py-3.5 font-extrabold text-slate-900">
                            ¥{o.amount}
                          </td>
                          <td className="px-5 py-3.5">
                            {o.status === 'Refunded' ? (
                              <span className="text-slate-400 font-black">已退完</span>
                            ) : (
                              <span className="text-rose-600 font-black">可退换</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================= T5 客户列表 ======================= */}
          {activeTab === '客户' && (
            <div className="bg-white border border-slate-100 rounded-[24px] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      <th className="px-5 py-3.5">姓名</th>
                      <th className="px-5 py-3.5">联系方式</th>
                      <th className="px-5 py-3.5">累计消费</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs text-left">
                    {filteredCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center py-12 text-slate-500 font-extrabold">
                          无客户记录
                        </td>
                      </tr>
                    ) : (
                      filteredCustomers.map(c => (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedCustomer(c)}
                          className={`hover:bg-slate-50 cursor-pointer transition-all ${
                            selectedCustomer?.id === c.id ? 'bg-slate-100/70' : ''
                          }`}
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0 font-extrabold text-[10px] ${c.avatarColor}`}>
                                {c.name.slice(0, 2).toUpperCase()}
                              </div>
                              <span className="font-black text-slate-900 block">{c.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 font-mono">
                            <span className="block font-medium text-slate-705 leading-none">{c.email}</span>
                            <span className="text-[10px] text-slate-400 mt-1 block">{c.phone}</span>
                          </td>
                          <td className="px-5 py-3.5 font-extrabold text-slate-900">
                            ¥{c.totalSpent} ({c.ordersCount}次)
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* 右侧流转核销操作面板 (5/12) */}
        <div id="right-ledger-details" className="lg:col-span-5">
          
          {/* ======================= T1 && T4 订单/退换详情面板 ======================= */}
          {(activeTab === '订单' || activeTab === '退换') && (
            selectedOrder ? (
              <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-5 shadow-xs text-left">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">单号 {selectedOrder.id}</h3>
                    <p className="text-slate-400 text-[10px]">{selectedOrder.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-900 block">¥{selectedOrder.amount}</span>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase mt-1 ${
                      selectedOrder.status === 'Paid' ? 'bg-purple-100 text-purple-700' :
                      selectedOrder.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                      selectedOrder.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                      selectedOrder.status === 'Refunded' ? 'bg-rose-100 text-rose-700' :
                      selectedOrder.status === 'Cancelled' ? 'bg-slate-100 text-slate-500' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {selectedOrder.status === 'Paid' ? '已付款' :
                       selectedOrder.status === 'Shipped' ? '已发货' :
                       selectedOrder.status === 'Delivered' ? '妥投' :
                       selectedOrder.status === 'Refunded' ? '已退款' :
                       selectedOrder.status === 'Cancelled' ? '已取消' : '待付款'}
                    </span>
                  </div>
                </div>

                {/* 🛒 包含商品列表 */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">配货目录</span>
                  <div className="space-y-2">
                    {selectedOrder.itemsList.map((itm, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs font-bold py-1.5 px-3 bg-slate-50 rounded-[12px]">
                        <span>{itm.name} <span className="text-slate-400 font-mono font-medium text-[10px]">x{itm.qty}</span></span>
                        <span>¥{itm.price * itm.qty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 📍 寄往客户元数据 */}
                <div className="bg-slate-50/70 rounded-[16px] p-4 text-xs space-y-1.5">
                  <span className="text-[9px] font-black text-slate-400 tracking-wider uppercase block mb-1">运输信息</span>
                  <div><strong>买家姓名：</strong> {selectedOrder.customerName}</div>
                  <div><strong>联系邮箱：</strong> <span className="font-mono text-slate-600">{selectedOrder.customerEmail}</span></div>
                </div>

                {/* 🛠 核销状态流转操作带 (严格小于4字限制) */}
                {activeTab === '订单' && (
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">快捷流转</span>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedOrder.status === 'Pending' && (
                        <button
                          onClick={() => {
                            const updated = orders.map(o => o.id === selectedOrder.id ? { ...o, status: 'Paid' as const } : o);
                            onUpdateOrders(updated);
                            setSelectedOrder({ ...selectedOrder, status: 'Paid' });
                          }}
                          className="py-2.5 bg-slate-900 text-white font-extrabold rounded-[16px] hover:bg-slate-800 transition text-center"
                        >
                          确认付款
                        </button>
                      )}
                      
                      {selectedOrder.status === 'Paid' && (
                        <button
                          onClick={() => handleFulfillOrder(selectedOrder)}
                          className="py-2.5 bg-slate-900 text-white font-extrabold rounded-[16px] hover:bg-slate-800 transition text-center"
                        >
                          确认发货
                        </button>
                      )}

                      {selectedOrder.status === 'Shipped' && (
                        <button
                          onClick={() => handleDeliverOrder(selectedOrder)}
                          className="py-2.5 bg-slate-900 text-white font-extrabold rounded-[16px] hover:bg-slate-800 transition text-center col-span-2"
                        >
                          标记妥投
                        </button>
                      )}

                      {selectedOrder.status !== 'Refunded' && selectedOrder.status !== 'Cancelled' && (
                        <button
                          onClick={() => handleCancelOrder(selectedOrder)}
                          className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-[16px] transition text-center cursor-pointer"
                        >
                          取消
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* 退换管理面板 (退货/退款核销) */}
                {activeTab === '退换' && (
                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">退货核销</span>
                    {selectedOrder.status === 'Refunded' ? (
                      <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-[16px] font-bold text-xs text-center">
                        该实体订单已完成退款，并自动恢复关联单品库存
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-[11px] text-slate-400 leading-snug">
                          办理后订单将标记为「已退款」，并自动回滚加算该订单对应的工艺器物库存。
                        </p>
                        <button
                          onClick={() => handleProcessRefundAndReturn(selectedOrder)}
                          className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold rounded-[16px] flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                        >
                          <Undo2 className="w-4 h-4" />
                          <span>确认退款</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-slate-100/50 border border-slate-200 border-dashed rounded-[24px] p-8 text-center text-slate-400 space-y-2">
                <Receipt className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-bold text-[11px]">请在左侧列表选中一笔成交订单</p>
              </div>
            )
          )}

          {/* ======================= T2 草稿详情面板 ======================= */}
          {activeTab === '草稿' && (
            selectedDraftOrder ? (
              <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-5 shadow-xs text-left">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">草稿 {selectedDraftOrder.id}</h3>
                    <p className="text-slate-400 text-[10px]">{selectedDraftOrder.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-900 block">¥{selectedDraftOrder.amount}</span>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black ${
                      selectedDraftOrder.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {selectedDraftOrder.status === 'Completed' ? '已转正' : '拟定中'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">草稿清单</span>
                  <div className="space-y-2">
                    {selectedDraftOrder.itemsList.map((itm, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs font-bold py-1.5 px-3 bg-slate-50 rounded-[12px]">
                        <span>{itm.name} <span className="text-slate-405 font-mono x-qty text-[10px]">x{itm.qty}</span></span>
                        <span>¥{itm.price * itm.qty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-[16px] p-4 text-xs space-y-1.5">
                  <span className="text-[9px] font-black text-slate-400 tracking-wider uppercase block mb-1">预定买家</span>
                  <div><strong>买家姓名：</strong> {selectedDraftOrder.customerName}</div>
                  <div><strong>联系邮箱：</strong> {selectedDraftOrder.customerEmail}</div>
                </div>

                {selectedDraftOrder.status === 'Draft' ? (
                  <button
                    onClick={() => handleConvertDraftToOrder(selectedDraftOrder)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-505 text-white font-extrabold rounded-[16px] shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>转正订单</span>
                  </button>
                ) : (
                  <div className="p-3 bg-slate-50 rounded-[16px] text-slate-450 text-center font-bold">
                    该草稿已成功核销为标准订单
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-100/50 border border-slate-200 border-dashed rounded-[24px] p-8 text-center text-slate-400 space-y-2">
                <FileEdit className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-bold text-[11px]">请在左侧列表选中一笔活动草稿</p>
              </div>
            )
          )}

          {/* ======================= T3 废弃(丢弃结账) 详情面板 ======================= */}
          {activeTab === '废弃' && (
            selectedAbandoned ? (
              <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-5 shadow-xs text-left">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">弃购 {selectedAbandoned.id}</h3>
                    <p className="text-slate-400 text-[10px]">{selectedAbandoned.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-900 block">¥{selectedAbandoned.amount}</span>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black ${
                      selectedAbandoned.recovered ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {selectedAbandoned.recovered ? '挽回成功' : '流失物'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">遗留物品</span>
                  <div className="space-y-2">
                    {selectedAbandoned.itemsList.map((itm, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs font-bold py-1.5 px-3 bg-slate-50 rounded-[12px]">
                        <span>{itm.name} <span className="text-slate-400 font-mono text-[10px]">x{itm.qty}</span></span>
                        <span>¥{itm.price * itm.qty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-[16px] p-4 text-xs space-y-1.5">
                  <span className="text-[9px] font-black text-slate-400 tracking-wider uppercase block mb-1">访客元信息</span>
                  <div><strong>访客姓名：</strong> {selectedAbandoned.customerName}</div>
                  <div><strong>电话号码：</strong> {selectedAbandoned.phone}</div>
                  <div><strong>发送记录：</strong> {selectedAbandoned.recoveryEmailSent ? '已发送优惠挽回信件' : '暂无人工介入'}</div>
                </div>

                {/* 🤖 AI 挽回交互区 */}
                {!selectedAbandoned.recovered ? (
                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 font-black text-slate-909 text-xs">
                      <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" />
                      <span>AI 智能客服写信挽回</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleTriggerRecovery(selectedAbandoned)}
                        disabled={aiLoading}
                        className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-[16px] flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        {aiLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>生成中</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-3.5 h-3.5 text-purple-300" />
                            <span>生成信</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleMarkAbandonedRecovered(selectedAbandoned)}
                        className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold rounded-[16px] text-center cursor-pointer text-[11px]"
                      >
                        手动挽
                      </button>
                    </div>

                    {aiDraftResult && (
                      <div className="space-y-1.5 animate-fade-in bg-purple-50/40 p-3 rounded-[16px] border border-purple-100 text-slate-700">
                        <span className="text-[9px] font-black uppercase text-purple-700 block">AI 提议回召信件</span>
                        <p className="text-[11px] leading-relaxed select-all cursor-pointer bg-white p-2.5 rounded-xl border border-purple-50">{aiDraftResult}</p>
                        <span className="text-[9px] text-slate-400 block font-bold">✓ 挽回优惠电邮已成功拟核，可单击复制发出。</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-800 text-center font-bold rounded-[16px]">
                    该弃购流失已成功挽回转化为正式订单支付！
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-slate-100/50 border border-slate-200 border-dashed rounded-[24px] p-8 text-center text-slate-400 space-y-2">
                <Trash2 className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-bold text-[11px]">请在左侧列表选择一笔弃购流失访客</p>
              </div>
            )
          )}

          {/* ======================= T5 客户详情面板 ======================= */}
          {activeTab === '客户' && (
            selectedCustomer ? (
              <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-5 shadow-xs text-left">
                <div className="text-center space-y-2 pb-4 border-b border-slate-100">
                  <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center text-white font-extrabold text-lg ${selectedCustomer.avatarColor}`}>
                    {selectedCustomer.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-sm leading-none">{selectedCustomer.name}</h3>
                    <p className="text-[10px] text-slate-400 mt-1 font-mono">{selectedCustomer.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-slate-50 p-3 rounded-[16px]">
                    <span className="text-[9px] text-slate-400 uppercase font-bold tracking-tight block">累计交易金额</span>
                    <strong className="text-sm font-black text-slate-900">¥{selectedCustomer.totalSpent}</strong>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-[16px]">
                    <span className="text-[9px] text-slate-400 uppercase font-bold tracking-tight block">成交次数</span>
                    <strong className="text-sm font-black text-slate-900">{selectedCustomer.ordersCount}次</strong>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">客户档案</span>
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-slate-500">电话</span>
                    <span className="font-mono text-slate-800 font-bold">{selectedCustomer.phone}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-50">
                    <span className="text-slate-500">地区</span>
                    <span className="text-slate-800 font-bold">{selectedCustomer.country}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href={`tel:${selectedCustomer.phone}`}
                    className="w-full bg-slate-950 text-white font-bold py-2.5 rounded-[16px] text-center flex items-center justify-center gap-1.5 hover:bg-slate-850 cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>呼叫客群</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="bg-slate-100/50 border border-slate-200 border-dashed rounded-[24px] p-8 text-center text-slate-400 space-y-2">
                <UserCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-bold text-[11px]">请在左侧列表选择一位顾客</p>
              </div>
            )
          )}

        </div>

      </div>

      {/* ======================================================================= */}
      {/* 🔮 MODAL: 新建草稿订单模态框 (UI遵循Apple圆角规范) */}
      {isDraftModalOpen && (
        <div id="draft-modal-overlay" className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white border border-slate-150 rounded-[24px] p-5 max-w-lg w-full shadow-xl space-y-4 text-left">
            <h3 className="text-base font-black text-slate-900">新草稿订单</h3>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">顾客姓名</label>
                <input
                  id="draft-cust-name-input"
                  type="text"
                  placeholder="如：王建国"
                  value={draftCustName}
                  onChange={(e) => setDraftCustName(e.target.value)}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">顾客邮箱</label>
                <input
                  id="draft-cust-email-input"
                  type="email"
                  placeholder="如：partner@test.com"
                  value={draftCustEmail}
                  onChange={(e) => setDraftCustEmail(e.target.value)}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>

              {/* 品类选择组合 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-bold">清单物品</span>
                  <button
                    id="btn-add-draft-item"
                    onClick={handleAddDraftItem}
                    className="text-indigo-600 font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>单品</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {draftItems.map((item, index) => {
                    const selP = products.find(p => p.id === item.prodId);
                    return (
                      <div key={index} className="flex gap-2 items-center">
                        <select
                          id={`draft-item-select-${index}`}
                          value={item.prodId}
                          onChange={(e) => handleDraftItemChange(index, 'prodId', e.target.value)}
                          className="flex-1 text-xs font-bold p-2.5 bg-slate-50 border border-slate-100 rounded-[20px]"
                        >
                          {products.filter(p => p.status === 'Active').map(p => (
                            <option key={p.id} value={p.id}>{p.name} (¥{p.price})</option>
                          ))}
                        </select>

                        <input
                          id={`draft-item-qty-${index}`}
                          type="number"
                          min={1}
                          value={item.qty}
                          onChange={(e) => handleDraftItemChange(index, 'qty', parseInt(e.target.value) || 1)}
                          className="w-16 text-xs text-center font-bold p-2.5 bg-slate-50 border border-slate-100 rounded-[20px]"
                        />

                        <button
                          id={`draft-item-remove-${index}`}
                          onClick={() => handleRemoveDraftItem(index)}
                          className="p-2 text-slate-310 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 操作控制 (严格4字内) */}
            <div className="flex gap-2.5 pt-2">
              <button
                id="draft-modal-cancel"
                onClick={() => {
                  setIsDraftModalOpen(false);
                  setDraftCustName('');
                  setDraftCustEmail('');
                  setDraftItems([]);
                }}
                className="flex-1 py-2.5 bg-slate-100 text-slate-705 font-extrabold rounded-[16px] text-center cursor-pointer"
              >
                取消
              </button>
              <button
                id="draft-modal-submit"
                onClick={handleSaveDraft}
                className="flex-1 py-2.5 bg-slate-900 text-white font-extrabold rounded-[16px] text-center hover:bg-slate-800 transition cursor-pointer"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🛌 底部安全区域 */}
      <div className="h-4" />
    </div>
  );
}
