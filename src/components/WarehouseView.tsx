import React, { useState } from 'react';
import { 
  Warehouse, 
  Search, 
  Filter, 
  DollarSign, 
  Tag, 
  Package, 
  PackagePlus,
  Edit3, 
  Check, 
  X, 
  ArrowUpDown, 
  LayoutGrid, 
  List, 
  QrCode, 
  MapPin, 
  TrendingUp, 
  ShieldAlert, 
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { MaterialItem, UserRole } from '../types';
import { formatVND, updateMaterial } from '../utils/storage';

interface WarehouseViewProps {
  materials: MaterialItem[];
  userRole: UserRole;
  onRefresh: () => void;
  onSelectItem: (item: MaterialItem) => void;
  onOpenOutbound: (item: MaterialItem) => void;
  onOpenPrintQR: (item: MaterialItem) => void;
  onOpenInbound?: () => void;
}

export const WarehouseView: React.FC<WarehouseViewProps> = ({
  materials,
  userRole,
  onRefresh,
  onSelectItem,
  onOpenOutbound,
  onOpenPrintQR,
  onOpenInbound
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState<'price-desc' | 'price-asc' | 'name-asc' | 'val-desc'>('val-desc');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Modal State for "Nút Đơn Giá" (Bulk Price Update)
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [priceMap, setPriceMap] = useState<Record<string, number>>({});

  // Inline / Modal Editing State for Category and Price
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editCategory, setEditCategory] = useState<string>('');
  const [isCustomCat, setIsCustomCat] = useState<boolean>(false);
  const [editCustomCatValue, setEditCustomCatValue] = useState<string>('');
  const [editPriceValue, setEditPriceValue] = useState<number>(0);

  // Quick stats
  const availableItems = materials.filter(m => m.status === 'available');
  const totalCount = availableItems.reduce((acc, m) => acc + m.quantity, 0);
  const totalAreaM2 = availableItems.reduce((acc, m) => acc + (m.areaM2 * m.quantity), 0);
  
  // Calculate inventory total monetary value
  const totalValuationVND = availableItems.reduce((acc, m) => {
    return acc + (m.unitPriceEstimate * m.areaM2 * m.quantity);
  }, 0);

  const avgPricePerM2 = totalAreaM2 > 0 ? Math.round(totalValuationVND / totalAreaM2) : 0;

  // Filter Categories & Locations
  const categories = Array.from(new Set(materials.map(m => m.category)));
  const locations = Array.from(new Set(materials.map(m => m.location)));

  // Filter materials
  const filtered = materials.filter(item => {
    // Search
    const q = search.toLowerCase().trim();
    const matchesSearch = !q || 
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.color.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      (item.supplier && item.supplier.toLowerCase().includes(q));

    // Category
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;

    // Location
    const matchesLoc = selectedLocation === 'all' || item.location === selectedLocation;

    // Price range
    let matchesPrice = true;
    const price = item.unitPriceEstimate;
    if (priceRange === 'under100') matchesPrice = price < 100000;
    else if (priceRange === '100-300') matchesPrice = price >= 100000 && price <= 300000;
    else if (priceRange === '300-500') matchesPrice = price > 300000 && price <= 500000;
    else if (priceRange === 'above500') matchesPrice = price > 500000;

    return matchesSearch && matchesCat && matchesLoc && matchesPrice;
  });

  // Sort materials
  const sorted = [...filtered].sort((a, b) => {
    const valA = a.unitPriceEstimate * a.areaM2 * a.quantity;
    const valB = b.unitPriceEstimate * b.areaM2 * b.quantity;

    if (sortBy === 'price-desc') return b.unitPriceEstimate - a.unitPriceEstimate;
    if (sortBy === 'price-asc') return a.unitPriceEstimate - b.unitPriceEstimate;
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'vi');
    if (sortBy === 'val-desc') return valB - valA;
    return 0;
  });

  const handleStartEdit = (item: MaterialItem) => {
    setEditingItemId(item.id);
    setEditCategory(item.category);
    setIsCustomCat(!categories.includes(item.category));
    setEditCustomCatValue(item.category);
    setEditPriceValue(item.unitPriceEstimate);
  };

  const handleSaveEdit = (id: string) => {
    const finalCategory = isCustomCat ? editCustomCatValue.trim() : editCategory.trim();
    if (!finalCategory) {
      alert('Vui lòng nhập chủng loại vật tư!');
      return;
    }
    if (editPriceValue < 0) {
      alert('Đơn giá không hợp lệ!');
      return;
    }

    updateMaterial(id, { 
      category: finalCategory, 
      unitPriceEstimate: editPriceValue 
    });

    setEditingItemId(null);
    onRefresh();
  };

  const handleOpenPriceModal = () => {
    const initialMap: Record<string, number> = {};
    materials.forEach(m => {
      initialMap[m.id] = m.unitPriceEstimate;
    });
    setPriceMap(initialMap);
    setShowPriceModal(true);
  };

  const handleSaveAllPrices = () => {
    Object.entries(priceMap).forEach(([id, rawPrice]) => {
      const price = Number(rawPrice);
      const orig = materials.find(m => m.id === id);
      if (orig && orig.unitPriceEstimate !== price && price >= 0) {
        updateMaterial(id, { unitPriceEstimate: price });
      }
    });
    setShowPriceModal(false);
    onRefresh();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Title Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-6 -translate-y-6">
          <Warehouse className="w-64 h-64" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 text-xs font-bold bg-amber-400 text-slate-900 rounded-full flex items-center gap-1.5 shadow-sm">
                <Tag className="w-3.5 h-3.5" /> Quản Lý Kho & Đơn Giá
              </span>
              <span className="text-xs text-blue-200">Cập nhật realtime</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Kho Vật Tư Dư & Bảng Giá Tồn</h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              Danh mục trực quan thống kê chi tiết <strong className="text-white">Tên Vật Tư</strong>, quy cách lỡ, <strong className="text-amber-300">Đơn Giá Dự Ước</strong> và tổng giá trị quy đổi còn tồn lại trong xưởng.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Nút Nhập Vật Tư */}
            <button
              onClick={() => onOpenInbound ? onOpenInbound() : null}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center gap-2 border border-emerald-400/30"
            >
              <PackagePlus className="w-4 h-4" />
              <span>Nhập Vật Tư</span>
            </button>

            {/* Nút Đơn Giá */}
            <button
              onClick={handleOpenPriceModal}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 active:scale-95 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center gap-2 border border-amber-300/40"
            >
              <DollarSign className="w-4 h-4 text-slate-900" />
              <span>Đơn Giá Vật Tư</span>
            </button>

            {userRole !== 'staff' && (
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 text-right hidden lg:block">
                <p className="text-[11px] text-slate-300">Giá trị tổng kho dự tính</p>
                <p className="text-lg font-black text-emerald-400">{formatVND(totalValuationVND)}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Tổng Vật Tư Trong Kho</p>
            <p className="text-xl font-bold text-slate-900">{totalCount} <span className="text-xs font-normal text-slate-500">tấm/cuộn</span></p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Tổng Diện Tích Khả Dụng</p>
            <p className="text-xl font-bold text-slate-900">{totalAreaM2.toFixed(2)} <span className="text-xs font-normal text-slate-500">m²</span></p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Tổng Giá Trị Tồn Kho</p>
            <p className="text-xl font-bold text-emerald-600">{formatVND(totalValuationVND)}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Giá Trung Bình / m²</p>
            <p className="text-xl font-bold text-amber-600">{formatVND(avgPricePerM2)}</p>
          </div>
        </div>
      </div>

      {/* Filter & Control Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên vật tư, mã VT, kệ kho, màu sắc hoặc nhà cung cấp..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
            {search && (
              <button 
                onClick={() => setSearch('')} 
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Controls: View Switcher & Sort */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            
            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-slate-500 hidden sm:inline">Sắp xếp:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-medium text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="val-desc">Giá trị tồn giảm dần</option>
                <option value="price-desc">Đơn giá cao → thấp</option>
                <option value="price-asc">Đơn giá thấp → cao</option>
                <option value="name-asc">Tên Vật tư (A - Z)</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                  viewMode === 'table' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Xem dạng bảng chi tiết"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                  viewMode === 'grid' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Xem dạng thẻ (Grid)"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

        {/* Filter Dropdowns Row */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 font-semibold shrink-0">
            <Filter className="w-3.5 h-3.5" />
            <span>Bộ lọc:</span>
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="all">Tất cả loại vật tư ({materials.length})</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Location Filter */}
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="all">Tất cả kệ kho ({locations.length})</option>
            {locations.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          {/* Price Range Filter */}
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="all">Tất cả mức giá</option>
            <option value="under100">Dưới 100.000đ / m²</option>
            <option value="100-300">100.000đ - 300.000đ / m²</option>
            <option value="300-500">300.000đ - 500.000đ / m²</option>
            <option value="above500">Trên 500.000đ / m²</option>
          </select>

          {/* Reset Filters */}
          {(selectedCategory !== 'all' || selectedLocation !== 'all' || priceRange !== 'all' || search !== '') && (
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedLocation('all');
                setPriceRange('all');
                setSearch('');
              }}
              className="px-2 py-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg font-medium transition-colors"
            >
              Xóa bộ lọc
            </button>
          )}

          <div className="ml-auto text-slate-400 font-medium">
            Hiển thị <strong className="text-slate-700">{sorted.length}</strong> / {materials.length} vật tư
          </div>
        </div>
      </div>

      {/* Main Material List / Table View */}
      {sorted.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <Warehouse className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">Không tìm thấy vật tư phù hợp</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Thử thay đổi từ khóa tìm kiếm hoặc bỏ chọn các điều kiện lọc giá, kệ kho.
          </p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Mã / Tên Vật Tư</th>
                  <th className="py-3.5 px-4">Chủng Loại Vật Tư</th>
                  <th className="py-3.5 px-4">Đơn Giá Dự Ước (/m²)</th>
                  <th className="py-3.5 px-4 text-center">Số Lượng</th>
                  <th className="py-3.5 px-4">Quy Cách & Diện Tích</th>
                  <th className="py-3.5 px-4">Thành Tiền Tồn Kho</th>
                  <th className="py-3.5 px-4">Vị Trí Kho</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((item) => {
                  const isEditing = editingItemId === item.id;
                  const totalItemVal = item.unitPriceEstimate * item.areaM2 * item.quantity;

                  return (
                    <tr key={item.id} className={`transition-colors ${isEditing ? 'bg-amber-50/60' : 'hover:bg-slate-50/80'}`}>
                      
                      {/* Name & Code */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={item.imageUrl || 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=100&q=80'} 
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded text-[11px]">
                                {item.code}
                              </span>
                              <span className="font-semibold text-slate-900 text-sm">{item.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-500 mt-0.5 text-[11px]">
                              <span>Màu: <strong>{item.color}</strong></span>
                              <span>•</span>
                              <span>Dày: {item.thickness}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category Field */}
                      <td className="py-3 px-4">
                        {isEditing ? (
                          <div className="space-y-1 max-w-[180px]">
                            <select
                              value={isCustomCat ? 'CUSTOM' : editCategory}
                              onChange={(e) => {
                                if (e.target.value === 'CUSTOM') {
                                  setIsCustomCat(true);
                                } else {
                                  setIsCustomCat(false);
                                  setEditCategory(e.target.value);
                                }
                              }}
                              className="w-full px-2 py-1 bg-white border border-amber-300 rounded text-xs font-semibold text-slate-800 focus:outline-none"
                            >
                              {categories.map(c => (
                                <option key={c} value={c}>{c}</option>
                              ))}
                              <option value="CUSTOM">+ Nhập chủng loại mới...</option>
                            </select>

                            {isCustomCat && (
                              <input
                                type="text"
                                value={editCustomCatValue}
                                onChange={(e) => setEditCustomCatValue(e.target.value)}
                                placeholder="Tên chủng loại mới"
                                className="w-full px-2 py-1 bg-white border border-amber-400 rounded text-xs font-bold text-blue-900 focus:outline-none"
                              />
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {item.category}
                          </span>
                        )}
                      </td>

                      {/* Unit Price Field */}
                      <td className="py-3 px-4 font-medium">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={editPriceValue}
                              onChange={(e) => setEditPriceValue(Number(e.target.value))}
                              className="w-28 px-2 py-1 bg-white border border-amber-300 rounded text-xs font-bold text-amber-900 focus:outline-none"
                              step={10000}
                              placeholder="Đơn giá"
                            />
                            <span className="text-xs text-slate-500 font-bold">đ</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 group">
                            <span className="font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200/60">
                              {formatVND(item.unitPriceEstimate)} / m²
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Quantity */}
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-1 font-bold rounded-full bg-slate-100 text-slate-800">
                          {item.quantity} {item.unit}
                        </span>
                      </td>

                      {/* Specs */}
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-800">{item.lengthMm} x {item.widthMm} mm</p>
                        <p className="text-slate-500 text-[11px]">{item.areaM2} m² / tấm</p>
                      </td>

                      {/* Total Value */}
                      <td className="py-3 px-4">
                        <div className="font-extrabold text-emerald-700 text-sm">
                          {formatVND(totalItemVal)}
                        </div>
                        <p className="text-[10px] text-slate-400">({item.quantity} tấm x {item.areaM2}m²)</p>
                      </td>

                      {/* Location */}
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                          <MapPin className="w-3 h-3 text-indigo-500" />
                          {item.location}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleSaveEdit(item.id)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-xs flex items-center gap-1 shadow-xs transition-colors"
                              title="Lưu thay đổi"
                            >
                              <Check className="w-3.5 h-3.5" /> Lưu
                            </button>
                            <button
                              onClick={() => setEditingItemId(null)}
                              className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded text-xs flex items-center gap-1 transition-colors"
                              title="Hủy"
                            >
                              <X className="w-3.5 h-3.5" /> Hủy
                            </button>
                          </div>
                        ) : (
                          <>
                            {userRole !== 'staff' && (
                              <button
                                onClick={() => handleStartEdit(item)}
                                className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold rounded text-xs inline-flex items-center gap-1 transition-colors"
                                title="Nhập / Sửa chủng loại và đơn giá"
                              >
                                <Edit3 className="w-3 h-3 text-amber-600" />
                                <span>Sửa Giá & Loaị</span>
                              </button>
                            )}

                            <button
                              onClick={() => onSelectItem(item)}
                              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded transition-colors text-xs"
                              title="Xem chi tiết"
                            >
                              Chi tiết
                            </button>
                            
                            {userRole !== 'staff' && (
                              <button
                                onClick={() => onOpenOutbound(item)}
                                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded shadow-xs transition-colors text-xs"
                                title="Xuất kho sử dụng"
                              >
                                Xuất kho
                              </button>
                            )}

                            <button
                              onClick={() => onOpenPrintQR(item)}
                              className="p-1 text-slate-500 hover:text-indigo-600 inline-block align-middle"
                              title="In tem QR"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Mode */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sorted.map((item) => {
            const totalItemVal = item.unitPriceEstimate * item.areaM2 * item.quantity;
            return (
              <div 
                key={item.id} 
                className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between group"
              >
                <div>
                  {/* Thumbnail & Badges */}
                  <div className="relative h-40 bg-slate-100 overflow-hidden">
                    <img 
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80'} 
                      alt={item.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 flex gap-1">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-900/80 backdrop-blur-md text-white rounded">
                        {item.code}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-600 text-white rounded">
                        {item.category}
                      </span>
                    </div>

                    <div className="absolute top-2 right-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-400 text-slate-900 rounded-full shadow-xs">
                        {item.location}
                      </span>
                    </div>

                    <div className="absolute bottom-2 right-2 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm text-right">
                      <p className="text-[10px] text-slate-500 font-medium">Giá trị tồn</p>
                      <p className="text-xs font-black text-emerald-700">{formatVND(totalItemVal)}</p>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{item.name}</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs py-1">
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <p className="text-[10px] text-slate-400">Đơn Giá / m²</p>
                        <p className="font-bold text-amber-700">{formatVND(item.unitPriceEstimate)}</p>
                      </div>

                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <p className="text-[10px] text-slate-400">Quy Cách Còn</p>
                        <p className="font-bold text-slate-800">{item.lengthMm}x{item.widthMm}mm</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                      <span>Màu: <strong className="text-slate-800">{item.color}</strong></span>
                      <span>Số lượng: <strong className="text-blue-700">{item.quantity} {item.unit}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSelectItem(item)}
                    className="flex-1 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors text-center"
                  >
                    Chi Tiết
                  </button>

                  {userRole !== 'staff' && (
                    <button
                      onClick={() => handleStartEdit(item)}
                      className="px-2.5 py-1.5 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors text-center flex items-center gap-1"
                      title="Sửa chủng loại & đơn giá"
                    >
                      <Edit3 className="w-3 h-3 text-amber-700" />
                      <span>Sửa Giá & Loaị</span>
                    </button>
                  )}

                  {userRole !== 'staff' && (
                    <button
                      onClick={() => onOpenOutbound(item)}
                      className="flex-1 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors text-center"
                    >
                      Xuất Kho
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Quick Edit Category & Price Modal for Grid View */}
      {editingItemId && viewMode === 'grid' && (() => {
        const itemToEdit = materials.find(m => m.id === editingItemId);
        if (!itemToEdit) return null;

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
              <div className="p-4 bg-gradient-to-r from-amber-600 to-amber-700 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-5 h-5 text-amber-200" />
                  <h3 className="font-bold text-base">Cập Nhật Chủng Loại & Đơn Giá</h3>
                </div>
                <button 
                  onClick={() => setEditingItemId(null)}
                  className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <p className="text-xs text-slate-500 font-medium">Vật tư đang chọn:</p>
                  <p className="font-bold text-slate-900 text-sm">{itemToEdit.name} <span className="text-blue-700 font-mono text-xs">({itemToEdit.code})</span></p>
                  <p className="text-xs text-slate-500 mt-0.5">Màu: {itemToEdit.color} • Dày: {itemToEdit.thickness}</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Chủng Loại Vật Tư
                  </label>
                  <select
                    value={isCustomCat ? 'CUSTOM' : editCategory}
                    onChange={(e) => {
                      if (e.target.value === 'CUSTOM') {
                        setIsCustomCat(true);
                      } else {
                        setIsCustomCat(false);
                        setEditCategory(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="CUSTOM">+ Nhập chủng loại mới...</option>
                  </select>

                  {isCustomCat && (
                    <input
                      type="text"
                      value={editCustomCatValue}
                      onChange={(e) => setEditCustomCatValue(e.target.value)}
                      placeholder="Nhập tên chủng loại mới..."
                      className="w-full mt-2 px-3 py-2 bg-amber-50 border border-amber-300 rounded-lg text-sm font-bold text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Đơn Giá Dự Ước Dự Tính (/m²)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={editPriceValue}
                      onChange={(e) => setEditPriceValue(Number(e.target.value))}
                      step={10000}
                      className="w-full pl-3 pr-12 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      VNĐ / m²
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Ví dụ: 180,000đ/m² dùng để tính toán tổng giá trị tồn kho quy đổi.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setEditingItemId(null)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Hủy Bỏ
                  </button>

                  <button
                    onClick={() => handleSaveEdit(itemToEdit.id)}
                    className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Lưu Cập Nhật</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Bulk Unit Price Management Modal (Nút Đơn Giá) */}
      {showPriceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-amber-900 to-amber-950 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500 text-slate-950 rounded-xl font-bold">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg">Bảng Quản Lý & Cập Nhật Đơn Giá Dự Ước</h3>
                  <p className="text-xs text-amber-200">
                    Cập nhật nhanh đơn giá định mức (/m²) cho từng vật tư trong kho để tính toán tổng tài sản tồn kho
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowPriceModal(false)}
                className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Table */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              <div className="flex items-center justify-between gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                <p className="text-slate-600">
                  Nhập đơn giá dự ước (đ/m²) cho các vật tư. Nhấn <strong className="text-emerald-700">"Lưu Tất Cả"</strong> để hoàn tất.
                </p>
                <span className="font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-md">
                  {materials.length} Vật tư
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 uppercase text-[11px]">
                    <tr>
                      <th className="py-3 px-4">Mã & Tên Vật Tư</th>
                      <th className="py-3 px-4">Chủng Loại</th>
                      <th className="py-3 px-4">Quy Cách</th>
                      <th className="py-3 px-4">Đơn Giá Cũ</th>
                      <th className="py-3 px-4">Đơn Giá Mới (/m²)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {materials.map((m) => {
                      const currentVal = priceMap[m.id] !== undefined ? priceMap[m.id] : m.unitPriceEstimate;
                      const isChanged = currentVal !== m.unitPriceEstimate;

                      return (
                        <tr key={m.id} className={`hover:bg-slate-50 transition-colors ${isChanged ? 'bg-amber-50/70' : ''}`}>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            <span className="font-mono text-blue-700 font-bold mr-2 bg-blue-50 px-1.5 py-0.5 rounded">
                              {m.code}
                            </span>
                            {m.name}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-50 text-indigo-700">
                              {m.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {m.lengthMm}x{m.widthMm}mm ({m.areaM2}m²)
                          </td>
                          <td className="py-3 px-4 text-slate-500 font-medium line-through">
                            {formatVND(m.unitPriceEstimate)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={currentVal}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setPriceMap(prev => ({ ...prev, [m.id]: val }));
                                }}
                                step={10000}
                                className={`w-32 px-3 py-1.5 border rounded-lg text-xs font-bold focus:outline-none ${
                                  isChanged 
                                    ? 'bg-amber-100 border-amber-400 text-amber-900' 
                                    : 'bg-white border-slate-300 text-slate-800'
                                }`}
                              />
                              <span className="text-[11px] font-bold text-slate-500">đ/m²</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-500">
                Lưu ý: Thay đổi đơn giá sẽ tự động tính lại tổng giá trị kho.
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowPriceModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveAllPrices}
                  className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-xl shadow-md transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Lưu Tất Cả Đơn Giá</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
