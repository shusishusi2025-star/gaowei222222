import React, { useState } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, Package, Tag, AlertCircle } from 'lucide-react';
import { Product } from '../types';

interface ProductsViewProps {
  products: Product[];
  settings: any;
  onEditProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
  onOpenAddModal: () => void;
  localText: (en: string, zh: string) => string;
}

export function ProductsView({
  products,
  settings,
  onEditProduct,
  onDeleteProduct,
  onOpenAddModal,
  localText
}: ProductsViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = ['All', 'Home & Living', 'Fashion Accessories', 'Consumer Electronics'];
  const currencySymbol = settings.currency === 'USD' ? '$' : settings.currency === 'CNY' ? '¥' : '$';

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          (p.sku && p.sku.toLowerCase().includes(search.toLowerCase())) ||
                          (p.barcode && p.barcode.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
      
      {/* Table Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0f172a] ml-1">
            {localText('Store Inventory Items', '在售商品清单')}
          </h2>
          <p className="text-slate-400 text-xs ml-1 mt-0.5 leading-snug">
            {localText('Publish new wares, track physical stock levels and update prices.', '在这里一键发布新商品，精细管理在售状态、库存数量以及零售底价。')}
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="bg-neutral-950 hover:bg-neutral-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4 text-emerald-400 stroke-[3]" />
          {localText('Publish New Product', '发布创意单品')}
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search */}
        <div className="flex-1 bg-white border border-slate-100 rounded-xl px-3 py-2 flex items-center gap-2 shadow-sm">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={localText('Search product name, SKU or barcode...', '输入商品名字、SKU 货号、或条形码进行搜索...')}
            className="w-full text-xs font-medium text-slate-800 bg-transparent border-none placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 bg-white border border-slate-100 rounded-xl px-2 py-1.5 shadow-sm overflow-x-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1.5" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'text-slate-400 hover:text-[#0f172a]'
              }`}
            >
              {cat === 'All' ? localText('All categories', '全部品类') : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Tabular table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center space-y-3">
            <div className="p-4 bg-slate-50 rounded-full text-slate-400">
              <Package className="w-12 h-12" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-[#0f172a] text-sm">{localText('No goods found', '未查询到匹配商品')}</h4>
              <p className="text-xs text-slate-400 max-w-xs">{localText('Try relaxing search criteria or add new design concept.', '请调整关键字或增加分类筛选，或者直接点击右上角“发布创意单品”')}</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-medium text-xs">
              <thead className="bg-[#f8fafc] text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
                <tr>
                  <th className="p-4 pl-6">{localText('Product Details', '商品名称 / 售价')}</th>
                  <th className="p-4">{localText('Category / SKU', '分类标签 / SKU')}</th>
                  <th className="p-4">{localText('Available Inventory', '实物库存')}</th>
                  <th className="p-4">{localText('Display Status', '展示状态')}</th>
                  <th className="p-4 pr-6 text-right">{localText('Actions', '操作面板')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const isLowStock = item.stock <= 5;
                  return (
                    <tr key={item.id} className="hover:bg-[#f8fafc]/50 transition-colors">
                      {/* Name / Price detail */}
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 object-cover rounded-xl border border-slate-100 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-lg text-slate-400 shrink-0 font-bold border border-slate-100">
                              📦
                            </div>
                          )}
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-[#111827] block text-sm">{item.name}</span>
                            <span className="text-[11px] text-[#059669] font-black">{currencySymbol}{item.price}</span>
                          </div>
                        </div>
                      </td>

                      {/* Category Placement & identifier tags */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-extrabold inline-block">
                            {item.category || 'General'}
                          </span>
                          <span className="block text-[10px] text-slate-400 font-mono tracking-tight font-normal">
                            SKU: {item.sku || `SKU-${item.id.toUpperCase()}`}
                          </span>
                        </div>
                      </td>

                      {/* Active level stock visualizer */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-extrabold ${isLowStock ? 'text-red-500' : 'text-slate-700'}`}>
                            {item.stock} {localText('units', '件')}
                          </span>
                          {isLowStock && (
                            <div className="flex items-center gap-0.5 text-red-500 px-1.5 py-0.5 bg-red-50 rounded-md text-[9px] font-bold shrink-0">
                              <AlertCircle className="w-3 h-3 stroke-[2.5]" />
                              {localText('Refill', '紧缺告警')}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status display element */}
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold inline-block ${
                          item.status === 'Active' 
                            ? 'bg-emerald-50 text-emerald-600' 
                            : 'bg-rose-50 text-rose-500'
                        }`}>
                          {item.status || 'Active'}
                        </span>
                      </td>

                      {/* Actions Column */}
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onEditProduct(item)}
                            className="p-1 px-2 hover:bg-slate-50 text-slate-600 hover:text-[#0f172a] rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer font-bold text-[11px]"
                          >
                            <Edit2 className="w-3 h-3" />
                            {localText('Edit', '编辑')}
                          </button>
                          
                          <button
                            onClick={() => onDeleteProduct(item.id)}
                            className="p-1 px-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer font-bold text-[11px]"
                          >
                            <Trash2 className="w-3 h-3" />
                            {localText('Delete', '删除')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
