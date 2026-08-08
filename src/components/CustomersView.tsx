import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  Building2, 
  FolderKanban, 
  Package, 
  TrendingUp, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Check, 
  Sparkles, 
  ExternalLink,
  ChevronRight,
  Receipt
} from 'lucide-react';
import { CustomerInfo, MaterialItem, ProjectInfo, UserRole } from '../types';
import { formatVND, addCustomer, updateCustomer, deleteCustomer } from '../utils/storage';

interface CustomersViewProps {
  customers: CustomerInfo[];
  materials: MaterialItem[];
  projects: ProjectInfo[];
  userRole: UserRole;
  onRefresh: () => void;
  onNavigateToProjects: (clientName?: string) => void;
  onNavigateToMaterials: (clientName?: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  materials,
  projects,
  userRole,
  onRefresh,
  onNavigateToProjects,
  onNavigateToMaterials
}) => {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerInfo | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  });

  // Calculate Metrics
  const totalCustomers = customers.length;
  const totalProjects = projects.length;
  const totalSavedValue = customers.reduce((acc, c) => acc + (c.totalSavedVND || 0), 0);
  const totalSurplusCount = materials.length;

  // Filter customers by search query
  const filteredCustomers = customers.filter(c => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.company && c.company.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.address && c.address.toLowerCase().includes(q))
    );
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      company: '',
      phone: '',
      email: '',
      address: '',
      notes: ''
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (customer: CustomerInfo) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      company: customer.company || '',
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || '',
      notes: customer.notes || ''
    });
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      alert('Vui lòng điền Họ tên và Số điện thoại khách hàng!');
      return;
    }

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, {
        name: formData.name.trim(),
        company: formData.company.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        notes: formData.notes.trim()
      });
      setEditingCustomer(null);
    } else {
      const newCust: CustomerInfo = {
        id: 'cust-' + Date.now(),
        name: formData.name.trim(),
        company: formData.company.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        notes: formData.notes.trim(),
        totalProjects: 0,
        surplusMaterialsCount: 0,
        totalSavedVND: 0,
        createdDate: new Date().toISOString().substring(0, 10)
      };
      addCustomer(newCust);
      setShowAddModal(false);
    }

    onRefresh();
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Bạn có chắc chắn muốn xóa thông tin khách hàng "${name}"?`)) {
      deleteCustomer(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-6 -translate-y-6">
          <Users className="w-64 h-64" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 text-xs font-bold bg-blue-500 text-white rounded-full flex items-center gap-1.5 shadow-sm">
                <Building2 className="w-3.5 h-3.5" /> Quản Lý Đối Tác & Khách Hàng
              </span>
              <span className="text-xs text-blue-200">AdSurplus v2.4</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Danh Mục Khách Hàng & Công Trình</h1>
            <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-2xl">
              Lưu trữ danh sách chủ đầu tư, theo dõi các công trình thi công, số lượng vật tư lỡ phát sinh và tổng số tiền tiết kiệm nhờ tái sử dụng vật tư dư.
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-lg transition-all shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Thêm Khách Hàng Mới</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Tổng Khách Hàng</p>
            <p className="text-xl font-bold text-slate-900">{totalCustomers} <span className="text-xs font-normal text-slate-500">đối tác</span></p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Tổng Số Công Trình</p>
            <p className="text-xl font-bold text-indigo-600">{totalProjects} <span className="text-xs font-normal text-slate-500">dự án</span></p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Đã Tiết Kiệm Cho KH</p>
            <p className="text-xl font-bold text-emerald-600">{formatVND(totalSavedValue)}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Vật Tư Dư Lưu Kho</p>
            <p className="text-xl font-bold text-amber-600">{totalSurplusCount} <span className="text-xs font-normal text-slate-500">tấm</span></p>
          </div>
        </div>
      </div>

      {/* Control Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên khách hàng, công ty, SĐT, địa chỉ..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Hiển thị <strong className="text-slate-900">{filteredCustomers.length}</strong> khách hàng
        </div>
      </div>

      {/* Customers Cards Grid */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <Users className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">Chưa có khách hàng nào</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Thử thay đổi từ khóa tìm kiếm hoặc nhấn nút "Thêm Khách Hàng Mới" để bắt đầu quản lý.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCustomers.map((cust) => {
            // Find projects for this customer
            const clientProjects = projects.filter(p => 
              p.client.toLowerCase().includes(cust.name.toLowerCase()) || 
              (cust.company && p.client.toLowerCase().includes(cust.company.toLowerCase()))
            );

            // Find surplus materials for this customer
            const clientMaterials = materials.filter(m => 
              m.clientName && (
                m.clientName.toLowerCase().includes(cust.name.toLowerCase()) ||
                (cust.company && m.clientName.toLowerCase().includes(cust.company.toLowerCase()))
              )
            );

            // Calculate total saved amount for this customer
            const customerSaved = clientProjects.reduce((acc, p) => acc + (p.totalSavedAmount || 0), 0) || cust.totalSavedVND;

            return (
              <div 
                key={cust.id}
                className="bg-white border border-slate-200 rounded-xl shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  {/* Card Header */}
                  <div className="p-4 bg-slate-50/70 border-b border-slate-100 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold flex items-center justify-center text-base shadow-sm shrink-0">
                        {cust.name.substring(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                          {cust.name}
                        </h3>
                        {cust.company && (
                          <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                            <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                            {cust.company}
                          </p>
                        )}
                      </div>
                    </div>

                    {userRole === 'admin' && (
                      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenEdit(cust)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Sửa thông tin"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cust.id, cust.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Xóa khách hàng"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card Contact Info */}
                  <div className="p-4 space-y-2.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="font-medium text-slate-800">{cust.phone}</span>
                    </div>

                    {cust.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="text-slate-600 truncate">{cust.email}</span>
                      </div>
                    )}

                    {cust.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span className="text-slate-600 line-clamp-1">{cust.address}</span>
                      </div>
                    )}

                    {/* Stats Pill Row */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <p className="text-[10px] text-slate-400 font-medium">Số Công Trình</p>
                        <p className="font-bold text-slate-800">{clientProjects.length > 0 ? clientProjects.length : cust.totalProjects} dự án</p>
                      </div>
                      <div className="bg-emerald-50/70 p-2 rounded-lg border border-emerald-100">
                        <p className="text-[10px] text-emerald-600 font-medium">Tiết Kiệm Được</p>
                        <p className="font-bold text-emerald-700">{formatVND(customerSaved)}</p>
                      </div>
                    </div>

                    {/* Associated Projects Tags */}
                    {clientProjects.length > 0 && (
                      <div className="pt-2">
                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Công trình gần nhất:</p>
                        <div className="flex flex-wrap gap-1">
                          {clientProjects.map(p => (
                            <span 
                              key={p.id}
                              onClick={() => onNavigateToProjects(cust.name)}
                              className="px-2 py-0.5 text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-md cursor-pointer hover:bg-indigo-100 transition-colors"
                            >
                              {p.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Associated Materials Count */}
                    {clientMaterials.length > 0 && (
                      <div className="bg-amber-50 p-2 rounded-lg border border-amber-200/60 flex items-center justify-between">
                        <span className="text-[11px] text-amber-900 font-medium flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-amber-600" />
                          Vật tư dư nguồn gốc KH này:
                        </span>
                        <span className="font-bold text-xs text-amber-800">{clientMaterials.length} tấm</span>
                      </div>
                    )}

                    {cust.notes && (
                      <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                        "{cust.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer Link Buttons */}
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onNavigateToProjects(cust.name)}
                    className="flex-1 py-1.5 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Xem Công Trình</span>
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                  </button>

                  <button
                    onClick={() => onNavigateToMaterials(cust.name)}
                    className="flex-1 py-1.5 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Xem Vật Tư Dư</span>
                    <ChevronRight className="w-3 h-3 text-blue-500" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Customer Modal */}
      {(showAddModal || editingCustomer) && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-700 to-indigo-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-200" />
                <h3 className="font-bold text-base sm:text-lg">
                  {editingCustomer ? 'Chỉnh Sửa Thông Tin Khách Hàng' : 'Thêm Khách Hàng / Đối Tác Mới'}
                </h3>
              </div>
              <button 
                onClick={() => { setShowAddModal(false); setEditingCustomer(null); }}
                className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveCustomer} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên Khách Hàng / Đại Diện <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ví dụ: Nguyễn Văn Hùng, Anh Nam..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên Công Ty / Chuỗi Thương Hiệu
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="Ví dụ: Chuỗi Trà Sữa ABC, Ngân hàng VCB..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Số Điện Thoại <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0903 123 456"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Liên Hệ
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="khachhang@gmail.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Địa Chỉ / Trụ Sở
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Ví dụ: 124 Nguyễn Trãi, Quận 1, TP.HCM"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ghi Chú
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Ghi chú về thói quen đặt hàng, yêu cầu vật tư..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              {/* Form Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingCustomer(null); }}
                  className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Hủy Bỏ
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingCustomer ? 'Cập Nhật' : 'Lưu Khách Hàng'}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
