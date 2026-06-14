import React, { useState } from 'react';
import { Mail, Shield, ShieldAlert, FileText, Database, Plus, Trash2 } from 'lucide-react';

interface Props {
  data: any;
  onChange: (newData: any) => void;
  subtab: string;
}

export function ComplianceAndData({ data, onChange, subtab }: Props) {
  // 1. Notification trigger helpers
  const handleTemplateToggle = (key: string) => {
    onChange({
      ...data,
      notifyTemplates: {
        ...data.notifyTemplates,
        [key]: !data.notifyTemplates[key],
      },
    });
  };

  const [staffEmailInput, setStaffEmailInput] = useState('');
  const addStaffNotifyEmail = () => {
    if (!staffEmailInput.trim()) return;
    const items = [...(data.notifyStaffEmails || [])];
    if (!items.includes(staffEmailInput.trim())) {
      items.push(staffEmailInput.trim());
    }
    onChange({ ...data, notifyStaffEmails: items });
    setStaffEmailInput('');
  };
  const removeStaffNotifyEmail = (email: string) => {
    onChange({
      ...data,
      notifyStaffEmails: (data.notifyStaffEmails || []).filter((e: string) => e !== email),
    });
  };

  // 2. Staff Profile handlers
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'Admin' | 'Merchant' | 'Staff'>('Staff');

  const addStaff = () => {
    if (!newStaffName || !newStaffEmail) return;
    const items = [...(data.staffAccounts || [])];
    items.push({
      id: `staff-${Date.now()}`,
      name: newStaffName,
      email: newStaffEmail,
      role: newStaffRole,
      permissions: newStaffRole === 'Admin' || newStaffRole === 'Merchant' ? ['orders', 'products', 'settings'] : ['orders'],
    });
    onChange({ ...data, staffAccounts: items });
    setNewStaffName('');
    setNewStaffEmail('');
  };

  const removeStaff = (id: string) => {
    onChange({
      ...data,
      staffAccounts: (data.staffAccounts || []).filter((s: any) => s.id !== id),
    });
  };

  // 3. Metafields controllers
  const [metaTarget, setMetaTarget] = useState<'products' | 'orders' | 'customers'>('products');
  const [metaKey, setMetaKey] = useState('');
  const [metaVal, setMetaVal] = useState('');

  const addMetafield = () => {
    if (!metaKey || !metaVal) return;
    const items = [...(data.metafields || [])];
    items.push({
      id: `m-${Date.now()}`,
      target: metaTarget,
      key: metaKey,
      type: 'text',
      value: metaVal,
    });
    onChange({ ...data, metafields: items });
    setMetaKey('');
    setMetaVal('');
  };

  const removeMetafield = (id: string) => {
    onChange({
      ...data,
      metafields: (data.metafields || []).filter((m: any) => m.id !== id),
    });
  };

  return (
    <div className="space-y-6 text-slate-850 text-xs text-left">
      {/* 🔔 通知 (Notifications) */}
      {subtab === '通知' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-500" />
              <span>邮件交互模板</span>
            </h3>
            <p className="text-slate-400 text-[10px] leading-snug">
              开启或关闭发送给顾客以及商户团队的各个系统事件邮件。
            </p>

            <div className="space-y-3">
              {[
                { label: '订单已确认付款邮件 (向顾客发送)', key: 'orderConfirm' },
                { label: '商品发货及派送提醒邮件 (向顾客发送)', key: 'shippingShipped' },
                { label: '订单全额与差额退款回执邮件 (向顾客发送)', key: 'orderRefunded' },
              ].map((item) => (
                <div
                  key={item.key}
                  onClick={() => handleTemplateToggle(item.key)}
                  className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between cursor-pointer"
                >
                  <span className="font-bold text-slate-700">{item.label}</span>
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${data.notifyTemplates?.[item.key] ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                    {data.notifyTemplates?.[item.key] && <span className="text-white text-[10px]">✓</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-950">商家接收事件提醒</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">启用短信提醒通知</span>
                  <span className="text-slate-400 text-[10px]">有新付款订单时发送即时短信通知管理员</span>
                </div>
                <button
                  onClick={() => onChange({ ...data, notifySmsEnabled: !data.notifySmsEnabled })}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${data.notifySmsEnabled ? 'bg-[#10b981]' : 'bg-slate-200'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${data.notifySmsEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="border-t border-slate-50 pt-3 space-y-1.5">
                <label className="text-slate-400 font-bold block">系统警报接收邮箱清单</label>
                <div className="space-y-1.5 text-xs">
                  {(data.notifyStaffEmails || []).map((email: string) => (
                    <div key={email} className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                      <span className="font-mono">{email}</span>
                      <button
                        onClick={() => removeStaffNotifyEmail(email)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="追加警报电子邮箱"
                  value={staffEmailInput}
                  onChange={(e) => setStaffEmailInput(e.target.value)}
                  className="flex-1 p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
                <button
                  onClick={addStaffNotifyEmail}
                  className="bg-slate-900 text-white font-bold text-xs px-4 rounded-[16px]"
                >
                  追加
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 👥 权限 (Users / Access) */}
      {subtab === '权限' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-500" />
              <span>员工与合伙伙伴</span>
            </h3>
            <p className="text-slate-400 text-[11px] leading-snug">
              配置团队各级角色与管理权限，杜绝订单数据和商品后台信息泄漏。
            </p>

            <div className="space-y-3">
              {(data.staffAccounts || []).map((staff: any) => (
                <div key={staff.id} className="p-4 bg-slate-50 border border-slate-100 rounded-[16px] flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-800 text-xs block">{staff.name}</span>
                    <span className="text-slate-400 text-[10px] font-mono">{staff.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      staff.role === 'Admin' || staff.role === 'Merchant' 
                        ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                        : 'bg-indigo-50 text-indigo-600'
                    }`}>
                      {staff.role}
                    </span>
                    <button
                      onClick={() => removeStaff(staff.id)}
                      className="p-1 text-slate-300 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-50 pt-4 space-y-3">
              <span className="font-bold text-slate-650 block">新增管理操作账号</span>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="员工姓名"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
                <input
                  type="email"
                  placeholder="工作邮箱"
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 font-bold block">员工授予角色</span>
                <select
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as any)}
                  className="w-full text-xs font-bold p-3 bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value="Staff">只读客服 (Staff - 只读订单权限)</option>
                  <option value="Merchant">店铺合伙人 (Merchant - 读写商品订单)</option>
                </select>
              </div>
              <button
                onClick={addStaff}
                className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-[16px] hover:bg-slate-800 transition"
              >
                添加该管理账号
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 📄 政策 (Policies) */}
      {subtab === '政策' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-500" />
              <span>商店合规协议</span>
            </h3>
            <p className="text-slate-400 text-[11px] leading-snug">
              编辑并公开退款协议、隐私保护及服务条款，前台结账页面会自动联动展示。
            </p>

            <div className="space-y-4">
              <div className="space-y-1">
                <span className="font-extrabold text-[#1a202c]">退款政策 (Refund Policy)</span>
                <textarea
                  rows={2}
                  value={data.refundPolicy || ''}
                  onChange={(e) => onChange({ ...data, refundPolicy: e.target.value })}
                  className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[16px] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="font-extrabold text-[#1a202c]">隐私政策 (Privacy Policy)</span>
                <textarea
                  rows={2}
                  value={data.privacyPolicy || ''}
                  onChange={(e) => onChange({ ...data, privacyPolicy: e.target.value })}
                  className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[16px] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="font-extrabold text-[#1a202c]">配送服务条款 (Shipping & Terms)</span>
                <textarea
                  rows={2}
                  value={data.termsOfService || ''}
                  onChange={(e) => onChange({ ...data, termsOfService: e.target.value })}
                  className="w-full text-xs font-semibold p-3 bg-slate-50 border border-slate-100 rounded-[16px] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🗂 数据 (Custom Data / Metafields) */}
      {subtab === '数据' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-100 rounded-[24px] p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-teal-600" />
              <span>定制元数据 (Metafields)</span>
            </h3>
            <p className="text-slate-400 text-[11px] leading-snug">
              为各种业务对象 (如商品、订单等) 追加特制扩展数据字段。
            </p>

            <div className="space-y-3">
              {(data.metafields || []).map((m: any) => (
                <div key={m.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="text-slate-400 font-extrabold uppercase text-[10px] block font-sans">适用于 {m.target}</span>
                    <span className="font-bold text-indigo-700">{m.key}</span>: <span className="text-slate-700 font-semibold">{m.value}</span>
                  </div>
                  <button
                    onClick={() => removeMetafield(m.id)}
                    className="text-slate-300 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-50 pt-4 space-y-3">
              <span className="font-bold text-slate-600 block">定义新标签属性结构</span>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={metaTarget}
                  onChange={(e) => setMetaTarget(e.target.value as any)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px] text-slate-700"
                >
                  <option value="products">对应单品对象 (Product)</option>
                  <option value="orders">对应订单对象 (Order)</option>
                  <option value="customers">对应顾客对象 (Customer)</option>
                </select>
                <input
                  type="text"
                  placeholder="元字段键名 (如: texture)"
                  value={metaKey}
                  onChange={(e) => setMetaKey(e.target.value)}
                  className="p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
                />
              </div>
              <input
                type="text"
                placeholder="设定取值 (如: 天青釉冰裂面 / 特选织物)"
                value={metaVal}
                onChange={(e) => setMetaVal(e.target.value)}
                className="w-full p-3 text-xs font-bold bg-slate-50 border border-slate-100 rounded-[20px]"
              />
              <button
                onClick={addMetafield}
                className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-[16px] hover:bg-slate-800 transition"
              >
                添加此业务元数据
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
