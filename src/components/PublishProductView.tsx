import React, { useState, useRef } from 'react';
import { 
  ChevronLeft, 
  Upload, 
  Trash2, 
  Sparkles, 
  ImageIcon, 
  Loader2, 
  AlertTriangle,
  Check
} from 'lucide-react';
import { Product } from '../types';

interface PublishProductViewProps {
  editingProduct: Partial<Product>;
  setEditingProduct: (p: any) => void;
  onCancel: () => void;
  onSave: (e: React.FormEvent) => void;
  localText: (en: string, zh: string) => string;
  isGeneratingDescription: boolean;
  isGeneratingImage: boolean;
  onGenerateDescription: () => void;
  onGenerateImage: () => void;
  aiProductObjective: string;
  setAiProductObjective: (val: string) => void;
  aiProductTone: string;
  setAiProductTone: (val: string) => void;
  aiProductError: string;
}

export function PublishProductView({
  editingProduct,
  setEditingProduct,
  onCancel,
  onSave,
  isGeneratingDescription,
  isGeneratingImage,
  onGenerateDescription,
  onGenerateImage,
  aiProductObjective,
  setAiProductObjective,
  aiProductTone,
  setAiProductTone,
  aiProductError
}: PublishProductViewProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Local list of up to 4 images for slot support
  const imageUrls = editingProduct.imageUrl ? [editingProduct.imageUrl] : [];
  // Fallbacks for slots
  const [extraImages, setExtraImages] = useState<string[]>([
    '', // slot 2
    '', // slot 3
    ''  // slot 4
  ]);

  const handleSelectSlotFile = (index: number, b64: string) => {
    if (index === 0) {
      setEditingProduct({
        ...editingProduct,
        imageUrl: b64
      });
    } else {
      const updated = [...extraImages];
      updated[index - 1] = b64;
      setExtraImages(updated);
    }
  };

  const handleClearSlot = (index: number) => {
    if (index === 0) {
      setEditingProduct({
        ...editingProduct,
        imageUrl: ''
      });
    } else {
      const updated = [...extraImages];
      updated[index - 1] = '';
      setExtraImages(updated);
    }
  };

  const handleTriggerUpload = (index: number) => {
    // Dynamically spawn input or reuse ref
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            handleSelectSlotFile(index, event.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  // Drag & drop logic
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <div className="flex-1 bg-white flex flex-col min-h-screen">
      {/* Sleek Native Header */}
      <header className="sticky top-0 z-30 bg-white/98 backdrop-blur-md border-b border-slate-100 px-4 py-3.5 flex items-center justify-between select-none shrink-0">
        <button 
          onClick={onCancel}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-extrabold text-sm cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          <span>返回</span>
        </button>

        <h2 className="text-sm font-black text-slate-800 tracking-tight">
          {editingProduct.id ? '编辑商品' : '新品发布'}
        </h2>

        <button 
          onClick={onSave}
          className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black text-xs px-4 py-2 rounded-xl shadow-xs transition duration-150 cursor-pointer"
        >
          发布
        </button>
      </header>

      {/* Main Single App Screen Inner Container */}
      <div className="max-w-xl mx-auto w-full p-4 md:p-6 space-y-6 pb-24 overflow-y-auto">
        
        {/* SECTION 1: PHOTO UPLOAD GATEWAY (MATCHING IMAGE 2 SPLIT GRID) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-800 tracking-wider">照片上传</span>
            <span className="text-[10px] text-slate-400 font-bold">单张限5M</span>
          </div>

          <div className="grid grid-cols-12 gap-3 items-stretch">
            {/* Left: Main Big Slot (Takes 9 columns) */}
            <div 
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragOver(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    if (event.target?.result) {
                      handleSelectSlotFile(0, event.target.result as string);
                    }
                  };
                  reader.readAsDataURL(file);
                }
              }}
              onClick={() => handleTriggerUpload(0)}
              className={`col-span-9 relative bg-slate-50/50 hover:bg-slate-50 border-2 border-dashed rounded-3xl overflow-hidden flex items-center justify-center aspect-square transition duration-200 cursor-pointer group ${
                isDragOver ? 'border-emerald-500 bg-emerald-50/10' : 'border-slate-200 hover:border-slate-350'
              }`}
            >
              {editingProduct.imageUrl ? (
                <div className="w-full h-full relative">
                  <img 
                    src={editingProduct.imageUrl} 
                    alt="Cover" 
                    className="w-full h-full object-contain p-2"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClearSlot(0);
                    }}
                    className="absolute top-3 right-3 w-7 h-7 bg-black/60 hover:bg-rose-600 text-white rounded-full flex items-center justify-center transition shadow-md border border-white/20 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <span className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm text-white font-mono text-[9px] px-2.5 py-1 rounded-lg">
                    封面大图
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5 p-4 text-center select-none">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition duration-200">
                    <Upload className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-extrabold text-slate-700">第一站: 封面</span>
                  <span className="text-[10px] text-slate-400 font-medium">点击或将图片拖至于此</span>
                </div>
              )}
            </div>

            {/* Right: Vertical extra thumbnail columns (Takes 3 columns) */}
            <div className="col-span-3 flex flex-col justify-between gap-2 pl-0.5 select-none">
              {/* Thumbnail 1 (Tied to Main/Active Slot) */}
              <div 
                onClick={() => handleTriggerUpload(0)}
                className={`w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border-2 flex items-center justify-center p-1 transition cursor-pointer hover:scale-102 ${
                  editingProduct.imageUrl ? 'border-emerald-500 shadow-xs' : 'border-slate-100'
                }`}
              >
                {editingProduct.imageUrl ? (
                  <img src={editingProduct.imageUrl} alt="T1" className="w-full h-full object-contain" />
                ) : (
                  <span className="text-[10px] font-black text-slate-400">主图</span>
                )}
              </div>

              {/* Thumbnail 2 (Extra Slot 1) */}
              <div 
                onClick={() => handleTriggerUpload(1)}
                className={`w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border flex items-center justify-center p-1 transition cursor-pointer hover:scale-102 relative ${
                  extraImages[0] ? 'border-slate-350' : 'border-slate-150 border-dashed'
                }`}
              >
                {extraImages[0] ? (
                  <>
                    <img src={extraImages[0]} alt="T2" className="w-full h-full object-contain" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearSlot(1);
                      }}
                      className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 hover:bg-rose-700 text-white text-[8px] rounded-full flex items-center justify-center cursor-pointer shadow-sm"
                    >
                      ✕
                    </button>
                  </>
                ) : (
                  <span className="text-[10px] font-bold text-slate-400 mt-0.5">配图A</span>
                )}
              </div>

              {/* Thumbnail 3 (Extra Slot 2) */}
              <div 
                onClick={() => handleTriggerUpload(2)}
                className={`w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border flex items-center justify-center p-1 transition cursor-pointer hover:scale-102 relative ${
                  extraImages[1] ? 'border-slate-350' : 'border-slate-150 border-dashed'
                }`}
              >
                {extraImages[1] ? (
                  <>
                    <img src={extraImages[1]} alt="T3" className="w-full h-full object-contain" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearSlot(2);
                      }}
                      className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 hover:bg-rose-700 text-white text-[8px] rounded-full flex items-center justify-center cursor-pointer shadow-sm"
                    >
                      ✕
                    </button>
                  </>
                ) : (
                  <span className="text-[10px] font-bold text-slate-400 mt-0.5">配图B</span>
                )}
              </div>

              {/* Thumbnail 4 (Extra Slot 3) */}
              <div 
                onClick={() => handleTriggerUpload(3)}
                className={`w-full aspect-square rounded-2xl overflow-hidden bg-slate-50 border flex items-center justify-center p-1 transition cursor-pointer hover:scale-102 relative ${
                  extraImages[2] ? 'border-slate-350' : 'border-slate-150 border-dashed'
                }`}
              >
                {extraImages[2] ? (
                  <>
                    <img src={extraImages[2]} alt="T4" className="w-full h-full object-contain" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearSlot(3);
                      }}
                      className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 hover:bg-rose-700 text-white text-[8px] rounded-full flex items-center justify-center cursor-pointer shadow-sm"
                    >
                      ✕
                    </button>
                  </>
                ) : (
                  <span className="text-[10px] font-bold text-slate-400 mt-0.5">配图C</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: POLISHED iOS FORM INPUTS */}
        <form onSubmit={onSave} className="space-y-4">
          
          {/* TITLE FIELD (Name) */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-black text-slate-700 block">商品名称</label>
            <input
              type="text"
              required
              value={editingProduct.name || ''}
              onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
              placeholder="请设定招牌单品名称"
              className="w-full text-xs font-bold p-3.5 bg-slate-50 focus:bg-white border border-slate-200/80 rounded-2xl focus:outline-none focus:border-emerald-500 transition duration-150"
            />
          </div>

          {/* DUAL COLUMN: PRICE */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-black text-slate-700 block">售价</label>
              <input
                type="number"
                required
                min="0"
                value={editingProduct.price !== undefined ? editingProduct.price : ''}
                onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                placeholder="0"
                className="w-full text-xs font-extrabold p-3.5 bg-slate-50 focus:bg-white border border-slate-200/80 rounded-2xl focus:outline-none focus:border-emerald-500 transition text-emerald-600 font-mono"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-black text-slate-700 block">原价</label>
              <input
                type="number"
                min="0"
                value={editingProduct.originalPrice !== undefined ? editingProduct.originalPrice : ''}
                onChange={(e) => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })}
                placeholder="选填"
                className="w-full text-xs font-extrabold p-3.5 bg-slate-50 focus:bg-white border border-slate-200/80 rounded-2xl focus:outline-none focus:border-emerald-500 transition text-slate-400 font-mono"
              />
            </div>
          </div>

          {/* DUAL COLUMN: INVENTORY & BARCODE */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-black text-slate-700 block">商品库存</label>
              <input
                type="number"
                required
                min="0"
                value={editingProduct.stock !== undefined ? editingProduct.stock : ''}
                onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                className="w-full text-xs font-extrabold p-3.5 bg-slate-50 focus:bg-white border border-slate-200/80 rounded-2xl focus:outline-none focus:border-emerald-500 transition font-mono"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-black text-slate-700 block">条形码</label>
              <input
                type="text"
                value={editingProduct.barcode || ''}
                onChange={(e) => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                placeholder="商品条码"
                className="w-full text-xs font-extrabold p-3.5 bg-slate-50 focus:bg-white border border-slate-200/80 rounded-2xl focus:outline-none focus:border-emerald-500 transition font-mono"
              />
            </div>
          </div>

          {/* DUAL COLUMN: CATEGORY & STATUS */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-black text-slate-700 block">所属大类</label>
              <select
                value={editingProduct.category || 'Home & Living'}
                onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                className="w-full text-xs font-bold p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl focus:outline-none text-slate-800 cursor-pointer"
              >
                <option value="Consumer Electronics">Consumer Electronics</option>
                <option value="Home & Living">Home & Living</option>
                <option value="Fashion Accessories">Fashion Accessories</option>
              </select>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-black text-slate-700 block">上架状态</label>
              <select
                value={editingProduct.status || 'Active'}
                onChange={(e) => setEditingProduct({ ...editingProduct, status: e.target.value as any })}
                className="w-full text-xs font-bold p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl focus:outline-none text-slate-800 cursor-pointer"
              >
                <option value="Active">上架销货</option>
                <option value="Draft">草稿暂存</option>
              </select>
            </div>
          </div>

          {/* DESCRIPTION FIELD (Sellpoints) */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-black text-slate-700 block">卖点文案</label>
            <textarea
              rows={3}
              value={editingProduct.description || ''}
              onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
              placeholder="请输入产品亮点卖点详情"
              className="w-full text-xs font-bold p-3.5 bg-slate-50 focus:bg-white border border-slate-200/80 rounded-2xl focus:outline-none focus:border-emerald-500 transition duration-150"
            />
          </div>

          {/* SECTION 3: INTELLIGENT AI COPILOT DESCRIPTIONS WITH STRICT 4-CHAR BUTTONS/LABELS */}
          <div className="p-4 bg-purple-50/40 border border-purple-100/60 rounded-3xl space-y-3 mt-2">
            <div className="flex items-center gap-1.5 text-purple-600">
              <Sparkles className="w-4 h-4 stroke-[2.2]" />
              <span className="font-extrabold text-xs uppercase tracking-wider">智脑润色</span>
            </div>

            <div className="space-y-3">
              <textarea
                rows={1}
                value={aiProductObjective}
                onChange={(e) => setAiProductObjective(e.target.value)}
                placeholder="卖点速写（如：40小时续航、磨砂白）"
                className="w-full text-xs font-bold p-3 bg-white border border-slate-200/80 rounded-2xl focus:outline-none"
              />

              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-1 text-[11px] text-slate-500 shrink-0">
                  <span>语气</span>
                  <select
                    value={aiProductTone}
                    onChange={(e) => setAiProductTone(e.target.value)}
                    className="bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-[11px] text-slate-700 font-bold"
                  >
                    <option value="Sophisticated">高贵典雅</option>
                    <option value="Excited">热力推介</option>
                    <option value="Minimalist">极简主义</option>
                  </select>
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onGenerateDescription}
                    disabled={isGeneratingDescription}
                    className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wider shadow-xs transition duration-150 cursor-pointer flex items-center gap-1 select-none"
                  >
                    {isGeneratingDescription ? (
                      <Loader2 className="w-3 animate-spin" />
                    ) : (
                      <>润色文案</>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onGenerateImage}
                    disabled={isGeneratingImage}
                    className="bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-50 px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wider transition duration-150 cursor-pointer flex items-center gap-1 select-none"
                  >
                    {isGeneratingImage ? (
                      <Loader2 className="w-3 animate-spin" />
                    ) : (
                      <>智能生图</>
                    )}
                  </button>
                </div>
              </div>

              {aiProductError && (
                <div className="text-red-500 font-bold flex items-center gap-1 text-[10px] bg-red-50 p-2.5 rounded-xl border border-red-100">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>服务异常</span>
                </div>
              )}
            </div>
          </div>

          {/* DUMMY SUBMIT TRIGGER TO HANDLE ENTER PRESS */}
          <button type="submit" className="hidden" />

        </form>
      </div>
    </div>
  );
}
