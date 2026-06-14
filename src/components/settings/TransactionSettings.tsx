import React, { useState } from 'react';
import { CreditCard, ShoppingBag, Truck, Percent, Globe, Plus, Trash2 } from 'lucide-react';

interface Props {
  data: any;
  onChange: (newData: any) => void;
  subtab: string;
}

export function TransactionSettings({ data, onChange, subtab }: Props) {
  // 1. Payment state toggles
  const toggleThirdParty = (key: string) => {
    onChange({
      ...data,
      thirdPartyPayments: {
        ...data.thirdPartyPayments,
        [key]: {
          ...data.thirdPartyPayments[key],
          enabled: !data.thirdPartyPayments[key].enabled,
        },
      },
    });
  };

  const handleThirdPartyInput = (key: string, field: string, val: string) => {
    onChange({
      ...data,
      thirdPartyPayments: {
        ...data.thirdPartyPayments,
        [key]: {
          ...data.thirdPartyPayments[key],
          [field]: val,
        },
      },
    });
  };

  const toggleManual = (key: string) => {
    onChange({
      ...data,
      manualPayments: {
        ...data.manualPayments,
        [key]: {
          ...data.manualPayments[key],
          enabled: !data.manualPayments[key].enabled,
        },
      },
    });
  };

  const handleManualInput = (key: string, field: string, val: string) => {
    onChange({
      ...data,
      manualPayments: {
        ...data.manualPayments,
        [key]: {
          ...data.manualPayments[key],
          [field]: val,
        },
      },
    });
  };

  // 2. Checkout state helpers
  const handleCheckFormChange = (key: string) => {
    onChange({
      ...data,
      checkoutForm: {
        ...data.checkoutForm,
        [key]: !data.checkoutForm[key],
      },
    });
  };

  // 3. Shipping zone controllers
  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneRate, setNewZoneRate] = useState(0);
  const [newZoneType, setNewZoneType] = useState<'domestic' | 'intl'>('domestic');

  const addShippingZone = () => {
    if (!newZoneName) return;
    const items = [...(data.shippingZones || [])];
    items.push({
      id: `zone-${Date.now()}`,
      name: newZoneName,
      type: newZoneType,
      rate: Number(newZoneRate),
    });
    onChange({ ...data, shippingZones: items });
    setNewZoneName('');
    setNewZoneRate(0);
  };

  const removeShippingZone = (id: string) => {
    onChange({
      ...data,
      shippingZones: (data.shippingZones || []).filter((z: any) => z.id !== id),
    });
  };

  // 4. Tax override controllers
  const [newTaxCountry, setNewTaxCountry] = useState('');
  const [newTaxRate, setNewTaxRate] = useState(0);

  const addTaxOverride = () => {
    if (!newTaxCountry) return;
    const items = [...(data.taxOverrides || [])];
    items.push({
      country: newTaxCountry,
      rate: Number(newTaxRate),
    });
    onChange({ ...data, taxOverrides: items });
    setNewTaxCountry('');
    setNewTaxRate(0);
  };

  const removeTaxOverride = (country: string) => {
    onChange({
      ...data,
      taxOverrides: (data.taxOverrides || []).filter((t: any) => t.country !== country),
    });
  };

  // 5. Market controllers
  const [newMarketName, setNewMarketName] = useState('');
  const [newMarketCurr, setNewMarketCurr] = useState('USD');
  const [newMarketLang, setNewMarketLang] = useState('English');
  const [newMarketDomain, setNewMarketDomain] = useState('');
  const [newMarketMarkup, setNewMarketMarkup] = useState(0);

  const addMarket = () => {
    if (!newMarketName) return;
    const items = [...(data.markets || [])];
    items.push({
      id: `mkt-${Date.now()}`,
      name: newMarketName,
      currency: newMarketCurr,
      lang: newMarketLang,
      domain: newMarketDomain,
      active: true,
      pricingAdjustment: Number(newMarketMarkup),
    });
    onChange({ ...data, markets: items });
    setNewMarketName('');
    setNewMarketDomain('');
    setNewMarketMarkup(0);
  };

  const removeMarket = (id: string) => {
    onChange({
      ...data,
      markets: (data.markets || []).filter((m: any) => m.id !== id),
    });
  };

  return (
    <div className="space-y-6 text-slate-850 text-xs text-left">
      {/* 💳 付款 (Payment) */}
      {subtab === '付款' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-500" />
                <span>Shopify Payments</span>
              </h3>
              <button
                onClick={() => onChange({ ...data, shopifyPaymentsEnabled: !data.shopifyPaymentsEnabled })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${data.shopifyPaymentsEnabled ? 'bg-indigo-600' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${data.shopifyPaymentsEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <p className="text-slate-400 text-[10px] leading-snug">
              启用 Shopify Payments 允许顾客在前台直接通过信用卡结算，提供极简的直收体验。
            </p>
            <div className="flex items-center justify-between border-t border-slate-50 pt-3 text-[11px] font-bold text-slate-600">
              <span>测试支付沙盒模式</span>
              <button
                onClick={() => onChange({ ...data, testMode: !data.testMode })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${data.testMode ? 'bg-[#10b981]' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${data.testMode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-950">第三方支付工具</h3>
            
            {/* PayPal Toggle */}
            <div className="space-y-3 p-3 bg-slate-50 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-800">PayPal 收款</span>
                <input
                  type="checkbox"
                  checked={data.thirdPartyPayments?.paypal?.enabled}
                  onChange={() => toggleThirdParty('paypal')}
                  className="w-4 h-4 text-indigo-600 border-slate-200 rounded"
                />
              </div>
              {data.thirdPartyPayments?.paypal?.enabled && (
                <input
                  type="text"
                  placeholder="PayPal 账户邮箱"
                  value={data.thirdPartyPayments?.paypal?.email || ''}
                  onChange={(e) => handleThirdPartyInput('paypal', 'email', e.target.value)}
                  className="w-full text-xs font-bold p-2.5 bg-white border border-slate-100 rounded-lg"
                />
              )}
            </div>

            {/* Alipay Toggle */}
            <div className="space-y-3 p-3 bg-slate-50 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-800">支付宝国际结算 (Alipay)</span>
                <input
                  type="checkbox"
                  checked={data.thirdPartyPayments?.alipay?.enabled}
                  onChange={() => toggleThirdParty('alipay')}
                  className="w-4 h-4 text-indigo-600 border-slate-200 rounded"
                />
              </div>
              {data.thirdPartyPayments?.alipay?.enabled && (
                <input
                  type="text"
                  placeholder="商户签约号/邮箱"
                  value={data.thirdPartyPayments?.alipay?.pnt || ''}
                  onChange={(e) => handleThirdPartyInput('alipay', 'pnt', e.target.value)}
                  className="w-full text-xs font-mono font-bold p-2.5 bg-white border border-slate-100 rounded-lg"
                />
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-950">手动支付方式</h3>
            
            {/* Bank Transfer */}
            <div className="space-y-3 p-3 bg-slate-50 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-800">线下银行转账</span>
                <input
                  type="checkbox"
                  checked={data.manualPayments?.bankTransfer?.enabled}
                  onChange={() => toggleManual('bankTransfer')}
                  className="w-4 h-4 text-indigo-600 border-slate-200 rounded"
                />
              </div>
              {data.manualPayments?.bankTransfer?.enabled && (
                <textarea
                  rows={2}
                  placeholder="给买家的转账付款说明"
                  value={data.manualPayments?.bankTransfer?.instructions || ''}
                  onChange={(e) => handleManualInput('bankTransfer', 'instructions', e.target.value)}
                  className="w-full text-xs font-bold p-2.5 bg-white border border-slate-100 rounded-lg focus:outline-none"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* 🛒 结账 (Checkout) */}
      {subtab === '结账' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-indigo-500" />
              <span>客户账户要求</span>
            </h3>
            <div className="space-y-3">
              {[
                { label: '禁用客户创建账号结账 (仅限游客)', val: 'Disabled' },
                { label: '可选创建账号 (支持记录购买习惯)', val: 'Optional' },
                { label: '强制必须登录注册账号才可加购结算', val: 'Required' },
              ].map((opt) => (
                <div
                  key={opt.val}
                  onClick={() => onChange({ ...data, checkoutAccounts: opt.val })}
                  className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between cursor-pointer"
                >
                  <span className="font-bold text-slate-700">{opt.label}</span>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${data.checkoutAccounts === opt.val ? 'bg-indigo-600' : 'bg-transparent border-slate-300'}`}>
                    {data.checkoutAccounts === opt.val && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">结账表单字段设定</h3>
            <div className="space-y-3">
              {[
                { label: '收件人姓名必须完整 (包含名和姓)', key: 'nameRequired' },
                { label: '收件人电话号码 (用于短信与快递派送通知)', key: 'phoneRequired' },
                { label: '邮寄地址 (省/市/区街道必填项校验)', key: 'addressRequired' },
              ].map((item) => (
                <div
                  key={item.key}
                  onClick={() => handleCheckFormChange(item.key)}
                  className="p-3 bg-slate-50 border border-slate-100 hover:border-slate-150 rounded-xl flex items-center justify-between cursor-pointer"
                >
                  <span className="font-bold text-slate-700">{item.label}</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${data.checkoutForm?.[item.key] ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                    {data.checkoutForm?.[item.key] && <span className="text-white text-[10px]">✓</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">小费与订单设置</h3>
            
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">启用小费功能</span>
                <span className="text-slate-400 text-[10px]">允许买家在结账时附加小费给设计师</span>
              </div>
              <button
                onClick={() => onChange({ ...data, tippingEnabled: !data.tippingEnabled })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${data.tippingEnabled ? 'bg-indigo-600' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${data.tippingEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-slate-50 pt-3">
              <div>
                <span className="font-bold text-slate-800 block">开启动单备注箱</span>
                <span className="text-slate-400 text-[10px]">前台结算页允许顾客附加包装或刻字备注</span>
              </div>
              <button
                onClick={() => onChange({ ...data, orderNoteEnabled: !data.orderNoteEnabled })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${data.orderNoteEnabled ? 'bg-indigo-600' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${data.orderNoteEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 font-sans">弃购恢复邮件</h3>
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">启用弃购恢复提醒</span>
                <span className="text-slate-400 text-[10px]">在买家离线未付款后，自动发送召回邮件</span>
              </div>
              <button
                onClick={() => onChange({ ...data, abandonedRecoveryEnabled: !data.abandonedRecoveryEnabled })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${data.abandonedRecoveryEnabled ? 'bg-[#10b981]' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${data.abandonedRecoveryEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            {data.abandonedRecoveryEnabled && (
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">触发自动挽回的时间窗口</label>
                <select
                  value={data.abandonedRecoveryDelay}
                  onChange={(e) => onChange({ ...data, abandonedRecoveryDelay: Number(e.target.value) })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value={1}>弃购发生 1 小时后</option>
                  <option value={6}>弃购发生 6 小时后</option>
                  <option value={12}>弃购发生 12 小时后</option>
                  <option value={24}>弃购发生 24 小时后</option>
                </select>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 🚚 配送 (Shipping) */}
      {subtab === '配送' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-500" />
              <span>配送区域与运费规则</span>
            </h3>
            <p className="text-slate-400 text-[11px] leading-snug">
              配置国内外配送费率，设置免费运费金额门槛。
            </p>

            <div className="space-y-2">
              {(data.shippingZones || []).map((z: any) => (
                <div key={z.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-extrabold text-slate-800 block">{z.name}</span>
                    <span className="text-slate-400 text-[10px] font-mono">
                      {z.type === 'domestic' ? '国内区域' : '国际物流'} - 运费 {data.currency === 'CNY' ? '¥' : '$'}{z.rate}
                    </span>
                  </div>
                  <button
                    onClick={() => removeShippingZone(z.id)}
                    className="text-slate-300 hover:text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-50 pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="区域名 (如: 亚太特邮区)"
                  value={newZoneName}
                  onChange={(e) => setNewZoneName(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
                <input
                  type="number"
                  placeholder="标准运费"
                  value={newZoneRate || ''}
                  onChange={(e) => setNewZoneRate(Number(e.target.value))}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-bold block">区域所属属性</span>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="zoneType"
                      checked={newZoneType === 'domestic'}
                      onChange={() => setNewZoneType('domestic')}
                    />
                    <span>国内配送</span>
                  </label>
                  <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="zoneType"
                      checked={newZoneType === 'intl'}
                      onChange={() => setNewZoneType('intl')}
                    />
                    <span>国际长途</span>
                  </label>
                </div>
              </div>
              <button
                onClick={addShippingZone}
                className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-[16px] hover:bg-slate-800 transition"
              >
                添加运费规则
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">本地自提与多渠道物流 API</h3>
            <div className="space-y-3">
              {[
                { label: '支持本地自提 (Fulfillment Store Pickup)', key: 'localPickupEnabled' },
                { label: '集成 FEDEX 数据联动 API', key: 'carrierFedexEnabled' },
                { label: '集成 DHL 国际直邮结算联动 API', key: 'carrierDhlEnabled' },
              ].map((item) => (
                <div
                  key={item.key}
                  onClick={() => onChange({ ...data, [item.key]: !data[item.key] })}
                  className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between cursor-pointer"
                >
                  <span className="font-bold text-slate-700">{item.label}</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${data[item.key] ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                    {data[item.key] && <span className="text-white text-[10px]">✓</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 💰 税费 (Taxes) */}
      {subtab === '税费' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Percent className="w-4 h-4 text-orange-500" />
              <span>基础与特定税率</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">全国基准消费税率 (%)</label>
                <input
                  type="number"
                  step="0.05"
                  value={data.taxRate || ''}
                  onChange={(e) => onChange({ ...data, taxRate: Number(e.target.value) })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">结算是否包含税费</label>
                <select
                  value={data.taxInclusive ? 'true' : 'false'}
                  onChange={(e) => onChange({ ...data, taxInclusive: e.target.value === 'true' })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value="false">前台价格均不含税 (结算额外计算)</option>
                  <option value="true">前台价格全部含税 (结算无二次附加)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-50 pt-3">
              <div>
                <span className="font-bold text-slate-800 block">自动进行跨区域税务计算</span>
                <span className="text-slate-400 text-[10px]">前台智能根据收件人地址估计销售税率</span>
              </div>
              <button
                onClick={() => onChange({ ...data, taxAutoCalculate: !data.taxAutoCalculate })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${data.taxAutoCalculate ? 'bg-indigo-600' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${data.taxAutoCalculate ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">特定区域免税与覆写</h3>
            <div className="space-y-2">
              {(data.taxOverrides || []).map((t: any) => (
                <div key={t.country} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs font-mono font-bold text-slate-755">
                  <span>{t.country} area override</span>
                  <div className="flex items-center gap-3">
                    <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{t.rate}%</span>
                    <button
                      onClick={() => removeTaxOverride(t.country)}
                      className="text-slate-300 hover:text-rose-600 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="国家/省市名"
                value={newTaxCountry}
                onChange={(e) => setNewTaxCountry(e.target.value)}
                className="flex-1 p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
              />
              <input
                type="number"
                placeholder="覆盖比例 (%)"
                value={newTaxRate || ''}
                onChange={(e) => setNewTaxRate(Number(e.target.value))}
                className="w-24 p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
              />
              <button
                onClick={addTaxOverride}
                className="bg-slate-900 text-white font-bold text-xs px-4 rounded-[16px]"
              >
                添加覆写
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🌍 市场 (Markets) */}
      {subtab === '市场' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-500" />
              <span>多出海本位市场管理</span>
            </h3>
            <p className="text-slate-400 text-[11px] leading-snug">
              定义多个独立的目标市场，支持对不同币种、价格、子域名进行差异化分销设置。
            </p>

            <div className="space-y-3">
              {(data.markets || []).map((m: any) => (
                <div key={m.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-slate-800 block text-xs">{m.name}</span>
                    <span className="text-slate-400 text-[10px] block mt-0.5">
                      币种: {m.currency} | 时区/语言: {m.lang} | 专属域名: {m.domain || '主店重定向'}
                    </span>
                    {m.pricingAdjustment !== 0 && (
                      <span className="inline-block mt-1.5 text-[9px] font-black bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">
                        汇率加价: {m.pricingAdjustment}%
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => removeMarket(m.id)}
                    className="p-1.5 text-slate-300 hover:text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-50 pt-4 space-y-3">
              <span className="font-bold text-slate-600 block">新出海分销市场规划</span>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="分销市场名字"
                  value={newMarketName}
                  onChange={(e) => setNewMarketName(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
                <input
                  type="text"
                  placeholder="专属域名/目录"
                  value={newMarketDomain}
                  onChange={(e) => setNewMarketDomain(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newMarketCurr}
                  onChange={(e) => setNewMarketCurr(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value="USD">USD ($) 美元</option>
                  <option value="EUR">EUR (€) 欧元</option>
                  <option value="JPY">JPY (¥) 日元</option>
                  <option value="HKD">HKD ($) 港币</option>
                </select>
                <select
                  value={newMarketLang}
                  onChange={(e) => setNewMarketLang(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value="English">English</option>
                  <option value="Japanese">日本語</option>
                  <option value="French">Français</option>
                </select>
                <input
                  type="number"
                  placeholder="售价额外加幅 (%)"
                  value={newMarketMarkup || ''}
                  onChange={(e) => setNewMarketMarkup(Number(e.target.value))}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <button
                onClick={addMarket}
                className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-[16px] hover:bg-slate-800 transition"
              >
                规划保存市场
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
