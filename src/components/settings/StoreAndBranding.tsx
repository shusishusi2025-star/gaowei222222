import React, { useState } from 'react';
import { Store, MapPin, Palette, Globe, Languages, Plus, Trash2 } from 'lucide-react';

interface Props {
  data: any;
  onChange: (newData: any) => void;
  subtab: string;
}

export function StoreAndBranding({ data, onChange, subtab }: Props) {
  // 1. Details Section State Helpers
  const handleAddressChange = (key: string, val: string) => {
    onChange({
      ...data,
      address: {
        ...data.address,
        [key]: val,
      },
    });
  };

  // 2. Locations Section Controllers
  const [newLocName, setNewLocName] = useState('');
  const [newLocAddr, setNewLocAddr] = useState('');
  const addLocation = () => {
    if (!newLocName || !newLocAddr) return;
    const items = [...(data.locations || [])];
    items.push({
      id: `loc-${Date.now()}`,
      name: newLocName,
      address: newLocAddr,
      priority: items.length + 1,
    });
    onChange({ ...data, locations: items });
    setNewLocName('');
    setNewLocAddr('');
  };
  const removeLocation = (id: string) => {
    onChange({
      ...data,
      locations: (data.locations || []).filter((l: any) => l.id !== id),
    });
  };

  // 3. Domain Section Controllers
  const [domainInput, setDomainInput] = useState('');
  const addDomain = () => {
    if (!domainInput.trim()) return;
    const items = [...(data.domainsList || [])];
    if (!items.includes(domainInput.trim())) {
      items.push(domainInput.trim());
    }
    onChange({ ...data, domainsList: items, customDomain: domainInput.trim() });
    setDomainInput('');
  };
  const removeDomain = (domain: string) => {
    onChange({
      ...data,
      domainsList: (data.domainsList || []).filter((d: string) => d !== domain),
    });
  };

  // 4. Language Section Toggle
  const toggleLang = (langName: string) => {
    const list = [...(data.activeLangs || [])];
    if (list.includes(langName)) {
      if (list.length > 1) {
        onChange({ ...data, activeLangs: list.filter((l) => l !== langName) });
      }
    } else {
      list.push(langName);
      onChange({ ...data, activeLangs: list });
    }
  };

  return (
    <div className="space-y-6 text-slate-850 text-xs text-left">
      {/* 🏪 详情 (Details) */}
      {subtab === '详情' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Store className="w-4 h-4 text-emerald-500" />
              <span>设置信息</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">店铺名称</label>
                <input
                  type="text"
                  value={data.name || ''}
                  onChange={(e) => onChange({ ...data, name: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">客服邮箱</label>
                <input
                  type="email"
                  value={data.supportEmail || ''}
                  onChange={(e) => onChange({ ...data, supportEmail: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">联系电话</label>
                <input
                  type="text"
                  value={data.phone || ''}
                  onChange={(e) => onChange({ ...data, phone: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">店铺状态</label>
                <select
                  value={data.status || 'Open'}
                  onChange={(e) => onChange({ ...data, status: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white text-slate-700"
                >
                  <option value="Open">对外开放营业</option>
                  <option value="Main">系统日常维护</option>
                  <option value="Closed">商店暂时关闭</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">商店地址</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">国家地区</label>
                <input
                  type="text"
                  value={data.address?.country || ''}
                  onChange={(e) => handleAddressChange('country', e.target.value)}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">城市省份</label>
                <input
                  type="text"
                  value={data.address?.city || ''}
                  onChange={(e) => handleAddressChange('city', e.target.value)}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-slate-400 font-bold block">详细地址</label>
                <input
                  type="text"
                  value={data.address?.street || ''}
                  onChange={(e) => handleAddressChange('street', e.target.value)}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">邮政编码</label>
                <input
                  type="text"
                  value={data.address?.postalCode || ''}
                  onChange={(e) => handleAddressChange('postalCode', e.target.value)}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">计量时区</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">结算货币</label>
                <select
                  value={data.currency || 'CNY'}
                  onChange={(e) => onChange({ ...data, currency: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700 font-mono"
                >
                  <option value="CNY">CNY (¥) 人民币</option>
                  <option value="USD">USD ($) 美元</option>
                  <option value="EUR">EUR (€) 欧元</option>
                  <option value="GBP">GBP (£) 英镑</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">所属时区</label>
                <select
                  value={data.timezone || 'GMT+8'}
                  onChange={(e) => onChange({ ...data, timezone: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value="GMT+8 (北京时间)">GMT+8 北京时间</option>
                  <option value="GMT-5 (纽约时间)">GMT-5 纽约时间</option>
                  <option value="GMT+0 (伦敦时间)">GMT+0 伦敦时间</option>
                  <option value="GMT+9 (东京时间)">GMT+9 东京时间</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">计量单位</label>
                <select
                  value={data.unit || 'Metric'}
                  onChange={(e) => onChange({ ...data, unit: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value="Metric (公制)">公制 (kg, cm)</option>
                  <option value="Imperial (英制)">英制 (lb, in)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 📍 位置 (Locations) */}
      {subtab === '位置' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span>实体库位置</span>
            </h3>
            <p className="text-slate-400 text-[11px] leading-snug">
              添加您的实体门店、发货仓库，以配置多位置库存自动分配规则。
            </p>

            <div className="space-y-3">
              {(data.locations || []).map((loc: any) => (
                <div
                  key={loc.id}
                  className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-800 text-xs block">{loc.name}</span>
                    <span className="text-slate-400 text-[10px] leading-none">{loc.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full">
                      优先级 {loc.priority}
                    </span>
                    <button
                      onClick={() => removeLocation(loc.id)}
                      className="p-1 text-slate-300 hover:text-rose-600 rounded hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-50 pt-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="位置名称 (如: 北京总仓)"
                  value={newLocName}
                  onChange={(e) => setNewLocName(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white"
                />
                <input
                  type="text"
                  placeholder="地址 (如: 北京朝阳区8号)"
                  value={newLocAddr}
                  onChange={(e) => setNewLocAddr(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white"
                />
              </div>
              <button
                onClick={addLocation}
                className="w-full py-2.5 bg-slate-900 text-white rounded-[16px] font-bold hover:bg-slate-800 transition flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>添加位置</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🎨 品牌 (Branding) */}
      {subtab === '品牌' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Palette className="w-4 h-4 text-indigo-500" />
              <span>品牌偏好</span>
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">品牌主色</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={data.brandPrimaryColor || '#10b981'}
                      onChange={(e) => onChange({ ...data, brandPrimaryColor: e.target.value })}
                      className="w-12 h-10 border border-slate-100 bg-transparent rounded-lg cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={data.brandPrimaryColor || '#10b981'}
                      onChange={(e) => onChange({ ...data, brandPrimaryColor: e.target.value })}
                      className="w-full text-xs font-mono font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-bold block">品牌辅助色</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={data.brandSecondaryColor || '#6366f1'}
                      onChange={(e) => onChange({ ...data, brandSecondaryColor: e.target.value })}
                      className="w-12 h-10 border border-slate-100 bg-transparent rounded-lg cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={data.brandSecondaryColor || '#6366f1'}
                      onChange={(e) => onChange({ ...data, brandSecondaryColor: e.target.value })}
                      className="w-full text-xs font-mono font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">方标主Logo (图片URL)</label>
                <input
                  type="text"
                  value={data.brandLogoSquare || ''}
                  onChange={(e) => onChange({ ...data, brandLogoSquare: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">横版宽Logo (图片URL)</label>
                <input
                  type="text"
                  value={data.brandLogoWide || ''}
                  onChange={(e) => onChange({ ...data, brandLogoWide: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">社交封面图 (图片URL)</label>
                <input
                  type="text"
                  value={data.brandCoverImage || ''}
                  onChange={(e) => onChange({ ...data, brandCoverImage: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">品牌简介 (用于邮件与结账底栏)</label>
                <textarea
                  rows={2}
                  value={data.brandBio || ''}
                  onChange={(e) => onChange({ ...data, brandCoverImage: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🌐 域名 (Domains) */}
      {subtab === '域名' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-teal-600" />
              <span>绑定域名</span>
            </h3>
            <p className="text-slate-400 text-[11px] leading-snug">
              连接您的自定义独立域名，配置主路由跳转规则，优化出海SEO及用户信任感。
            </p>

            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-neutral-400 text-[10px] uppercase font-bold block">当前工作域名</span>
                  <span className="font-mono font-bold text-slate-800 text-sm tracking-wide">{data.customDomain || '暂未连接'}</span>
                </div>
                <span className="bg-emerald-600/10 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded-full">主域名</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-slate-400 font-bold block">已关联域名清单</span>
              {(data.domainsList || []).map((dom: string) => (
                <div key={dom} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between font-mono text-[11px] text-slate-700">
                  <span>{dom}</span>
                  <button
                    onClick={() => removeDomain(dom)}
                    className="text-slate-300 hover:text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="例如: brandstore.com"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                className="flex-1 p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px] focus:outline-none focus:bg-white"
              />
              <button
                onClick={addDomain}
                className="bg-slate-900 text-white font-bold text-xs px-4 rounded-[16px] hover:bg-slate-800 transition"
              >
                连接
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-slate-50 pt-3 text-[11px] font-bold text-slate-600">
              <span>强制二级安全重定向 (Ssl / Https)</span>
              <button
                onClick={() => onChange({ ...data, primaryRedirect: !data.primaryRedirect })}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${data.primaryRedirect ? 'bg-indigo-600' : 'bg-slate-200'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${data.primaryRedirect ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🌏 语言 (Languages) */}
      {subtab === '语言' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Languages className="w-4 h-4 text-pink-500" />
              <span>语言设置</span>
            </h3>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">商店默认的主语种</label>
                <select
                  value={data.defaultLang || 'Chinese'}
                  onChange={(e) => onChange({ ...data, defaultLang: e.target.value })}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value="Chinese">中文简体</option>
                  <option value="English">English</option>
                </select>
              </div>

              <div className="space-y-2 pt-2">
                <label className="text-slate-400 font-bold block">多语言激活选项 (多语协同翻译)</label>
                {['Chinese', 'English', 'Japanese', 'French'].map((langName) => {
                  const active = (data.activeLangs || []).includes(langName);
                  return (
                    <div
                      key={langName}
                      onClick={() => toggleLang(langName)}
                      className="p-3 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-xl flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-bold text-slate-700">{langName}</span>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${active ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                        {active && <span className="text-white text-[10px]">✓</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
