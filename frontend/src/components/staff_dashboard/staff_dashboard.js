import React, { useState, useEffect } from 'react';
import { Users, Package, LogOut, Building, TrendingUp, AlertTriangle, Shield, Eye, Edit, Plus, Trash2 } from 'lucide-react';

const StaffDashboard = ({ onLogout }) => {
  const [supplier, setSupplier] = useState(null);
  const [stock, setStock] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  const API_BASE_URL = 'http://localhost:8000/api';

  useEffect(() => {
    fetchStaffData();
  }, []);

  const fetchStaffData = async () => {
    try {
      const token = localStorage.getItem('access');
      const decoded = JSON.parse(atob(token.split('.')[1]));
      
      // Fetch supplier info
      const supplierResponse = await fetch(`${API_BASE_URL}/suppliers/${decoded.supplier_id}/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (supplierResponse.ok) {
        const supplierData = await supplierResponse.json();
        setSupplier(supplierData);
      }

      // Fetch staff permissions from backend
      const permissionsResponse = await fetch(`${API_BASE_URL}/staff/my-permissions/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (permissionsResponse.ok) {
        const permissionsData = await permissionsResponse.json();
        // Extract granted permissions
        const grantedPermissions = permissionsData
          .filter(perm => perm.granted)
          .map(perm => perm.permission);
        setPermissions(grantedPermissions);
      } else {
        // Fallback to token permissions if API fails
        setPermissions(decoded.permissions || []);
      }

      // Do NOT fetch stock anymore
      // const currentPermissions = permissions.length > 0 ? permissions : (decoded.permissions || []);
      // if (currentPermissions.includes('view_stock')) {
      //   const stockResponse = await fetch(`${API_BASE_URL}/stock/`, {
      //     headers: {
      //       'Authorization': `Bearer ${token}`,
      //       'Content-Type': 'application/json',
      //     },
      //   });

      //   if (stockResponse.ok) {
      //     const stockData = await stockResponse.json();
      //     setStock(stockData);
      //   }
      // }
    } catch (error) {
      console.error('Error fetching staff data:', error);
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (permission) => {
    return permissions.includes(permission);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'onaylandi': return 'bg-green-100 text-green-800';
      case 'beklemede': return 'bg-yellow-100 text-yellow-800';
      case 'reddedildi': return 'bg-red-100 text-red-800';
      case 'askida': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Staff Dashboard</h1>
                {supplier && (
                  <p className="text-sm text-gray-500">{supplier.companyName}</p>
                )}
              </div>
            </div>
            <button
              onClick={onLogout}
              className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Çıkış
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-1 border-b-2 font-medium text-sm cursor-pointer hover:bg-gray-100 ${
                activeTab === 'dashboard'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              type="button"
            >
              Dashboard
            </button>
            
            {hasPermission('view_supplier_info') && (
              <button
                onClick={() => setActiveTab('company')}
                className={`py-4 px-1 border-b-2 font-medium text-sm cursor-pointer hover:bg-gray-100 ${
                  activeTab === 'company'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                type="button"
              >
                Firma Bilgileri
              </button>
            )}
            
            {hasPermission('view_stock') && (
              <button
                onClick={() => setActiveTab('stock')}
                className={`py-4 px-1 border-b-2 font-medium text-sm cursor-pointer hover:bg-gray-100 ${
                  activeTab === 'stock'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                type="button"
              >
                Stok Yönetimi
              </button>
            )}
            
            <button
              onClick={() => setActiveTab('permissions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'permissions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Yetkilerim
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Welcome Message */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">Hoş Geldiniz!</h2>
              <p className="text-gray-600">
                Bu panel size verilen yetkilere göre firma bilgilerine erişim sağlar.
              </p>
            </div>

            {/* Permissions Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Yetkileriniz</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {permissions.length > 0 ? (
                  permissions.map((permission, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                      <Shield className="h-4 w-4 text-green-500" />
                      {permission.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">Henüz size özel yetki verilmemiş.</p>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            {hasPermission('view_stock') && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center">
                    <Package className="h-8 w-8 text-blue-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Toplam Stok</p>
                      <p className="text-2xl font-bold text-gray-900">0</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center">
                    <AlertTriangle className="h-8 w-8 text-yellow-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Düşük Stok</p>
                      <p className="text-2xl font-bold text-gray-900">0</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-green-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">Toplam Değer</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(0)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Company Info Tab */}
        {activeTab === 'company' && hasPermission('view_supplier_info') && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Firma Bilgileri</h2>
            </div>
            <div className="p-6">
              {supplier ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Firma Adı</h3>
                    <p className="text-lg text-gray-900">{supplier.companyName}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Vergi Numarası</h3>
                    <p className="text-lg text-gray-900">{supplier.taxNumber}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Firma Türü</h3>
                    <p className="text-lg text-gray-900 capitalize">{supplier.companyType}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Durum</h3>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(supplier.status)}`}>
                      {supplier.status.charAt(0).toUpperCase() + supplier.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Telefon</h3>
                    <p className="text-lg text-gray-900">{supplier.phone}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">E-posta</h3>
                    <p className="text-lg text-gray-900">{supplier.email}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Personel Sayısı</h3>
                    <p className="text-lg text-gray-900">{supplier.employeeCount} kişi</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Yıllık Kapasite</h3>
                    <p className="text-lg text-gray-900">{formatCurrency(supplier.annualCapacity)}</p>
                  </div>
                  <div className="md:col-span-2">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Adres</h3>
                    <p className="text-lg text-gray-900">{supplier.address || 'Adres bilgisi yok'}</p>
                  </div>
                  <div className="md:col-span-2">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Uzmanlık Alanları</h3>
                    <p className="text-lg text-gray-900">{supplier.expertiseAreas || 'Uzmanlık alanı belirtilmemiş'}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500">Firma bilgileri yüklenemedi.</p>
              )}
            </div>
          </div>
        )}

        {/* Stock Management Tab */}
        {activeTab === 'stock' && hasPermission('view_stock') && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-medium text-gray-900">Stok Yönetimi</h2>
                {hasPermission('add_stock') && (
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Stok Ekle
                  </button>
                )}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ürün
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Miktar
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Birim Fiyat
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Toplam Değer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    {(hasPermission('edit_stock') || hasPermission('delete_stock')) && (
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500" colSpan="6">
                      Stok verisi yok.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Permissions Tab */}
        {activeTab === 'permissions' && (
          <div className="space-y-6">
            {/* Staff Profile Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Profil Bilgilerim</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Kullanıcı Adı</h3>
                  <p className="text-lg text-gray-900">{JSON.parse(atob(localStorage.getItem('access').split('.')[1])).username}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">E-posta</h3>
                  <p className="text-lg text-gray-900">{JSON.parse(atob(localStorage.getItem('access').split('.')[1])).email}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Ad Soyad</h3>
                  <p className="text-lg text-gray-900">
                    {JSON.parse(atob(localStorage.getItem('access').split('.')[1])).first_name} {JSON.parse(atob(localStorage.getItem('access').split('.')[1])).last_name}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Rol</h3>
                  <p className="text-lg text-gray-900">{JSON.parse(atob(localStorage.getItem('access').split('.')[1])).role || 'Staff'}</p>
                </div>
              </div>
            </div>

            {/* Detailed Permissions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Yetkilerim</h2>
              <div className="space-y-4">
                {permissions.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {permissions.map((permission, index) => {
                      const permissionLabels = {
                        'view_supplier_info': 'Firma Bilgilerini Görüntüle',
                        'edit_supplier_info': 'Firma Bilgilerini Düzenle',
                        'view_stock': 'Stok Görüntüle',
                        'edit_stock': 'Stok Düzenle',
                        'add_stock': 'Stok Ekle',
                        'delete_stock': 'Stok Sil',
                        'view_staff': 'Personel Görüntüle',
                        'manage_staff': 'Personel Yönet',
                        'view_reports': 'Raporları Görüntüle',
                        'export_data': 'Veri Dışa Aktar',
                        'view_orders': 'Siparişleri Görüntüle',
                        'edit_orders': 'Siparişleri Düzenle',
                        'manage_orders': 'Siparişleri Yönet'
                      };
                      
                      return (
                        <div key={index} className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <Shield className="h-5 w-5 text-green-600" />
                          <div>
                            <p className="font-medium text-green-900">
                              {permissionLabels[permission] || permission.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </p>
                            <p className="text-sm text-green-700">
                              Bu yetki size verilmiştir
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz yetki verilmemiş</h3>
                    <p className="text-gray-500">
                      CEO tarafından size yetki verildiğinde burada görünecektir.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Permission Summary */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Yetki Özeti</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-1">{permissions.length}</div>
                  <div className="text-sm text-blue-700">Toplam Yetki</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {permissions.filter(p => p.includes('view')).length}
                  </div>
                  <div className="text-sm text-green-700">Görüntüleme Yetkisi</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {permissions.filter(p => p.includes('edit') || p.includes('add') || p.includes('manage')).length}
                  </div>
                  <div className="text-sm text-purple-700">Düzenleme Yetkisi</div>
                </div>
              </div>
            </div>


          </div>
        )}
      </div>
    </div>
  );
};

export default StaffDashboard; 