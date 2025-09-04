import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Users, 
  Package, 
  TrendingUp, 
  AlertTriangle, 
  Phone, 
  Mail, 
  MapPin, 
  FileText, 
  Shield, 
  ArrowLeft,
  Calendar,
  DollarSign,
  Target,
  Award,
  Activity,
  BarChart3,
  PieChart,
  Eye,
  Edit,
  Plus,
  Trash2,
  LogOut,
  Clock,
  X,
  Pause,
  HelpCircle
} from 'lucide-react';

const CompanyInfo = ({ supplierId, onBack, onLogout, userRole }) => {
  const [supplier, setSupplier] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE_URL = 'http://localhost:8000/api';

  useEffect(() => {
    fetchCompanyData();
  }, [supplierId]);

  const fetchCompanyData = async () => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/suppliers/${supplierId}/detailed_info/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setSupplier(data);
      } else {
        setError('Firma bilgileri yüklenemedi');
      }
    } catch (error) {
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'onaylandi': return 'bg-green-100 text-green-800 border-green-200';
      case 'beklemede': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'reddedildi': return 'bg-red-100 text-red-800 border-red-200';
      case 'askida': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'onaylandi': return <Award className="h-4 w-4" />;
      case 'beklemede': return <Clock className="h-4 w-4" />;
      case 'reddedildi': return <X className="h-4 w-4" />;
      case 'askida': return <Pause className="h-4 w-4" />;
      default: return <HelpCircle className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-6 text-gray-600 text-lg">Firma bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !supplier) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Hata</h2>
          <p className="text-gray-600 mb-6">{error || 'Firma bulunamadı'}</p>
          <button
            onClick={onBack}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Geri Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={onBack}
                className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <Building className="h-10 w-10 text-blue-600 mr-4" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{supplier.supplier.companyName}</h1>
                <p className="text-gray-600 mt-1">Firma Detayları</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(supplier.supplier.status)}`}>
                {getStatusIcon(supplier.supplier.status)}
                <span className="ml-1 capitalize">{supplier.supplier.status}</span>
              </div>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="text-gray-600 hover:text-gray-900 flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Çıkış
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Genel Bakış', icon: <Activity className="h-4 w-4" /> },
              { id: 'company', label: 'Firma Bilgileri', icon: <Building className="h-4 w-4" /> },
              { id: 'staff', label: 'Personel', icon: <Users className="h-4 w-4" /> },
              { id: 'stock', label: 'Stok', icon: <Package className="h-4 w-4" /> },
              { id: 'analytics', label: 'Analitik', icon: <BarChart3 className="h-4 w-4" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Key Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Toplam Personel</p>
                    <p className="text-2xl font-bold text-gray-900">{supplier.statistics.total_staff}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <Package className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Stok Kalemi</p>
                    <p className="text-2xl font-bold text-gray-900">{supplier.statistics.total_stock_items}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <DollarSign className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Toplam Değer</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(supplier.statistics.total_stock_value)}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center">
                  <div className="p-3 bg-red-100 rounded-lg">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Düşük Stok</p>
                    <p className="text-2xl font-bold text-gray-900">{supplier.statistics.low_stock_count}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Info Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Building className="h-5 w-5 mr-2 text-blue-600" />
                  Firma Özeti
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Vergi Numarası:</span>
                    <span className="font-medium">{supplier.supplier.taxNumber}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Firma Türü:</span>
                    <span className="font-medium capitalize">{supplier.supplier.companyType}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Personel Sayısı:</span>
                    <span className="font-medium">{supplier.supplier.employeeCount} kişi</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Yıllık Kapasite:</span>
                    <span className="font-medium">{formatCurrency(supplier.supplier.annualCapacity)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-green-600" />
                  CEO Bilgileri
                </h3>
                {supplier.supplier.ceo ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Ad Soyad:</span>
                      <span className="font-medium">{supplier.supplier.ceo.first_name} {supplier.supplier.ceo.last_name}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">E-posta:</span>
                      <span className="font-medium">{supplier.supplier.ceo.email}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Kullanıcı Adı:</span>
                      <span className="font-medium">@{supplier.supplier.ceo.username}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <Shield className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">CEO atanmamış</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Company Info Tab */}
        {activeTab === 'company' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Firma Detayları</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Firma Adı</label>
                    <p className="text-lg text-gray-900 mt-1">{supplier.supplier.companyName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Vergi Numarası</label>
                    <p className="text-lg text-gray-900 mt-1">{supplier.supplier.taxNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Firma Türü</label>
                    <p className="text-lg text-gray-900 mt-1 capitalize">{supplier.supplier.companyType}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Durum</label>
                    <div className="mt-1">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(supplier.supplier.status)}`}>
                        {getStatusIcon(supplier.supplier.status)}
                        <span className="ml-1 capitalize">{supplier.supplier.status}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center">
                      <Phone className="h-4 w-4 mr-2" />
                      Telefon
                    </label>
                    <p className="text-lg text-gray-900 mt-1">{supplier.supplier.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center">
                      <Mail className="h-4 w-4 mr-2" />
                      E-posta
                    </label>
                    <p className="text-lg text-gray-900 mt-1">{supplier.supplier.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center">
                      <MapPin className="h-4 w-4 mr-2" />
                      Adres
                    </label>
                    <p className="text-lg text-gray-900 mt-1">{supplier.supplier.address || 'Adres bilgisi yok'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 flex items-center">
                      <Target className="h-4 w-4 mr-2" />
                      Uzmanlık Alanları
                    </label>
                    <p className="text-lg text-gray-900 mt-1">{supplier.supplier.expertiseAreas || 'Uzmanlık alanı belirtilmemiş'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Users className="h-5 w-5 mr-2 text-blue-600" />
                  İnsan Kaynakları
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Personel Sayısı:</span>
                    <span className="font-medium">{supplier.supplier.employeeCount} kişi</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Yıllık Kapasite:</span>
                    <span className="font-medium">{formatCurrency(supplier.supplier.annualCapacity)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-green-600" />
                  Sistem Bilgileri
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Oluşturulma:</span>
                    <span className="font-medium">{new Date(supplier.supplier.createdAt).toLocaleDateString('tr-TR')}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Son Güncelleme:</span>
                    <span className="font-medium">{new Date(supplier.supplier.updatedAt).toLocaleDateString('tr-TR')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Staff Tab */}
        {activeTab === 'staff' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">Personel Listesi</h3>
                <p className="text-gray-600 mt-1">Toplam {supplier.staff.length} personel</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Personel</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Yetkiler</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {supplier.staff.map((staff) => (
                      <tr key={staff.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <span className="text-sm font-medium text-blue-600">
                                  {staff.user.first_name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {staff.user.first_name} {staff.user.last_name}
                              </div>
                              <div className="text-sm text-gray-500">{staff.user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            {staff.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-wrap gap-1">
                            {staff.permissions.slice(0, 3).map((permission, index) => (
                              <span
                                key={index}
                                className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800"
                              >
                                {permission.permission_display}
                              </span>
                            ))}
                            {staff.permissions.length > 3 && (
                              <span className="text-xs text-gray-500">
                                +{staff.permissions.length - 3} daha
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center gap-2">
                            <button className="text-blue-600 hover:text-blue-900 p-1 rounded" title="Görüntüle">
                              <Eye className="h-4 w-4" />
                            </button>
                            {userRole === 'CEO' && (
                              <>
                                <button className="text-green-600 hover:text-green-900 p-1 rounded" title="Düzenle">
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button className="text-red-600 hover:text-red-900 p-1 rounded" title="Sil">
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Stock Tab */}
        {activeTab === 'stock' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg border border-gray-100">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">Stok Listesi</h3>
                    <p className="text-gray-600 mt-1">Toplam {supplier.stock.length} stok kalemi</p>
                  </div>
                  {userRole === 'CEO' && (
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ürün</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kategori</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Miktar</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Birim Fiyat</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Toplam Değer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durum</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {supplier.stock.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{item.name}</div>
                            <div className="text-sm text-gray-500">{item.description}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.category}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{item.quantity} {item.unit}</div>
                          {item.is_low_stock && (
                            <div className="text-xs text-red-600">Düşük stok!</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.unit_price)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.total_value)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            item.is_low_stock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {item.is_low_stock ? 'Düşük' : 'Normal'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center gap-2">
                            <button className="text-blue-600 hover:text-blue-900 p-1 rounded" title="Görüntüle">
                              <Eye className="h-4 w-4" />
                            </button>
                            {userRole === 'CEO' && (
                              <>
                                <button className="text-green-600 hover:text-green-900 p-1 rounded" title="Düzenle">
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button className="text-red-600 hover:text-red-900 p-1 rounded" title="Sil">
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Stok Kategorileri</h3>
                <div className="space-y-3">
                  {Object.entries(
                    supplier.stock.reduce((acc, item) => {
                      acc[item.category] = (acc[item.category] || 0) + 1;
                      return acc;
                    }, {})
                  ).map(([category, count]) => (
                    <div key={category} className="flex justify-between items-center">
                      <span className="text-gray-600 capitalize">{category}</span>
                      <span className="font-medium">{count} ürün</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Personel Rolleri</h3>
                <div className="space-y-3">
                  {Object.entries(
                    supplier.staff.reduce((acc, staff) => {
                      acc[staff.role] = (acc[staff.role] || 0) + 1;
                      return acc;
                    }, {})
                  ).map(([role, count]) => (
                    <div key={role} className="flex justify-between items-center">
                      <span className="text-gray-600">{role}</span>
                      <span className="font-medium">{count} kişi</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Stok Değer Analizi</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">En Yüksek Değerli</p>
                  <p className="text-lg font-bold text-blue-900">
                    {supplier.stock.length > 0 ? 
                      supplier.stock.reduce((max, item) => 
                        item.total_value > max.total_value ? item : max
                      ).name : 'Veri yok'}
                  </p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-600">Ortalama Değer</p>
                  <p className="text-lg font-bold text-green-900">
                    {supplier.stock.length > 0 ? 
                      formatCurrency(supplier.stock.reduce((sum, item) => sum + item.total_value, 0) / supplier.stock.length) : 
                      'Veri yok'}
                  </p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-sm text-red-600">Düşük Stok Oranı</p>
                  <p className="text-lg font-bold text-red-900">
                    {supplier.stock.length > 0 ? 
                      `${Math.round((supplier.statistics.low_stock_count / supplier.stock.length) * 100)}%` : 
                      'Veri yok'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyInfo; 