import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Heart, 
  ShoppingCart, 
  Plus, 
  Minus, 
  ChevronLeft, 
  Trash2, 
  Sparkles, 
  CheckCircle2, 
  ShoppingBag, 
  ArrowRight,
  Edit2, 
  Tag,
  Package,
  Layers,
  CreditCard,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Share2,
  MoreHorizontal,
  ThumbsUp,
  Gift,
  AlertCircle,
  Menu,
  Home,
  User,
  LayoutGrid,
  SlidersHorizontal
} from 'lucide-react';
import { Product, Order, Customer, Campaign, StoreSettings } from '../types';

interface StorefrontViewProps {
  products: Product[];
  orders: Order[];
  onUpdateOrders: (updated: Order[]) => void;
  onUpdateProducts: (updated: Product[]) => void;
  customers: Customer[];
  onUpdateCustomers: (updated: Customer[]) => void;
  campaigns: Campaign[];
  localText: (en: string, zh: string) => string;
  settings: StoreSettings;
}

interface CartItem {
  product: Product;
  quantity: number;
  selectedColor: string;
  selectedSize: string;
  customPrice?: number; // Price active based on the shopper price list group
}

export function StorefrontView({
  products,
  orders,
  onUpdateOrders,
  onUpdateProducts,
  customers,
  onUpdateCustomers,
  campaigns,
  localText,
  settings
}: StorefrontViewProps) {
  // Navigation active frame inside the phone preview:
  // 'home' = Elegant e-commerce brand storefront home page (Mockup screenshot!)
  // 'details' = Flagship single product details page
  // 'cart' = Easy secure checkout bag
  const [mobileActiveFrame, setMobileActiveFrame] = useState<'home' | 'details' | 'cart'>('home');

  // Multi-tab sub views inside 'home' active frame
  const [storefrontTab, setStorefrontTab] = useState<'home' | 'categories' | 'wishlist' | 'account'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('lumina_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [homeSlideIndex, setHomeSlideIndex] = useState(0);

  // Currently selected product for detail presentation. Defaulting to our premium SoundWave headphones (prod-0)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Active picture index for flagship headphone carousel (1/4 images thumbnails controller)
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Accordion toggle on single product description matches mockup view dropdown
  const [descExpanded, setDescExpanded] = useState(false);

  // Customer Group Price List Selection State: Retail, VIP, or Wholesale
  // Globally updates active storefront pricing
  const [activePriceList, setActivePriceList] = useState<'retail' | 'vip' | 'wholesale'>('retail');

  // State to control of the All Products & Merchant Management Panel Overlay / Dialog
  const [allProductsPortalOpen, setAllProductsPortalOpen] = useState(false);
  const [portalTab, setPortalTab] = useState<'list' | 'inventory' | 'categories' | 'giftcards' | 'prices'>('list');

  // Interactive configurations for color & size
  const [currentColor, setCurrentColor] = useState('Silver White');
  const [currentSize, setCurrentSize] = useState('Regular');
  const [quantity, setQuantity] = useState(1);

  // Cart list
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCampaign, setAppliedCampaign] = useState<Campaign | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Checkout modal success triggers
  const [isCheckoutSuccess, setIsCheckoutSuccess] = useState(false);
  const [newOrderSlip, setNewOrderSlip] = useState<Order | null>(null);

  // Form states for creating & editing products inside All Products dashboard
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [formId, setFormId] = useState('');
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState(0);
  const [formOriginalPrice, setFormOriginalPrice] = useState(0);
  const [formStock, setFormStock] = useState(0);
  const [formCategory, setFormCategory] = useState('Consumer Electronics');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBarcode, setFormBarcode] = useState('');
  const [formIsGiftCard, setFormIsGiftCard] = useState(false);
  const [formVipPrice, setFormVipPrice] = useState(0);
  const [formWholesalePrice, setFormWholesalePrice] = useState(0);

  // Form states for Category/Collections CRUD
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Auto-select SoundWave Pro headphones as the star product initially
  useEffect(() => {
    if (products.length > 0 && !selectedProduct) {
      const soundwave = products.find(p => p.id === 'prod-0') || products[0];
      setSelectedProduct(soundwave);
    }
  }, [products, selectedProduct]);

  // Handle color or size resets on switching product
  useEffect(() => {
    if (selectedProduct) {
      if (selectedProduct.colors && selectedProduct.colors.length > 0) {
        // Map hex code or name back to text presentation label
        if (selectedProduct.colors[0] === '#e2e8f0') setCurrentColor('Silver White');
        else if (selectedProduct.colors[0] === '#1e293b') setCurrentColor('Summit Black');
        else if (selectedProduct.colors[0] === '#1e3a8a') setCurrentColor('Navy Blue');
        else if (selectedProduct.colors[0] === '#fda4af') setCurrentColor('Sakura Blush');
        else if (selectedProduct.colors[0] === '#86efac') setCurrentColor('Sage Green');
        else setCurrentColor('Silver White');
      } else {
        if (selectedProduct.category === 'Fashion Accessories') {
          setCurrentColor('Charcoal Black');
        } else if (selectedProduct.category === 'Home & Living') {
          setCurrentColor('Celadon Green');
        } else {
          setCurrentColor('Silver White');
        }
      }
      setQuantity(1);
      setActiveImageIndex(0);
    }
  }, [selectedProduct]);

  // Categories list
  const uniqueCategories = Array.from(new Set(products.map(p => p.category || 'Consumer Electronics')));

  // Get pricing for current shopper price list group
  const getGroupPrice = (product: Product) => {
    if (activePriceList === 'vip') {
      return product.priceList?.vip ?? Math.round(product.price * 0.85); // Default 15% VIP discount if not saved
    }
    if (activePriceList === 'wholesale') {
      return product.priceList?.wholesale ?? Math.round(product.price * 0.70); // Default 30% Wholesale discount
    }
    return product.price; // Retail normal
  };

  // Switch image on details frame
  const galleryImages = selectedProduct?.images || [
    selectedProduct?.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=400&q=80'
  ];

  // Colors available for primary flagship headphones
  const swatchesColors = [
    { label: 'Silver White', hex: '#e2e8f0', bg: 'bg-slate-200' },
    { label: 'Summit Black', hex: '#1e293b', bg: 'bg-slate-800' },
    { label: 'Navy Blue', hex: '#1e3a8a', bg: 'bg-blue-800' },
    { label: 'Sakura Blush', hex: '#fda4af', bg: 'bg-pink-300' },
    { label: 'Sage Green', hex: '#86efac', bg: 'bg-emerald-300' }
  ];

  // Heart wishlist click toggle
  const toggleWishlist = (productId: string) => {
    setWishlist(prev => {
      let next;
      if (prev.includes(productId)) {
        next = prev.filter(id => id !== productId);
      } else {
        next = [...prev, productId];
      }
      localStorage.setItem('lumina_wishlist', JSON.stringify(next));
      return next;
    });
  };

  // Special Offer quick checkout claim triggers
  const handleClaimSpecialOffer = () => {
    // Look up for coupon in campaign settings or default to WELCOME15
    const promoCode = campaigns[0]?.code || 'WELCOME15';
    setCouponCode(promoCode.toUpperCase());
    
    // Auto populate cart with a default product (SoundWave) if count equals 0 so they can visual checkout instantly
    if (cart.length === 0 && products.length > 0) {
      const fallbackProd = products.find(p => p.id === 'prod-0') || products[0];
      setCart([{
        product: fallbackProd,
        quantity: 1,
        selectedColor: 'Silver White',
        selectedSize: 'Regular',
        customPrice: getGroupPrice(fallbackProd)
      }]);
    }
    
    // Settle focus directly to cart Checkout bag
    setMobileActiveFrame('cart');
    
    // Run delayed settlement simulation to apply coupon automatically
    setTimeout(() => {
      const activeCamp = campaigns[0] || {
        id: 'camp-welcome',
        name: 'Welcome Special discount',
        code: 'WELCOME15',
        type: 'percentage',
        value: 15,
        status: 'Active'
      };
      setAppliedCampaign(activeCamp);
      setCouponSuccess(localText(`Promo Code "${activeCamp.code}" (15% Off) applied to checkout! 🎉`, `首单福利特惠券已自动为您加算，限时 15% 折抵现已生效！🎉`));
    }, 120);
  };

  // Add to Cart Handlers
  const handleAddToCart = () => {
    if (!selectedProduct) return;
    
    // Check if item exceeds stock limit
    if (selectedProduct.stock <= 0) {
      alert(localText('Out of stock!', '该商品库存不足！'));
      return;
    }

    const itemPrice = getGroupPrice(selectedProduct);

    const existingIndex = cart.findIndex(
      item => item.product.id === selectedProduct.id && 
              item.selectedColor === currentColor && 
              item.selectedSize === currentSize &&
              item.customPrice === itemPrice
    );

    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += quantity;
      setCart(updated);
    } else {
      setCart(prev => [...prev, {
        product: selectedProduct,
        quantity,
        selectedColor: currentColor,
        selectedSize: currentSize,
        customPrice: itemPrice
      }]);
    }

    alert(localText(`Added ${quantity} units of ${selectedProduct.name} to Cart!`, `已加入 ${quantity} 件商品至购物袋！`));
  };

  // Direct checkout
  const handleBuyNow = () => {
    if (!selectedProduct) return;
    if (selectedProduct.stock <= 0) {
      alert(localText('Out of stock!', '该商品已售罄！'));
      return;
    }

    // Set up direct single checkout
    const itemPrice = getGroupPrice(selectedProduct);
    const directCartItem: CartItem = {
      product: selectedProduct,
      quantity,
      selectedColor: currentColor,
      selectedSize: currentSize,
      customPrice: itemPrice
    };

    setCart([directCartItem]);
    setMobileActiveFrame('cart');
  };

  // Adjust Cart Level items
  const updateCartQty = (idx: number, delta: number) => {
    const updated = [...cart];
    updated[idx].quantity += delta;
    if (updated[idx].quantity <= 0) {
      updated.splice(idx, 1);
    }
    setCart(updated);
  };

  // Apply Campaign Coupons
  const handleApplyCoupon = () => {
    setCouponError('');
    setCouponSuccess('');
    
    if (!couponCode.trim()) return;

    const matched = campaigns.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase());
    if (!matched) {
      setCouponError(localText('Invalid coupon code.', '没有找到匹配的折扣码'));
      return;
    }

    if (matched.status !== 'Active') {
      setCouponError(localText('This coupon has expired.', '当前的特惠礼券已失效'));
      return;
    }

    setAppliedCampaign(matched);
    setCouponSuccess(localText(`Promo ${matched.code} active!`, `已成功加算！专属折抵码 ${matched.code} 生效`));
  };

  // Calculate prices
  const cartSubtotal = cart.reduce((sum, item) => sum + ((item.customPrice ?? item.product.price) * item.quantity), 0);
  
  let discountAmount = 0;
  if (appliedCampaign) {
    if (appliedCampaign.type === 'percentage') {
      discountAmount = Math.round(cartSubtotal * (appliedCampaign.value / 100));
    } else if (appliedCampaign.type === 'fixed_amount') {
      discountAmount = appliedCampaign.value;
    }
  }

  const finalTax = Math.round((cartSubtotal - discountAmount) * (settings.taxRate / 100));
  const cartTotalTotal = Math.max(0, cartSubtotal - discountAmount + finalTax);

  // checkout submission creating authentic Order 
  const handleCheckout = () => {
    if (cart.length === 0) return;

    // Validate and deduct stock
    let stockExceeded = false;
    const mutatedProducts = products.map(p => {
      const cartItemsForProduct = cart.filter(c => c.product.id === p.id);
      const totalRequested = cartItemsForProduct.reduce((sum, item) => sum + item.quantity, 0);

      if (totalRequested > p.stock) {
        stockExceeded = true;
        alert(localText(`Insufficient stock for ${p.name}! Only ${p.stock} units left.`, `商品【${p.name}】库存不足（仅剩 ${p.stock} 件）`));
      }

      return {
        ...p,
        stock: p.stock - totalRequested,
        salesCount: (p.salesCount || 0) + totalRequested
      };
    });

    if (stockExceeded) return;

    // Mutate back statefully
    onUpdateProducts(mutatedProducts);

    // Random dynamic real shopper name 
    const buyerNames = ['Dmitri Volkov', 'Alex Vance', 'Sophia Laurent', 'Tanaka Ken', 'Li Wei'];
    const chosenBuyer = buyerNames[Math.floor(Math.random() * buyerNames.length)];
    const chosenEmail = `${chosenBuyer.toLowerCase().replace(/\s+/g, '')}@orionshopper.com`;

    // Try finding existing customer 
    const custIdx = customers.findIndex(c => c.email === chosenEmail);
    if (custIdx > -1) {
      const updatedCusts = [...customers];
      updatedCusts[custIdx].totalSpent += cartTotalTotal;
      updatedCusts[custIdx].ordersCount += 1;
      onUpdateCustomers(updatedCusts);
    } else {
      const brandNewCustomer: Customer = {
        id: `CUST-${Date.now().toString().slice(-4)}`,
        name: chosenBuyer,
        email: chosenEmail,
        phone: '138' + Math.floor(10000000 + Math.random() * 90000000).toString(),
        totalSpent: cartTotalTotal,
        ordersCount: 1,
        country: settings.language === 'Chinese' ? '中国' : 'United States',
        avatarColor: ['bg-purple-600', 'bg-indigo-600', 'bg-emerald-600', 'bg-pink-600', 'bg-slate-700'][Math.floor(Math.random() * 5)]
      };
      onUpdateCustomers([...customers, brandNewCustomer]);
    }

    // Assemble dynamic order payload
    const createdOrder: Order = {
      id: `ORD-${Math.floor(6200 + Math.random() * 3700)}`,
      customerName: chosenBuyer,
      customerEmail: chosenEmail,
      amount: cartTotalTotal,
      status: 'Paid',
      date: new Date().toISOString().split('T')[0],
      itemsList: cart.map(item => ({
        name: `${item.product.name} (${item.selectedColor} / size ${item.selectedSize})`,
        qty: item.quantity,
        price: item.customPrice ?? item.product.price
      }))
    };

    onUpdateOrders([createdOrder, ...orders]);
    setNewOrderSlip(createdOrder);
    setIsCheckoutSuccess(true);

    // Increment coupon campaign count
    if (appliedCampaign) {
      const updatedCampaigns = campaigns.map(c => {
        if (c.id === appliedCampaign.id) {
          return { ...c, useCount: c.useCount + 1 };
        }
        return c;
      });
      localStorage.setItem('orion_shopify_campaigns', JSON.stringify(updatedCampaigns));
    }

    // Clear cart
    setCart([]);
    setAppliedCampaign(null);
    setCouponCode('');
  };

  // Add / Edit Product CRUD Submit
  const handleProductFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      alert(localText('Product name cannot be empty', '商品名字不能为空'));
      return;
    }

    if (formMode === 'add') {
      const newProd: Product = {
        id: `prod-${Date.now()}`,
        name: formName,
        price: formPrice,
        originalPrice: formOriginalPrice || undefined,
        stock: formStock,
        category: formCategory,
        status: 'Active',
        description: formDescription,
        imageUrl: formImageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
        salesCount: 0,
        sku: formSku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        barcode: formBarcode || Math.floor(4901230000000 + Math.random() * 9000000).toString(),
        isGiftCard: formIsGiftCard,
        keyFeatures: ['Electronic dispatch', 'Gift wrapping available'],
        priceList: {
          retail: formPrice,
          vip: formVipPrice || Math.round(formPrice * 0.85),
          wholesale: formWholesalePrice || Math.round(formPrice * 0.70)
        }
      };

      onUpdateProducts([...products, newProd]);
      alert(localText('Product published successfully!', '商品发布成功！已存入货仓数据库。'));
    } else {
      // Edit mode
      const updated = products.map(p => {
        if (p.id === formId) {
          return {
            ...p,
            name: formName,
            price: formPrice,
            originalPrice: formOriginalPrice || undefined,
            stock: formStock,
            category: formCategory,
            description: formDescription,
            imageUrl: formImageUrl || p.imageUrl,
            sku: formSku,
            barcode: formBarcode,
            isGiftCard: formIsGiftCard,
            priceList: {
              retail: formPrice,
              vip: formVipPrice || Math.round(formPrice * 0.85),
              wholesale: formWholesalePrice || Math.round(formPrice * 0.7)
            }
          };
        }
        return p;
      });

      onUpdateProducts(updated);
      alert(localText('Product updated successfully!', '商品信息编辑保存成功！'));
    }

    // Reset Form
    setIsProductFormOpen(false);
    resetProductForm();
  };

  const resetProductForm = () => {
    setFormId('');
    setFormName('');
    setFormPrice(0);
    setFormOriginalPrice(0);
    setFormStock(0);
    setFormCategory('Consumer Electronics');
    setFormDescription('');
    setFormImageUrl('');
    setFormSku('');
    setFormBarcode('');
    setFormIsGiftCard(false);
    setFormVipPrice(0);
    setFormWholesalePrice(0);
  };

  const handleOpenEditForm = (p: Product) => {
    setFormId(p.id);
    setFormName(p.name);
    setFormPrice(p.price);
    setFormOriginalPrice(p.originalPrice || 0);
    setFormStock(p.stock);
    setFormCategory(p.category);
    setFormDescription(p.description || '');
    setFormImageUrl(p.imageUrl || '');
    setFormSku(p.sku || '');
    setFormBarcode(p.barcode || '');
    setFormIsGiftCard(!!p.isGiftCard);
    setFormVipPrice(p.priceList?.vip || Math.round(p.price * 0.85));
    setFormWholesalePrice(p.priceList?.wholesale || Math.round(p.price * 0.7));

    setFormMode('edit');
    setIsProductFormOpen(true);
  };

  // Add category / collection
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    // Check if category name matches any existing
    if (uniqueCategories.includes(newCatName.trim())) {
      alert(localText('Collection already exists', '此分类标签/系列已存在'));
      return;
    }

    // Formulate a custom gift voucher / product block associated with the brand-new category
    const dummyAssocProduct: Product = {
      id: `prod-cat-${Date.now()}`,
      name: `${newCatName.trim()} 专属概念品`,
      price: 199,
      stock: 10,
      category: newCatName.trim(),
      status: 'Draft',
      description: newCatDesc || '新系列系列专属创意展示单品',
      salesCount: 0,
      sku: `SKU-COLL-${Date.now().toString().slice(-4)}`
    };

    onUpdateProducts([...products, dummyAssocProduct]);
    setNewCatName('');
    setNewCatDesc('');
    alert(localText(`Collection "${newCatName}" defined successfully!`, `系列 "${newCatName}" 新创成功！`));
  };

  // Delete product
  const handleDeleteProduct = (id: string) => {
    if (confirm(localText('Are you sure you want to delete this product?', '确定从货架永久下架此商品吗？'))) {
      const updated = products.filter(p => p.id !== id);
      onUpdateProducts(updated);
      if (selectedProduct?.id === id) {
        setSelectedProduct(updated[0] || null);
      }
    }
  };

  // Isolate gift cards specifically
  const giftCardProducts = products.filter(p => p.isGiftCard === true || p.category === 'Gift Cards');

  const currencySymbol = settings.currency === 'USD' ? '$' : settings.currency === 'CNY' ? '¥' : '$';

  return (
    <div className="flex-1 w-full bg-slate-50 p-2 md:p-6 flex flex-col justify-center items-center min-h-0 min-w-0 font-sans">
      
      {/* 1. Target Outer Sizing and Screen Presentation */}
      <div className="w-full max-w-4xl mx-auto relative flex flex-col items-stretch justify-center">
        
        {/* ======================================================== */}
        {/* SINGLE IMMERSIVE VIEWPORT (ELEGANT BORDERLESS SCREEN MATCHING IMAGE 2) */}
        {/* ======================================================== */}
        {/* ======================================================== */}
        {/* SINGLE IMMERSIVE VIEWPORT (ELEGANT BORDERLESS SCREEN MATCHING IMAGE 2) */}
        {/* ======================================================== */}
        {mobileActiveFrame === 'home' ? (
          <div id="iphone_storefront_home" className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative flex flex-col w-full animate-fade-in text-left min-h-[600px] max-h-[780px] pb-16">
            
            {/* 1. iOS status bar mockup */}
            <div className="px-5 py-2.5 flex justify-between items-center bg-slate-50 border-b border-slate-100/50 text-[10px] font-bold text-slate-400 select-none shrink-0">
              <span>9:41</span>
              <div className="flex items-center gap-1.5">
                <span>📶</span>
                <span>📶</span>
                <span>🔋 100%</span>
              </div>
            </div>

            {/* 2. Top Navigation header row matching screenshot exactly */}
            <div className="px-5 py-3 flex items-center justify-between bg-white border-b border-slate-50 shrink-0 select-none">
              <button 
                onClick={() => setAllProductsPortalOpen(true)}
                className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                title="Commercial Portal Hub"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
              <span className="text-sm font-black text-slate-800 tracking-[0.2em] font-sans">LUMINA</span>
              <button 
                onClick={() => setMobileActiveFrame('cart')}
                className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition relative cursor-pointer"
                title="Checkout Cart Bag"
              >
                <ShoppingBag className="w-4.5 h-4.5" />
                {cart.reduce((sum, item) => sum + item.quantity, 0) > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 outline outline-2 outline-white text-[8px] font-extrabold text-white rounded-full flex items-center justify-center">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
              </button>
            </div>

            {/* ======================= TABS CONTAINER ======================= */}
            {storefrontTab === 'home' && (
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4.5 pb-8 animate-fade-in scrollbar-none">
                
                {/* Modern search input with Left search and Right filters slider icons inside block */}
                <div className="relative group">
                  <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={localText("Search products...", "搜索时尚商品...")}
                    className="w-full bg-slate-55 border border-slate-150 rounded-2xl pl-10 pr-10 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-300 transition"
                  />
                  <div className="absolute inset-y-0 right-3.5 flex items-center text-slate-400 pointer-events-none">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                </div>

                {/* Sliding Hero Banner with page navigation circles as indicators */}
                {(() => {
                  const slideItems = [
                    {
                      topic: localText("New Collection", "春季上新"),
                      title: localText("Spring Essentials", "春季精选系列"),
                      subtitle: localText("Fresh styles for the new season", "轻灵质感，焕新春日穿搭风尚"),
                      bg: "from-purple-100 via-indigo-50 to-pink-100",
                      badgeBg: "bg-purple-200/60 text-purple-800",
                      prodTargetIndex: products.findIndex(p => p.id === 'prod-2') >= 0 ? products.findIndex(p => p.id === 'prod-2') : 0
                    },
                    {
                      topic: localText("Pure Sound", "发烧声学"),
                      title: localText("SoundWave Premium", "极致环绕声学"),
                      subtitle: localText("Active noise cancelling ANC", "SoundWave 精选主动降噪旗舰耳机"),
                      bg: "from-cyan-100 via-teal-50 to-indigo-100",
                      badgeBg: "bg-cyan-200/60 text-cyan-800",
                      prodTargetIndex: products.findIndex(p => p.id === 'prod-0') >= 0 ? products.findIndex(p => p.id === 'prod-0') : 0
                    },
                    {
                      topic: localText("Stoneware Craft", "京都手作"),
                      title: localText("Kyoto Ceramics", "匠人手作粗陶"),
                      subtitle: localText("Kyoto classic tea cups & living bowls", "手感温润，致敬极简日式美学"),
                      bg: "from-amber-100 via-orange-50 to-yellow-105",
                      badgeBg: "bg-amber-200/60 text-amber-805",
                      prodTargetIndex: products.findIndex(p => p.id === 'prod-1') >= 0 ? products.findIndex(p => p.id === 'prod-1') : 0
                    }
                  ];
                  const idxSafe = homeSlideIndex % slideItems.length;
                  const currentSlide = slideItems[idxSafe];
                  const targetProdObj = products[currentSlide.prodTargetIndex] || products[0];

                  return (
                    <div className={`relative bg-gradient-to-br ${currentSlide.bg} rounded-2xl p-5 flex items-center justify-between min-h-[145px] overflow-hidden group select-none`}>
                      <div className="flex-1 space-y-2.5 z-10 text-left">
                        <span className={`px-2.5 py-0.5 rounded-full text-[8.5px] font-black uppercase tracking-wider ${currentSlide.badgeBg}`}>
                          {currentSlide.topic}
                        </span>
                        <div className="space-y-1">
                          <h3 className="text-sm sm:text-base font-black text-slate-800 tracking-tight leading-none">{currentSlide.title}</h3>
                          <p className="text-[10px] text-slate-500 font-bold leading-tight">{currentSlide.subtitle}</p>
                        </div>
                        <button
                          onClick={() => {
                            if (targetProdObj) {
                              setSelectedProduct(targetProdObj);
                              setMobileActiveFrame('details');
                            }
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[9px] px-3.5 py-1.5 rounded-xl transition shadow-xs cursor-pointer inline-block"
                        >
                          {localText('Shop Now', '立即选购')}
                        </button>
                      </div>

                      {/* Right artwork image preview of clothing/headsets */}
                      {targetProdObj?.imageUrl && (
                        <div className="w-24 h-24 relative select-none shrink-0 pointer-events-none pl-2 flex items-center justify-center animate-fade-in">
                          <div className="absolute inset-0 bg-white/20 blur-md rounded-full" />
                          <img 
                            src={targetProdObj.imageUrl} 
                            alt="" 
                            className="w-full h-full object-contain drop-shadow-md scale-110 relative transform hover:scale-115 transition duration-300" 
                          />
                        </div>
                      )}

                      {/* Dot controller slide switches */}
                      <div className="absolute bottom-2.5 left-5 flex gap-1 z-20">
                        {slideItems.map((_, dotId) => (
                          <button
                            key={dotId}
                            onClick={() => setHomeSlideIndex(dotId)}
                            className={`w-1.5 h-1.5 rounded-full transition-all ${homeSlideIndex === dotId ? 'bg-indigo-600 w-3' : 'bg-slate-300'}`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 4 circle icon categories */}
                <div className="grid grid-cols-4 gap-2 select-none">
                  {[
                    {
                      label: localText('Clothing', '潮流服饰'),
                      icon: <Layers className="w-4.5 h-4.5 text-indigo-600" />,
                      bg: "bg-indigo-50 border border-indigo-100",
                      categoryToFilter: "Fashion Accessories"
                    },
                    {
                      label: localText('Bags Home', '极简生活'),
                      icon: <ShoppingBag className="w-4.5 h-4.5 text-cyan-600" />,
                      bg: "bg-cyan-50 border border-cyan-100",
                      categoryToFilter: "Home & Living"
                    },
                    {
                      label: localText('Electronics', '智能硬体'),
                      icon: <Sparkles className="w-4.5 h-4.5 text-rose-600" />,
                      bg: "bg-rose-50 border border-rose-100",
                      categoryToFilter: "Consumer Electronics"
                    },
                    {
                      label: localText('Gift Card', '礼券卡包'),
                      icon: <Gift className="w-4.5 h-4.5 text-emerald-600" />,
                      bg: "bg-emerald-50 border border-emerald-100",
                      categoryToFilter: "Gift Cards"
                    }
                  ].map((catItem, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedCategory(catItem.categoryToFilter);
                        setStorefrontTab('categories');
                      }}
                      className="flex flex-col items-center justify-center space-y-1.5 group cursor-pointer"
                    >
                      <div className={`w-10.5 h-10.5 rounded-full ${catItem.bg} flex items-center justify-center transition group-hover:scale-105 shadow-2xs`}>
                        {catItem.icon}
                      </div>
                      <span className="text-[10px] font-black text-slate-600 tracking-tight group-hover:text-indigo-600 transition">{catItem.label}</span>
                    </button>
                  ))}
                </div>

                {/* "Best Sellers" Headers plus product grid */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center select-none">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">{localText('Best Sellers', '热销明星单品')}</h4>
                    <button 
                      onClick={() => {
                        setSelectedCategory(null);
                        setStorefrontTab('categories');
                      }} 
                      className="text-[10px] font-extrabold text-indigo-600 hover:text-indigo-800 transition flex items-center"
                    >
                      {localText('View all >', '查看全部 >')}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {products
                      .filter(p => !p.status || p.status === 'Active')
                      .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category?.toLowerCase().includes(searchQuery.toLowerCase()))
                      .slice(0, 4)
                      .map((prod) => {
                        const isFav = wishlist.includes(prod.id);
                        const prodPrice = getGroupPrice(prod);
                        return (
                          <div
                            key={prod.id}
                            className="bg-slate-50 border border-slate-100/55 rounded-2xl overflow-hidden p-2.5 relative flex flex-col justify-between hover:shadow-xs transition duration-200 animate-slide-up group text-left"
                          >
                            {/* Wishlist toggle overlapping */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleWishlist(prod.id);
                              }}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white shadow-sm border border-slate-50 flex items-center justify-center z-10 hover:scale-110 active:scale-95 transition cursor-pointer"
                            >
                              <Heart className={`w-3.5 h-3.5 ${isFav ? 'text-rose-500 fill-rose-500' : 'text-slate-400'}`} />
                            </button>

                            {/* Image wrapper */}
                            <div 
                              onClick={() => {
                                setSelectedProduct(prod);
                                setMobileActiveFrame('details');
                              }}
                              className="aspect-square bg-white rounded-xl overflow-hidden border border-slate-100/70 p-1 flex items-center justify-center cursor-pointer relative"
                            >
                              <img src={prod.imageUrl} alt="" className="w-full h-full object-contain group-hover:scale-105 transition" />
                              {prod.stock <= 0 && (
                                <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                                  <span className="text-[8px] bg-slate-900 text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">Out of Stock</span>
                                </div>
                              )}
                            </div>

                            {/* Details text snippet */}
                            <div 
                              onClick={() => {
                                setSelectedProduct(prod);
                                setMobileActiveFrame('details');
                              }}
                              className="mt-2 space-y-1 text-left cursor-pointer"
                            >
                              <div className="flex items-center gap-1 text-[9px] font-black text-rose-500">
                                <span>★</span>
                                <span>{prod.rating || '4.8'}</span>
                              </div>
                              <h5 className="font-extrabold text-slate-800 text-[10px] line-clamp-1 leading-tight group-hover:text-indigo-600 transition">
                                {prod.name}
                              </h5>
                              <div className="flex items-baseline gap-1 bg-white p-1 rounded-lg border border-slate-100 shadow-3xs">
                                <span className="text-[11px] font-black text-indigo-600">{currencySymbol}{prodPrice}</span>
                                {prod.originalPrice && prod.originalPrice > prodPrice && (
                                  <span className="text-[8px] text-slate-400 line-through">{currencySymbol}{prod.originalPrice}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Beautiful coupon banner "Special Offer" */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-3 flex items-center justify-between shadow-2xs select-none relative overflow-hidden">
                  <div className="absolute -right-6 -bottom-6 w-20 h-20 bg-indigo-100/40 rounded-full blur-xl shrink-0" />
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-rose-500 shadow-sm border border-rose-50">
                      <Gift className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <span className="text-[8px] font-black uppercase text-indigo-500 tracking-wider">Special Offer</span>
                      <h4 className="font-extrabold text-slate-800 text-xs mt-0.5">Get 15% Off - On your first order</h4>
                    </div>
                  </div>
                  <button
                    onClick={handleClaimSpecialOffer}
                    className="relative z-10 bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-extrabold px-3.5 py-1.5 rounded-xl transition shadow-xs cursor-pointer shrink-0"
                  >
                    {localText('Claim Now', '立即领用')}
                  </button>
                </div>

                {/* New arrivals segment matching */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center select-none">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">{localText('New Arrivals', '最新潮品速递')}</h4>
                  </div>

                  <div className="space-y-2">
                    {products
                      .filter(p => !p.status || p.status === 'Active')
                      .reverse()
                      .slice(0, 3)
                      .map((prod) => {
                        const prodPrice = getGroupPrice(prod);
                        return (
                          <div
                            key={prod.id}
                            onClick={() => {
                              setSelectedProduct(prod);
                              setMobileActiveFrame('details');
                            }}
                            className="bg-white border border-slate-100 rounded-2xl p-2 flex gap-3 items-center hover:bg-slate-50 transition cursor-pointer select-none group"
                          >
                            <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl overflow-hidden p-1 flex items-center justify-center shrink-0 shadow-3xs">
                              <img src={prod.imageUrl} alt="" className="w-full h-full object-contain animate-fade-in" />
                            </div>
                            <div className="flex-1 min-w-0 space-y-0.5">
                              <h5 className="font-extrabold text-slate-800 text-[10px] line-clamp-1 leading-tight group-hover:text-indigo-600 transition">
                                {prod.name}
                              </h5>
                              <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wide">
                                {prod.category}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-[11px] font-black text-slate-905 block">{currencySymbol}{prodPrice}</span>
                              <span className="text-[8px] font-black text-rose-500">New 🔥</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

              </div>
            )}

            {/* Tab 2: CATEGORIES VIEW */}
            {storefrontTab === 'categories' && (
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-none pb-8 animate-fade-in text-slate-700">
                <div className="flex items-center justify-between border-b border-slate-105 pb-2 bg-white sticky top-0 z-10 select-none">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-widest">{localText('Categories Boutique', '品类主题精品馆')}</span>
                  {selectedCategory && (
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="text-[9px] bg-slate-100 hover:bg-slate-250 text-slate-705 px-2.5 py-0.5 rounded-full font-black transition cursor-pointer"
                    >
                      {localText('Clear Filter', '清除筛选')}
                    </button>
                  )}
                </div>

                {/* Horizontally scrolling buttons for Categories */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1 select-none shrink-0">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`px-3.5 py-1.5 rounded-xl text-[10px] font-black transition shrink-0 cursor-pointer ${!selectedCategory ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-150'}`}
                  >
                    All 🌟
                  </button>
                  {uniqueCategories.map((catName) => (
                    <button
                      key={catName}
                      onClick={() => setSelectedCategory(catName)}
                      className={`px-3.5 py-1.5 rounded-xl text-[10px] font-black transition shrink-0 cursor-pointer ${selectedCategory === catName ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-150'}`}
                    >
                      {catName}
                    </button>
                  ))}
                </div>

                {/* Matched product list */}
                <div className="space-y-2.5">
                  {products
                    .filter(p => !p.status || p.status === 'Active')
                    .filter(p => !selectedCategory || p.category === selectedCategory)
                    .map((prod) => {
                      const prodPrice = getGroupPrice(prod);
                      const isFav = wishlist.includes(prod.id);
                      return (
                        <div
                          key={prod.id}
                          onClick={() => {
                            setSelectedProduct(prod);
                            setMobileActiveFrame('details');
                          }}
                          className="bg-slate-50 hover:bg-indigo-50/20 border border-slate-100 rounded-2xl p-2.5 flex items-center justify-between transition cursor-pointer select-none group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 bg-white border border-slate-150 rounded-xl overflow-hidden p-1 flex items-center justify-center shrink-0 shadow-3xs">
                              <img src={prod.imageUrl} alt="" className="w-full h-full object-contain" />
                            </div>
                            <div className="min-w-0 space-y-0.5 text-left">
                              <h5 className="font-extrabold text-slate-800 text-[10.5px] line-clamp-1 group-hover:text-indigo-600 transition">{prod.name}</h5>
                              <p className="text-[8.5px] text-slate-400 font-extrabold tracking-wider uppercase">{prod.category || 'Standard'}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <span className="text-[11px] font-black text-indigo-600 block">{currencySymbol}{prodPrice}</span>
                              <span className="text-[8px] text-slate-400 block">Stock: {prod.stock}</span>
                            </div>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleWishlist(prod.id);
                              }}
                              className="w-7 h-7 rounded-full bg-white border border-slate-150 flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer"
                            >
                              <Heart className={`w-3.5 h-3.5 ${isFav ? 'text-rose-500 fill-rose-500' : 'text-slate-350'}`} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                  {products.filter(p => !p.status || p.status === 'Active').filter(p => !selectedCategory || p.category === selectedCategory).length === 0 && (
                    <div className="py-16 text-center text-slate-400 text-[11px] select-none">
                      <span className="text-3xl block animate-pulse">📦</span>
                      <p className="mt-2 font-bold">No product listed in this collection yet.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: WISHLIST / FAVORITES VIEW */}
            {storefrontTab === 'wishlist' && (
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-none pb-8 animate-fade-in text-slate-700">
                <div className="border-b border-slate-100 pb-2 select-none text-left">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-widest">{localText('My Favorites', '我的至爱礼遇')}</span>
                </div>

                {wishlist.length === 0 ? (
                  <div className="py-24 text-center text-slate-400 select-none space-y-3.5">
                    <span className="text-4xl block animate-bounce">💖</span>
                    <div>
                      <p className="font-extrabold text-slate-700 text-xs">Your wishlist is empty</p>
                      <p className="text-[9px] text-[#a0aec0] mt-1 font-bold">Tap the heart on any product to save it here</p>
                    </div>
                    <button
                      onClick={() => setStorefrontTab('home')}
                      className="bg-slate-905 text-white font-extrabold text-[9px] px-6 py-2 rounded-xl"
                    >
                      {localText('Discover Trends', '探索潮流趋势')}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pb-4">
                    {products
                      .filter(p => wishlist.includes(p.id))
                      .map((prod) => {
                        const prodPrice = getGroupPrice(prod);
                        return (
                          <div
                            key={prod.id}
                            className="bg-slate-50 border border-slate-100 rounded-2xl p-2.5 relative flex flex-col justify-between hover:shadow-md transition animate-scale-up group text-left"
                          >
                            <button
                              onClick={() => toggleWishlist(prod.id)}
                              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center z-10 transition cursor-pointer"
                            >
                              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                            </button>

                            <div 
                              onClick={() => {
                                setSelectedProduct(prod);
                                setMobileActiveFrame('details');
                              }}
                              className="aspect-square bg-white rounded-xl overflow-hidden border border-slate-150 p-1 flex items-center justify-center cursor-pointer shadow-3xs"
                            >
                              <img src={prod.imageUrl} alt="" className="w-full h-full object-contain" />
                            </div>

                            <div 
                              onClick={() => {
                                setSelectedProduct(prod);
                                setMobileActiveFrame('details');
                              }}
                              className="mt-2 space-y-1 cursor-pointer"
                            >
                              <h5 className="font-extrabold text-slate-800 text-[10px] line-clamp-1 group-hover:text-indigo-600 transition">{prod.name}</h5>
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-black text-slate-900">{currencySymbol}{prodPrice}</span>
                                <span className="text-[8px] bg-indigo-50 font-black text-indigo-600 px-1.5 py-0.5 rounded-md uppercase">Shop</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: USER ACCOUNT PREFERENCES */}
            {storefrontTab === 'account' && (
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-none pb-8 animate-fade-in text-slate-700">
                
                {/* Visual User Profile avatar block */}
                <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-[24px] p-4 text-white shadow-md flex items-center gap-3.5 select-none text-left relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,indigo-500_0%,transparent_60%)] opacity-30 pointer-events-none" />
                  <div className="w-12 h-12 rounded-full bg-indigo-500/20 outline outline-3 outline-indigo-400 flex items-center justify-center text-lg font-black shrink-0 relative">
                    👤
                  </div>
                  <div className="relative z-10">
                    <h4 className="font-extrabold text-xs tracking-tight">Lumina Devotee</h4>
                    <p className="text-[9px] text-indigo-200 mt-0.5 font-bold">shusishusi2025@gmail.com</p>
                    <div className="mt-1.5 inline-flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider text-indigo-300">
                      <span>🏷️</span>
                      <span>Level: {activePriceList.toUpperCase()}</span>
                    </div>
                  </div>
                </div>

                {/* Account Actions Section */}
                <div className="space-y-4">
                  
                  {/* Global Customer Tier Switch element */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 space-y-2.5 select-none text-left">
                    <div>
                      <p className="text-[10px] font-black text-slate-700">{localText('Shopper Pricing Tier', '等级与报价切换')}</p>
                      <p className="text-[8px] text-slate-400 mt-0.5">Directly alters storefront pricing across elements</p>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { key: 'retail', label: 'Retail', desc: '100% price' },
                        { key: 'vip', label: 'VIP Member', desc: '15% Off' },
                        { key: 'wholesale', label: 'Wholesale Partner', desc: '30% Off' }
                      ].map((grp) => (
                        <button
                          key={grp.key}
                          onClick={() => {
                            setActivePriceList(grp.key as any);
                            alert(localText(`Altered Shopper Price list to [${grp.label}]! Storefront pricing updated.`, `价格体系已全局切换为 [${grp.label}]！`));
                          }}
                          className={`p-2 rounded-xl flex flex-col items-center justify-center transition border cursor-pointer ${activePriceList === grp.key ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs' : 'bg-white border-slate-150 text-slate-600 hover:bg-slate-50'}`}
                        >
                          <span className="text-[10px] font-black leading-none">{grp.label}</span>
                          <span className={`text-[7px] mt-1 font-bold ${activePriceList === grp.key ? 'text-indigo-200' : 'text-slate-400'}`}>{grp.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Orders Tracking History */}
                  <div className="space-y-2.5 select-none text-left">
                    <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{localText('Order History', '历史消费账单表')}</h5>
                    
                    {orders.length === 0 ? (
                      <div className="bg-slate-100/50 border border-slate-200 border-dashed rounded-2xl p-6 text-center text-slate-400 text-[10px]">
                        <p>No orders recorded on this account yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {orders.slice(0, 3).map((item) => (
                          <div key={item.id} className="bg-white border border-slate-100 rounded-2xl p-3 flex justify-between items-center text-left">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-mono font-extrabold text-slate-900 uppercase">#{item.id.replace('ord-', '').toUpperCase()}</span>
                                <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-full ${item.status === 'Delivered' || item.status === 'Shipped' || item.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                  {item.status}
                                </span>
                              </div>
                              <p className="text-[8px] text-slate-400">{item.date}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-black text-indigo-600 block">{currencySymbol}{item.amount}</span>
                              <span className="text-[8px] text-slate-400 block font-bold">{(item.itemsList || []).length || 1} Items</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* 3. Persistent bottom tab bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-100 py-3 px-4 flex justify-around items-center rounded-b-3xl z-30 select-none">
              {[
                { tab: 'home', label: localText('Home', '探索展厅'), icon: <Home className="w-5 h-5" /> },
                { tab: 'categories', label: localText('Categories', '品类馆'), icon: <LayoutGrid className="w-5 h-5" /> },
                { tab: 'wishlist', label: localText('Favorites', '心愿单'), icon: <Heart className="w-5 h-5" /> },
                { tab: 'account', label: localText('Account', '档案卡'), icon: <User className="w-5 h-5" /> }
              ].map((dockItem) => {
                const isActive = storefrontTab === dockItem.tab;
                return (
                  <button
                    key={dockItem.tab}
                    onClick={() => setStorefrontTab(dockItem.tab as any)}
                    className={`flex flex-col items-center justify-center transition-all cursor-pointer relative ${isActive ? 'text-indigo-600 scale-105' : 'text-slate-400 hover:text-slate-600 hover:scale-102 font-bold'}`}
                  >
                    {dockItem.icon}
                    <span className="text-[9px] font-black tracking-tight mt-0.5 select-none">{dockItem.label}</span>
                    {dockItem.tab === 'wishlist' && wishlist.length > 0 && (
                      <span className="absolute top-0 right-1 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>

          </div>
        ) : mobileActiveFrame === 'details' ? (
          <div id="iphone_product_detail" className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative flex flex-col w-full animate-fade-in text-left min-h-[550px]">

          {/* Action Header Nav Items on single product */}
          <div className="px-5 py-3 flex items-center justify-between bg-white border-b border-slate-50 shrink-0 z-10">
            <button
              onClick={() => {
                setMobileActiveFrame('home');
              }}
              className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-800 hover:bg-slate-100 transition duration-200 cursor-pointer"
              title="All Products"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Micro pill for Price Book Group Selection in Buyer Storefront Header */}
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-full border border-slate-200">
              <button 
                onClick={() => setActivePriceList('retail')}
                className={`px-2 py-0.5 rounded-full text-[8.5px] font-black transition-all ${
                  activePriceList === 'retail' ? 'bg-slate-900 text-white' : 'text-slate-500'
                }`}
              >
                {localText('Retail', '零售')}
              </button>
              <button 
                onClick={() => setActivePriceList('vip')}
                className={`px-2 py-0.5 rounded-full text-[8.5px] font-black transition-all ${
                  activePriceList === 'vip' ? 'bg-indigo-600 text-white' : 'text-slate-500'
                }`}
              >
                {localText('VIP', '会员')}
              </button>
              <button 
                onClick={() => setActivePriceList('wholesale')}
                className={`px-2 py-0.5 rounded-full text-[8.5px] font-black transition-all ${
                  activePriceList === 'wholesale' ? 'bg-emerald-600 text-white' : 'text-slate-500'
                }`}
              >
                {localText('Bulk', '批发')}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setAllProductsPortalOpen(true)}
                className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                title="Management Console"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              <button
                onClick={() => setMobileActiveFrame('cart')}
                className="relative w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                {cart.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-bounce">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                )}
                <ShoppingCart className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dynamic Scrollable main item display matches screen */}
          {selectedProduct ? (
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 pb-24 text-left select-none">
              
              {/* Image Carousel display */}
              <div className="relative w-full h-56 bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-center overflow-hidden shadow-inner group">
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                  <span className="text-[10px] font-extrabold uppercase bg-amber-500 text-white px-2.5 py-1 rounded-md tracking-wider shadow-sm">
                    {localText('Bestseller', 'Bestseller')}
                  </span>
                  {selectedProduct.isGiftCard && (
                    <span className="text-[10px] font-extrabold uppercase bg-[#6366f1] text-white px-2.5 py-1 rounded-md tracking-wider shadow-sm flex items-center gap-1">
                      <Gift className="w-3 h-3" />
                      {localText('Gift Card', '礼卡')}
                    </span>
                  )}
                </div>

                {/* Heart wish overlay */}
                <button className="absolute top-3 right-3 z-10 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center text-slate-400 hover:text-rose-500 hover:scale-115 transition-all cursor-pointer border border-slate-100">
                  <Heart className="w-5 h-5 fill-current" />
                </button>

                {/* Main Product Frame display selection */}
                <img
                  src={galleryImages[activeImageIndex]}
                  alt={selectedProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-4 transition-transform duration-500 hover:scale-108"
                />

                {/* Floating indicator tag on image */}
                <div className="absolute bottom-3 left-4 bg-slate-900/40 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest leading-none">
                  {activeImageIndex + 1} / {galleryImages.length}
                </div>

                {/* Side thumbnails panel: 4 vertical clickable photos */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-10">
                  {galleryImages.map((img, iIndex) => (
                    <button
                      key={iIndex}
                      onClick={() => setActiveImageIndex(iIndex)}
                      className={`w-7 h-7 rounded-md overflow-hidden bg-white border-2 transition ${
                        activeImageIndex === iIndex ? 'border-indigo-600 scale-110 shadow-md' : 'border-slate-200'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                  <div className="text-[8px] font-extrabold text-slate-400 text-center leading-none mt-1">
                    <ChevronDown className="w-3 h-3 mx-auto text-slate-500 animate-bounce" />
                    <span>View all</span>
                  </div>
                </div>
              </div>

              {/* Title & Reviews blocks */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider bg-indigo-50 px-2 rounded-full">
                    {selectedProduct.category}
                  </span>
                  
                  {/* Reviews Star rating presentation */}
                  <div className="flex items-center gap-1 font-bold text-slate-500 text-[11px] bg-slate-50 px-2 py-0.5 rounded-full shrink-0">
                    <span className="text-amber-400">★</span>
                    <span className="text-slate-700">{selectedProduct.rating || 4.8}</span>
                    <span className="text-slate-400 font-normal">({selectedProduct.reviewCount || '1.2K'})</span>
                  </div>
                </div>

                <h2 className="text-lg font-black text-slate-900 leading-tight select-text">
                  {selectedProduct.name}
                </h2>
              </div>

              {/* Enhanced Interactive Premium Pricing Block */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[#888899] text-[9px] tracking-widest uppercase font-black block">
                    {activePriceList === 'retail' ? localText('Retail Price', '零售参考价') : 
                     activePriceList === 'vip' ? localText('VIP Price List', 'VIP 尊享价') : localText('Wholesale Price List', '量贩批发价')}
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-xl font-black text-slate-900">
                      {currencySymbol}{getGroupPrice(selectedProduct)}
                    </span>
                    {selectedProduct.originalPrice && (
                      <span className="text-[11px] text-slate-400 font-semibold line-through">
                        {currencySymbol}{selectedProduct.originalPrice}
                      </span>
                    )}
                  </div>
                </div>

                {selectedProduct.originalPrice && (
                  <span className="text-[10px] font-extrabold bg-pink-50 text-rose-600 px-2.5 py-1 rounded-full border border-pink-100 shrink-0 uppercase tracking-tight">
                    -{Math.round(((selectedProduct.originalPrice - getGroupPrice(selectedProduct))/selectedProduct.originalPrice)*100)}% {localText('OFF', '优惠')}
                  </span>
                )}
              </div>

              {/* Expandable Description Details Accordion */}
              <div className="space-y-1.5 border-b border-slate-50 pb-2">
                <h4 className="text-[11px] text-slate-400 font-extrabold uppercase tracking-widest">{localText('Description', '商品概念及特点')}</h4>
                <p className={`text-slate-600 text-xs leading-relaxed ${descExpanded ? '' : 'line-clamp-2'}`}>
                  {selectedProduct.description || localText('Exquisite single concept design curated to suit bespoke design profiles.', '甄选京都手作好物，极简优雅设计理念。')}
                </p>
                <button
                  onClick={() => setDescExpanded(!descExpanded)}
                  className="text-indigo-600 font-bold text-[10px] flex items-center gap-0.5 mt-1 cursor-pointer hover:underline"
                >
                  <span>{descExpanded ? localText('Read less', '折叠描述') : localText('Read more', '查看全部描述')}</span>
                  {descExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Colors circle swatches selection */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-slate-500 block uppercase tracking-wider">
                  {localText('Color', '选定配色')}: <span className="text-slate-800 font-black">{currentColor}</span>
                </label>
                <div className="flex items-center gap-3">
                  {swatchesColors.map((col) => {
                    const isPicked = currentColor === col.label;
                    return (
                      <button
                        key={col.label}
                        onClick={() => setCurrentColor(col.label)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center border transition cursor-pointer hover:scale-115 ${
                          isPicked ? 'border-slate-800 ring-2 ring-slate-800/20 shadow-md' : 'border-slate-200'
                        }`}
                        title={col.label}
                      >
                        <span className={`w-6 h-6 rounded-full ${col.bg} border border-white`} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Selector and Stock/Delivery Indicator */}
              <div className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-2xl border border-slate-100 gap-4">
                <div className="flex items-center bg-white rounded-xl px-2.5 py-1.5 border border-slate-150 font-mono gap-3.5">
                  <button
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                    className="w-5 h-5 rounded hover:bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                  <span className="text-xs font-black text-slate-800 w-4 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(prev => Math.min(selectedProduct.stock, prev + 1))}
                    className="w-5 h-5 rounded hover:bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>

                <div className="text-right">
                  <div className="flex items-center justify-end gap-1 text-[#10b981] text-xs font-bold leading-none">
                    <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
                    <span>In Stock / {selectedProduct.stock} {localText('units', '件余量')}</span>
                  </div>
                  <span className="text-[#a0aec0] text-[9px] block font-semibold mt-1">
                    Ships in 1-2 business days
                  </span>
                </div>
              </div>

              {/* Reassurance Grid Layout */}
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 font-semibold antialiased">
                <div className="bg-[#f8fafc]/50 p-2.5 rounded-xl border border-slate-50/50 flex items-center gap-2">
                  <span className="text-base">🚚</span>
                  <div>
                    <h5 className="font-extrabold text-slate-800">{localText('Free Shipping', '免收运费')}</h5>
                    <p className="text-[8.5px] text-slate-400 mt-0.5">On orders over $50</p>
                  </div>
                </div>
                <div className="bg-[#f8fafc]/50 p-2.5 rounded-xl border border-slate-50/50 flex items-center gap-2">
                  <span className="text-base">🔄</span>
                  <div>
                    <h5 className="font-extrabold text-slate-800">{localText('30-Day Returns', '退换保障')}</h5>
                    <p className="text-[8.5px] text-slate-400 mt-0.5">Easy & worry-free</p>
                  </div>
                </div>
                <div className="bg-[#f8fafc]/50 p-2.5 rounded-xl border border-slate-50/50 flex items-center gap-2">
                  <span className="text-base">🛡️</span>
                  <div>
                    <h5 className="font-extrabold text-slate-800">{localText('2-Year Warranty', '2年质保')}</h5>
                    <p className="text-[8.5px] text-slate-400 mt-0.5">Total peace of mind</p>
                  </div>
                </div>
                <div className="bg-[#f8fafc]/50 p-2.5 rounded-xl border border-slate-50/50 flex items-center gap-2">
                  <span className="text-base">🔒</span>
                  <div>
                    <h5 className="font-extrabold text-slate-800">{localText('Secure Checkout', '加密结账')}</h5>
                    <p className="text-[8.5px] text-slate-400 mt-0.5">100% Secure SSL</p>
                  </div>
                </div>
              </div>

              {/* Key Features Bullet marks checklist */}
              <div className="space-y-2 bg-[#f8fafc] p-3 rounded-2xl border border-slate-100">
                <p className="text-[11px] font-black uppercase text-slate-700 tracking-wider">Key Features</p>
                <div className="grid grid-cols-1 gap-1.5 text-xs text-slate-600 font-bold font-sans">
                  {(selectedProduct.keyFeatures || [
                    'Active Noise Cancellation',
                    '40 Hours Battery Life',
                    'High-Res Audio Certification',
                    'Premium Soft Cushions'
                  ]).map((feat, fId) => (
                    <div key={fId} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#10b981] stroke-[2.5] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 font-black">
              {localText('Loading stars...', '正在装载单品...')}
            </div>
          )}

          {/* Bottom Sticky Action Bar inside Phone layout */}
          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur border border-slate-100 rounded-3xl p-2.5 shadow-xl flex items-center gap-2.5 z-25 justify-between">
            {/* Click to open AI Advice chat assist prompt */}
            <button
              onClick={() => {
                alert(localText('Ask AI assistant: "Introduce SoundWave Pro Headphones for me"', '触发AI智脑助理中... 请直接在底部切换到“智脑助理”标签页，即刻开启 AI 销售顾问对话！'));
              }}
              className="w-12 h-12 rounded-2xl bg-slate-50 flex flex-col items-center justify-center hover:bg-slate-100 transition shrink-0 cursor-pointer text-[#10b981]"
              title="Chat with AI Advisor"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span className="text-[8px] font-extrabold mt-0.5 text-slate-600">{localText('Chat AI', 'AI助理')}</span>
            </button>

            <button
              onClick={handleAddToCart}
              className="flex-1 h-12 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-extrabold text-xs rounded-2xl transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <ShoppingCart className="w-4 h-4 text-indigo-600" />
              <span>{localText('Add to Cart', '加入购物袋')}</span>
            </button>

            <button
              onClick={handleBuyNow}
              className="flex-1 h-12 bg-slate-900 text-white hover:bg-slate-800 font-extrabold text-xs rounded-2xl transition cursor-pointer flex items-center justify-center gap-1 bg-gradient-to-r from-slate-900 to-indigo-950 shadow-md"
            >
              <span>⚡ {localText('Buy Now', '极速支付')}</span>
            </button>
          </div>
        </div>
        ) : (
          <div id="iphone_shopping_bag" className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative flex flex-col w-full animate-fade-in text-left min-h-[550px]">

          {/* Cart Header Navigation */}
          <div className="px-5 py-3 flex items-center justify-between bg-white border-b border-slate-50 shrink-0 select-none">
            <button
              onClick={() => {
                if (selectedProduct) {
                  setMobileActiveFrame('details');
                } else {
                  setMobileActiveFrame('home');
                }
              }}
              className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-xs font-black text-slate-800 uppercase tracking-widest">{localText('Secure Checkout', '安全极速结账')}</span>
            <span className="text-[10px] bg-indigo-50 font-black text-indigo-600 px-2.5 py-0.5 rounded-full select-none">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 pb-48 text-slate-600 font-sans text-left">
            {couponSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-[10px] rounded-2xl border border-emerald-100 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                <span>{couponSuccess}</span>
              </div>
            )}
            {couponError && (
              <div className="p-3 bg-rose-50 text-rose-800 text-[10px] rounded-2xl border border-rose-100 font-bold">
                ⚠️ {couponError}
              </div>
            )}

            {cart.length === 0 ? (
              <div className="py-24 text-center space-y-4 text-slate-400 select-none">
                <span className="text-5xl block animate-bounce">🛍️</span>
                <p className="font-extrabold text-slate-700 text-xs">{localText('Your shopping bag is empty', '购物袋空空如也')}</p>
                <button
                  onClick={() => {
                    setMobileActiveFrame('home');
                  }}
                  className="bg-slate-900 text-white hover:bg-slate-800 text-[10px] font-extrabold px-6 py-2.5 rounded-xl cursor-pointer"
                >
                  {localText('Back to Shop', '回单品页')}
                </button>
              </div>
            ) : (
              <div className="space-y-3 select-none">
                {cart.map((item, index) => (
                  <div key={index} className="flex gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-100 hover:shadow-xs transition">
                    <div className="w-14 h-14 bg-white rounded-xl overflow-hidden border border-slate-150 p-1 flex items-center justify-center shrink-0 shadow-sm">
                      <img src={item.product.imageUrl} alt="" className="w-full h-full object-contain" />
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <h4 className="font-extrabold text-slate-800 text-xs line-clamp-1 leading-tight select-text">
                        {item.product.name}
                      </h4>
                      <p className="text-[9px] text-[#a0aec0] font-black uppercase tracking-wider">
                        Color: {item.selectedColor} / Size: {item.selectedSize}
                      </p>
                      <span className="text-[11px] font-black text-indigo-600 block">
                        {currencySymbol}{item.customPrice ?? item.product.price}
                      </span>
                    </div>

                    <div className="flex flex-col items-end justify-between shrink-0">
                      <button
                        onClick={() => updateCartQty(index, -999)}
                        className="p-1 text-slate-300 hover:text-rose-500 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="flex items-center bg-white rounded-lg px-2 py-0.5 border border-slate-200 font-mono text-[10px] h-6 font-bold">
                        <button
                          onClick={() => updateCartQty(index, -1)}
                          className="text-slate-400 hover:text-slate-700 w-3 h-4 flex items-center justify-center font-black"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-bold text-slate-800">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQty(index, 1)}
                          className="text-slate-400 hover:text-slate-700 w-3 h-4 flex items-center justify-center font-black"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cart.length > 0 && (
              <div className="space-y-1.5 pt-3 border-t border-slate-100 select-none">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{localText('Promo Discount', '礼券打折码')}</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="SALE"
                    className="flex-1 bg-slate-50 border border-slate-150 rounded-xl px-3.5 py-2 text-[10px] font-mono font-extrabold uppercase placeholder-slate-400 text-slate-800 focus:outline-none"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[10px] px-4 py-2 rounded-xl transition cursor-pointer shrink-0"
                  >
                    {localText('Apply', '兑换')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Checkout pricing sum block */}
          {cart.length > 0 && (
            <div className="absolute bottom-4 left-4 right-4 bg-white border border-slate-100 rounded-3xl p-4 shadow-xl z-20 space-y-3.5 select-none text-left">
              <div className="space-y-1.5 text-slate-500 text-[10px] font-bold">
                <div className="flex items-center justify-between">
                  <span>{localText('Price subtotal', '商品金额小计')}</span>
                  <span className="text-slate-800 font-extrabold">{currencySymbol}{cartSubtotal}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-[#10b981] font-black">
                    <span>{localText('Voucher Discnt', '特惠折扣金额')} (-{appliedCampaign?.value}%)</span>
                    <span>-{currencySymbol}{discountAmount}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span>{localText('Estimated Tax', '估算税款')} ({settings.taxRate}%)</span>
                  <span className="text-slate-800">{currencySymbol}{finalTax}</span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-800 font-black">
                  <span>{localText('Order Total', '账单付款总计')}</span>
                  <span className="text-base font-black text-indigo-600">{currencySymbol}{cartTotalTotal}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-2xl transition text-xs shadow-md cursor-pointer flex items-center justify-center gap-1.5 bg-gradient-to-r from-slate-950 to-indigo-950"
              >
                <CheckCircle2 className="w-4 h-4 text-[#10b981] stroke-[2.5]" />
                <span>{localText('Complete Purchase', '立即结账下单')}</span>
              </button>
            </div>
          )}
        </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* 3. MERCHANDISING PORTAL DIALOG PANEL                     */}
      {/* ======================================================== */}
      {allProductsPortalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 text-xs font-semibold text-slate-700 animate-fade-in text-left">
          <div className={`bg-white rounded-3xl w-full border border-slate-200 shadow-2xl relative flex flex-col h-[90vh] max-h-[780px] overflow-hidden transition-all duration-300 ${isProductFormOpen ? 'max-w-5xl' : 'max-w-3xl'}`}>
            
            {/* Header Dialog Area */}
            <div className="bg-slate-50 border-b border-slate-100 p-4 shrink-0 flex items-center justify-between select-none">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">{localText('Commercial Products Hub', '出海商品与定价台账')}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-medium leading-none">Complete merchant control of list pricing, categories, quantities & price lists</p>
                </div>
              </div>
              <button
                onClick={() => setAllProductsPortalOpen(false)}
                className="text-slate-400 hover:text-slate-800 transition font-black text-sm p-1 hover:bg-slate-100 rounded-full cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Menu Tabs Navigation */}
            <div className="bg-slate-50 flex items-center gap-1.5 px-4 py-2 border-b border-slate-150 overflow-x-auto scrollbar-none shrink-0 select-none">
              <button
                onClick={() => { setPortalTab('list'); setIsProductFormOpen(false); }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition shrink-0 cursor-pointer flex items-center gap-1 ${
                  portalTab === 'list' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{localText('Product CRUD', '产品库 / 编辑')}</span>
              </button>

              <button
                onClick={() => { setPortalTab('inventory'); setIsProductFormOpen(false); }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition shrink-0 cursor-pointer flex items-center gap-1 ${
                  portalTab === 'inventory' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-800'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>{localText('Stock Register', '库存台账')}</span>
              </button>

              <button
                onClick={() => { setPortalTab('categories'); setIsProductFormOpen(false); }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition shrink-0 cursor-pointer flex items-center gap-1 ${
                  portalTab === 'categories' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-800'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>{localText('Collections', '系列 / 分类')}</span>
              </button>

              <button
                onClick={() => { setPortalTab('giftcards'); setIsProductFormOpen(false); }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition shrink-0 cursor-pointer flex items-center gap-1 ${
                  portalTab === 'giftcards' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-800'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{localText('Gift Cards', '电子礼品卡')}</span>
              </button>

              <button
                onClick={() => { setPortalTab('prices'); setIsProductFormOpen(false); }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition shrink-0 cursor-pointer flex items-center gap-1 ${
                  portalTab === 'prices' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-800'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{localText('Price Book', '顾客价目定级')}</span>
              </button>
            </div>

            {/* Portal Content Scroll area */}
            <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
              
              {/* ======================================================== */}
              {/* TAB 1: PRODUCT LIST & CREATION FORM (CRUD)               */}
              {/* ======================================================== */}
              {portalTab === 'list' && (
                <div className="space-y-4">
                  {!isProductFormOpen ? (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-800 font-extrabold text-[11px] block">{localText('Total registered products', '货柜中所有在售商品列表')}</span>
                        <button
                          onClick={() => {
                            resetProductForm();
                            setFormMode('add');
                            setIsProductFormOpen(true);
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{localText('Add Product', '发布创意单品')}</span>
                        </button>
                      </div>

                      {products.length === 0 ? (
                        <div className="text-center p-12 bg-white rounded-2xl border border-slate-150 text-slate-400">
                          📦 Empty store ledger
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {products.map((p) => (
                            <div key={p.id} className="bg-white p-3 rounded-2xl border border-slate-200 flex gap-3 shadow-xs hover:shadow-md transition">
                              <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-xl overflow-hidden p-1 shrink-0 flex items-center justify-center">
                                <img src={p.imageUrl} alt="" className="w-full h-full object-contain" />
                              </div>
                              <div className="flex-1 min-w-0 space-y-1">
                                <span className="text-[#a0aec0] text-[8.5px] font-black uppercase inline-block bg-slate-100 px-1.5 py-0.5 rounded leading-none">{p.category}</span>
                                <h4 className="font-extrabold text-slate-800 text-xs truncate select-text">{p.name}</h4>
                                <div className="flex items-baseline gap-1.5 font-mono">
                                  <span className="text-xs font-black text-slate-900">{currencySymbol}{p.price}</span>
                                  {p.originalPrice && <span className="text-[10px] text-slate-400 font-medium line-through">{currencySymbol}{p.originalPrice}</span>}
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-1 shrink-0">
                                <button
                                  onClick={() => {
                                    setSelectedProduct(p);
                                    setAllProductsPortalOpen(false);
                                  }}
                                  className="text-[9.5px] text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-lg font-black shrink-0 transition"
                                >
                                  {localText('Preview', '挑定预览')}
                                </button>
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <button 
                                      onClick={() => {
                                        setFormMode('edit');
                                        setFormId(p.id);
                                        setFormName(p.name);
                                        setFormPrice(p.price);
                                        setFormOriginalPrice(p.originalPrice || 0);
                                        setFormStock(p.stock);
                                        setFormCategory(p.category || 'Consumer Electronics');
                                        setFormDescription(p.description || '');
                                        setFormImageUrl(p.imageUrl || '');
                                        setFormSku(p.sku || '');
                                        setFormBarcode(p.barcode || '');
                                        setFormIsGiftCard(p.isGiftCard || false);
                                        setFormVipPrice(p.vipPrice || 0);
                                        setFormWholesalePrice(p.wholesalePrice || 0);
                                        setIsProductFormOpen(true);
                                      }}
                                      className="text-[10px] text-slate-500 hover:text-slate-800 hover:bg-slate-100 px-1.5 py-0.5 rounded font-black transition cursor-pointer"
                                    >
                                      {localText('Edit', '编辑')}
                                    </button>
                                    <button
                                      onClick={() => handleDeleteProduct(p.id)}
                                      className="text-[10px] text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-1.5 py-0.5 rounded font-black transition cursor-pointer"
                                    >
                                      {localText('Delete', '下架')}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      // PRODUCT CRUD ADD/EDIT FORM
                      <form onSubmit={handleProductFormSubmit} className="space-y-4 text-left max-w-2xl mx-auto w-full bg-[#f8fafc]/50 p-6 rounded-2xl border border-slate-200">
                        <div className="flex items-center justify-between border-b pb-2 select-none">
                          <h4 className="font-extrabold text-slate-900 text-sm">
                            {formMode === 'add' ? localText('Build Brand New Product', '产品发布与实时预览') : localText('Edit Product Metadata', '维护商品结构及参数')}
                          </h4>
                        </div>
                        
                        <div className="space-y-3">
                          {/* Name Field */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('Name', '商品名称')}</label>
                            <input
                              type="text"
                              value={formName}
                              onChange={(e) => setFormName(e.target.value)}
                              placeholder={localText('e.g., SoundWave Pro Wireless Headphones', '如: SoundWave Pro Wireless Headphones')}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                              required
                            />
                          </div>

                          {/* Category Selector */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('Category', '所属系列分类')}</label>
                            <select
                              value={formCategory}
                              onChange={(e) => setFormCategory(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                            >
                              <option value="Consumer Electronics">Consumer Electronics (数码配件)</option>
                              <option value="Fashion Accessories">Fashion Accessories (潮流配饰)</option>
                              <option value="Home & Living">Home & Living (家居手作)</option>
                              <option value="Gift Cards">Gift Cards (礼品卡账眼)</option>
                            </select>
                          </div>

                          {/* Price Grouping row */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1 font-mono">
                              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('Price', '正常零售价')}</label>
                              <input
                                type="number"
                                value={formPrice === 0 ? '' : formPrice}
                                onChange={(e) => setFormPrice(Number(e.target.value))}
                                placeholder="0"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                                required
                                min="0"
                              />
                            </div>

                            <div className="space-y-1 font-mono">
                              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('Original Price', '标价/原价')}</label>
                              <input
                                type="number"
                                value={formOriginalPrice === 0 ? '' : formOriginalPrice}
                                onChange={(e) => setFormOriginalPrice(Number(e.target.value))}
                                placeholder="没有折扣则不设"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                              />
                            </div>
                          </div>

                          {/* Multi price list group row */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1 font-mono">
                              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('VIP Special Price', 'VIP 尊享价格')}</label>
                              <input
                                type="number"
                                value={formVipPrice === 0 ? '' : formVipPrice}
                                onChange={(e) => setFormVipPrice(Number(e.target.value))}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                                placeholder="默认为15% OFF"
                              />
                            </div>

                            <div className="space-y-1 font-mono">
                              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('Wholesale Price', '批发包销价格')}</label>
                              <input
                                type="number"
                                value={formWholesalePrice === 0 ? '' : formWholesalePrice}
                                onChange={(e) => setFormWholesalePrice(Number(e.target.value))}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                                placeholder="默认为30% OFF"
                              />
                            </div>
                          </div>

                          {/* SKU & Stock Row */}
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1 font-mono">
                              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('SKU Code', 'SKU 货号')}</label>
                              <input
                                type="text"
                                value={formSku}
                                onChange={(e) => setFormSku(e.target.value)}
                                placeholder="SND-WAV-PRO"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                              />
                            </div>

                            <div className="space-y-1 font-mono">
                              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('Stock Count', '发布实物库存')}</label>
                              <input
                                type="number"
                                value={formStock}
                                onChange={(e) => setFormStock(Number(e.target.value))}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                                required
                                min="0"
                              />
                            </div>
                          </div>

                          {/* Image Link with dynamic asset generator suggestion */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('Image link URL', '商品高清演示图链接')}</label>
                            <input
                              type="text"
                              value={formImageUrl}
                              onChange={(e) => setFormImageUrl(e.target.value)}
                              placeholder="支持 https 格式 of external images"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                            />
                            {/* Preset beautiful quick images to choose from */}
                            <div className="flex gap-2 mt-1 py-1 overflow-x-auto scrollbar-none">
                              {[
                                { name: localText('Headphone', '耳机'), url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80' },
                                { name: localText('Keyboard', '键盘'), url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80' },
                                { name: localText('Camera', '相机'), url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80' },
                                { name: localText('Candle', '手作香薰'), url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' }
                              ].map((preset) => (
                                <button
                                  type="button"
                                  key={preset.url}
                                  onClick={() => setFormImageUrl(preset.url)}
                                  className="text-[9px] bg-slate-100 hover:bg-slate-200 font-extrabold px-2 py-0.5 rounded text-slate-700 shrink-0 border border-slate-200/50"
                                >
                                  🎨 {preset.name}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Description box */}
                          <div className="space-y-1">
                            <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">{localText('Description details', '概念及亮点描述文案')}</label>
                            <textarea
                              value={formDescription}
                              onChange={(e) => setFormDescription(e.target.value)}
                              rows={2}
                              placeholder="简洁阐述商品的核心卖点..."
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                            />
                          </div>

                          {/* Is Giftcard Switch checkbox */}
                          <div className="flex items-center gap-2 py-1 select-none">
                            <input
                              type="checkbox"
                              id="formIsGiftCard"
                              checked={formIsGiftCard}
                              onChange={(e) => setFormIsGiftCard(e.target.checked)}
                              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            />
                            <label htmlFor="formIsGiftCard" className="text-[11px] font-extrabold text-slate-750 cursor-pointer">
                              {localText('Mark this product as a virtual Gift Card', '将该商品标记为“电子代金礼品卡”')}
                            </label>
                          </div>
                        </div>

                        {/* Button Bar */}
                        <div className="flex justify-end gap-2 pt-3 border-t select-none">
                          <button
                            type="button"
                            onClick={() => {
                              setIsProductFormOpen(false);
                              resetProductForm();
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-[10px] px-4 py-2.5 rounded-xl transition cursor-pointer"
                          >
                            {localText('Cancel', '取消')}
                          </button>
                          <button
                            type="submit"
                            className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[10px] px-6 py-2.5 rounded-xl transition cursor-pointer bg-gradient-to-r from-slate-900 to-indigo-950"
                          >
                            {localText('Publish Product', '提交发布')}
                          </button>
                        </div>
                      </form>
                  )}
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB 2: INVENTORY STOCK TRACKING PANEL                   */}
              {/* ======================================================== */}
              {portalTab === 'inventory' && (
                <div className="space-y-3">
                  <span className="text-slate-800 font-extrabold text-[11px] block">{localText('Real-time stock audit logging', '货位实物库存清单（支持极数增减、快捷订正）')}</span>
                  
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                    <div className="divide-y divide-slate-100">
                      {products.map((item) => {
                        const lowStock = item.stock <= 5;
                        return (
                          <div key={item.id} className="p-3 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition">
                            <div className="flex items-center gap-3 min-w-0">
                              <img src={item.imageUrl} alt="" className="w-10 h-10 object-contain rounded-lg border border-slate-100 shrink-0 bg-slate-50" />
                              <div className="min-w-0">
                                <h5 className="font-extrabold text-slate-800 text-xs truncate select-text">{item.name}</h5>
                                <span className="text-[9px] text-[#a0aec0] font-mono leading-none font-bold">SKU: {item.sku || 'N/A'}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              {/* Warning alarms for low stocks */}
                              {lowStock && (
                                <span className="bg-rose-50 border border-rose-100 text-rose-600 font-bold text-[9px] px-2 py-0.5 rounded-full flex items-center gap-0.5 select-none animate-pulse">
                                  <AlertCircle className="w-2.5 h-2.5" />
                                  <span>{localText('Alert', '极低')}</span>
                                </span>
                              )}

                              <div className="flex items-center bg-slate-100 rounded-lg px-2 py-1 font-mono text-[11px] font-black border border-slate-200">
                                <button
                                  onClick={() => {
                                    const updated = products.map(p => p.id === item.id ? { ...p, stock: Math.max(0, p.stock - 5) } : p);
                                    onUpdateProducts(updated);
                                  }}
                                  className="text-slate-500 hover:text-slate-800 px-1 font-black cursor-pointer"
                                  title="-5"
                                >
                                  -5
                                </button>
                                <span className="text-slate-250 mx-1">|</span>
                                <button
                                  onClick={() => {
                                    const updated = products.map(p => p.id === item.id ? { ...p, stock: Math.max(0, p.stock - 1) } : p);
                                    onUpdateProducts(updated);
                                  }}
                                  className="text-slate-500 hover:text-slate-800 px-1 font-black cursor-pointer"
                                  title="-1"
                                >
                                  -
                                </button>
                                
                                <span className="px-2 w-9 text-center font-black text-slate-900 bg-white border border-slate-150 rounded mx-1.5 select-text">
                                  {item.stock}
                                </span>

                                <button
                                  onClick={() => {
                                    const updated = products.map(p => p.id === item.id ? { ...p, stock: p.stock + 1 } : p);
                                    onUpdateProducts(updated);
                                  }}
                                  className="text-slate-500 hover:text-slate-800 px-1 font-black cursor-pointer"
                                  title="+1"
                                >
                                  +
                                </button>
                                <span className="text-slate-250 mx-1">|</span>
                                <button
                                  onClick={() => {
                                    const updated = products.map(p => p.id === item.id ? { ...p, stock: p.stock + 10 } : p);
                                    onUpdateProducts(updated);
                                  }}
                                  className="text-slate-500 hover:text-slate-800 px-1 font-black cursor-pointer"
                                  title="+10"
                                >
                                  +10
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB 3: CATEGORIES / COLLECTIONS CRUD                     */}
              {/* ======================================================== */}
              {portalTab === 'categories' && (
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                    <span className="text-slate-850 text-xs font-black block">{localText('Introduce New Collection Label', '新增专属系列 / 分类集合')}</span>
                    <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="分类名字, 如: Office Acoustics"
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
                        required
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newCatDesc}
                          onChange={(e) => setNewCatDesc(e.target.value)}
                          placeholder="分类简要描摹 (选填)"
                          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
                        />
                        <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] px-4 rounded-xl transition cursor-pointer shrink-0">
                          {localText('Add', '设立')}
                        </button>
                      </div>
                    </form>
                  </div>

                  <span className="text-[#a0aec0] text-[9px] font-black uppercase tracking-widest block">{localText('Current Active Collections list', '当前活跃的商品所属系列集合')}</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {uniqueCategories.map((cat, ci) => {
                      const count = products.filter(p => p.category === cat).length;
                      return (
                        <div key={ci} className="bg-white p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between font-sans">
                          <div>
                            <h5 className="font-extrabold text-slate-800 text-xs select-text">✨ {cat}</h5>
                            <p className="text-[9.5px] text-slate-400 mt-0.5 leading-none">{count} active products mapping inside</p>
                          </div>
                          <span className="text-[10px] bg-slate-100 font-extrabold font-mono text-slate-700 px-2.5 py-1 rounded-full">{count} Pcs</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB 4: GIFT CARD MANAGEMENT                              */}
              {/* ======================================================== */}
              {portalTab === 'giftcards' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 text-white p-4 rounded-2xl border border-indigo-500/15 relative overflow-hidden flex flex-col justify-between h-32 select-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none"></div>
                    <div className="flex justify-between items-start z-10">
                      <div>
                        <span className="text-emerald-400 text-[8.5px] font-black uppercase tracking-widest py-0.5 bg-emerald-500/10 px-1.5 rounded leading-none inline-block">Enterprise Pack</span>
                        <h4 className="text-sm font-black tracking-tight mt-1">Orion Deluxe e-Gift Voucher System</h4>
                      </div>
                      <Gift className="w-5 h-5 text-indigo-300" />
                    </div>
                    <p className="text-[9px] text-[#cbd5e1] leading-relaxed z-10">
                      Generate digital coupon gift certificates statefully below, storing credentials automatically to support seamless premium checkouts.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-800 font-extrabold text-[11px] block">{localText('Active Gift Card catalog items', '当前可售卖的礼品卡品类')}</span>
                    <button
                      onClick={() => {
                        resetProductForm();
                        setFormName('Orion $200 尊享电子礼品卡');
                        setFormCategory('Gift Cards');
                        setFormPrice(200);
                        setFormOriginalPrice(200);
                        setFormStock(999);
                        setFormIsGiftCard(true);
                        setFormImageUrl('https://images.unsplash.com/photo-1549464220-1a8b9238cd48?auto=format&fit=crop&w=400&q=80');
                        setFormMode('add');
                        setIsProductFormOpen(true);
                        setPortalTab('list');
                      }}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[10px] px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>{localText('Create Gift Card', '印发代金礼卡')}</span>
                    </button>
                  </div>

                  {giftCardProducts.length === 0 ? (
                    <div className="text-center p-12 bg-white rounded-2xl border border-slate-150 text-slate-400 font-bold">
                      🎁 {localText('No gift card products active', '当前仓库内尚无印刷发行的礼品卡')}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {giftCardProducts.map((card) => (
                        <div key={card.id} className="bg-white p-3 rounded-2xl border border-slate-200 flex items-center gap-3">
                          <div className="w-12 h-12 bg-[#6366f1]/10 rounded-xl flex items-center justify-center text-[#6366f1] text-2xl shrink-0">
                            🧧
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="font-extrabold text-slate-800 text-xs truncate select-text">{card.name}</h5>
                            <span className="text-[10px] text-slate-400 font-mono tracking-tight font-bold">SKU: {card.sku || 'N/A'}</span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="block font-black text-rose-600 text-xs">{currencySymbol}{card.price}</span>
                            <span className="text-[9px] font-bold text-[#10b981] leading-none bg-emerald-50 px-1.5 py-0.5 rounded block mt-1">Active</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ======================================================== */}
              {/* TAB 5: PRICE LIST CUSTOMER GROUPS MANAGER               */}
              {/* ======================================================== */}
              {portalTab === 'prices' && (
                <div className="space-y-4">
                  <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-2xl space-y-2">
                    <span className="text-xs font-black text-slate-800 block">🛍️ 价格等级（顾客价目定级说明）</span>
                    <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">
                      Shopify 多渠道价格分级系统。您可以在这里切换当前前台买家在自营货架中正在查阅的价格系列级别，系统将会全自动加算折抵零售单价：
                    </p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-left">
                      <div className={`p-3 rounded-xl border transition ${
                        activePriceList === 'retail' ? 'bg-white border-slate-900 shadow-md' : 'bg-white border-slate-150'
                      }`}>
                        <div className="flex items-center gap-1.5">
                          <div className="w-4 h-4 rounded-full bg-slate-200 shrink-0" />
                          <h6 className="font-extrabold text-slate-800 text-xs">普通零售价格</h6>
                        </div>
                        <p className="text-[9.5px] text-slate-400 mt-1">适用于大众普通顾客，按正常原价在售折减算起。</p>
                      </div>

                      <div className={`p-3 rounded-xl border transition ${
                        activePriceList === 'vip' ? 'bg-indigo-50 border-indigo-600 shadow-md' : 'bg-white border-slate-150'
                      }`}>
                        <div className="flex items-center gap-1.5">
                          <div className="w-4 h-4 rounded-full bg-indigo-600 shrink-0" />
                          <h6 className="font-extrabold text-indigo-700 text-xs">VIP 尊享价位</h6>
                        </div>
                        <p className="text-[9.5px] text-indigo-400 mt-1">适用于资深VIP贵宾等级。前台自查直享 85 折（或专属定制低价）。</p>
                      </div>

                      <div className={`p-3 rounded-xl border transition ${
                        activePriceList === 'wholesale' ? 'bg-emerald-50 border-emerald-600 shadow-md' : 'bg-white border-slate-150'
                      }`}>
                        <div className="flex items-center gap-1.5">
                          <div className="w-4 h-4 rounded-full bg-emerald-600 shrink-0" />
                          <h6 className="font-extrabold text-emerald-700 text-xs">包销批发大客户</h6>
                        </div>
                        <p className="text-[9.5px] text-emerald-400 mt-1">适用于大批采批量拿货伙伴。享受 7 折（或极惠定制底价折算）。</p>
                      </div>
                    </div>
                  </div>

                  {/* Pricing comparator list */}
                  <span className="text-slate-800 font-extrabold text-[11px] block pt-1">{localText('Pricing matrix comparator', '各款商品三档价格分阶明细对照表')}</span>
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                    <table className="w-full text-left font-sans text-[11px] font-bold">
                      <thead className="bg-[#f8fafc] text-slate-400 text-[10px] tracking-wide border-b border-slate-150">
                        <tr>
                          <th className="p-3 pl-4">{localText('Product', '单品名字')}</th>
                          <th className="p-3">Retail (零售)</th>
                          <th className="p-3 text-indigo-600">VIP (85折/定制)</th>
                          <th className="p-3 text-emerald-600 pr-4">Wholesale (7折/定制)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/50 transition">
                            <td className="p-3 pl-4">
                              <span className="font-extrabold truncate max-w-[180px] block select-text">{p.name}</span>
                            </td>
                            <td className="p-3 font-mono">{currencySymbol}{p.price}</td>
                            <td className="p-3 text-indigo-600 font-mono">{currencySymbol}{p.priceList?.vip ?? Math.round(p.price * 0.85)}</td>
                            <td className="p-3 text-emerald-600 pr-4 font-mono">{currencySymbol}{p.priceList?.wholesale ?? Math.round(p.price * 0.7)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Actions Console */}
            <div className="bg-slate-50 border-t border-slate-150 p-4 shrink-0 flex items-center justify-between select-none">
              <span className="text-[10px] font-extrabold text-slate-400">
                Orion Shopify Workspace
              </span>
              <button
                onClick={() => setAllProductsPortalOpen(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl transition cursor-pointer"
              >
                {localText('Close Portal', '关闭视窗')}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. PURCHASE VOUCHER RECEIPT SUCCESS CONFIRMATION MODAL    */}
      {/* ======================================================== */}
      {isCheckoutSuccess && newOrderSlip && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 text-xs font-semibold text-slate-700 select-none antialiased">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 p-6 shadow-2xl relative overflow-hidden space-y-6 text-center">
            
            <div className="absolute -top-16 -left-16 w-32 h-32 rounded-full bg-emerald-500/10 blur-xl pointer-events-none"></div>

            <div className="relative mx-auto w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100">
              <span className="text-3xl text-emerald-500">🎉</span>
              <span className="absolute -top-1 -right-1 w-6 h-6 bg-slate-900 rounded-full flex items-center justify-center text-white text-[11px] font-black">
                OK
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-[#1a202c] text-sm font-black uppercase tracking-wider">{localText('Checkout Successful!', '恭喜！结账付款成功')}</h3>
              <p className="text-slate-400 text-[10px] leading-relaxed font-semibold">
                {localText('Your order log has been logged statefully.', '资金账额全实拨入，流水单已存入系统。')}
              </p>
            </div>

            {/* Receipt details list */}
            <div className="bg-[#f8fafc] border border-slate-100 rounded-2xl p-4 text-left font-mono text-[10px] space-y-2 select-text">
              <div className="flex justify-between font-bold border-b border-dashed border-slate-200 pb-1.5 text-slate-800">
                <span>{localText('Voucher Slip', '出库单号')}</span>
                <span className="text-[#10b981] font-black">{newOrderSlip.id}</span>
              </div>
              <div className="space-y-1.5 text-slate-500 font-semibold font-mono">
                {newOrderSlip.itemsList?.map((it, sIdx) => (
                  <div key={sIdx} className="flex justify-between">
                    <span className="line-clamp-1 flex-1 pr-4 font-mono">{it.name} x{it.qty}</span>
                    <span className="shrink-0 font-mono">{currencySymbol}{it.price}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-black text-slate-800 pt-1.5 border-t border-slate-200 text-xs">
                <span>{localText('Amount Paid', '实付款总额')}</span>
                <span className="font-mono">{currencySymbol}{newOrderSlip.amount}</span>
              </div>
            </div>

            <div className="space-y-2 select-none">
              <button
                onClick={() => {
                  setIsCheckoutSuccess(false);
                  setNewOrderSlip(null);
                }}
                className="w-full py-2.5 bg-slate-900 text-white font-extrabold rounded-xl hover:bg-slate-800 transition text-[11px] cursor-pointer"
              >
                {localText('Continue Shopping', '继续精选购物')}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
