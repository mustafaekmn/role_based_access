import React, { useState, useEffect } from 'react';
import { Users, Package, LogOut, Building, TrendingUp, AlertTriangle, UserPlus, Plus, Calendar, ClipboardList } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CeoDashboard = ({ onLogout }) => {
  const navigate = useNavigate();
  const [supplier, setSupplier] = useState(null);
  const [stats, setStats] = useState({
    staffCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  const API_BASE_URL = 'http://localhost:8000/api';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('access');
      
      // Fetch supplier info
      const supplierResponse = await fetch(`${API_BASE_URL}/suppliers/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (supplierResponse.ok) {
        const suppliers = await supplierResponse.json();
        const currentSupplier = suppliers.find(s => s.ceo === JSON.parse(atob(token.split('.')[1])).user_id);
        setSupplier(currentSupplier);
      }

      // Fetch staff count
      const staffResponse = await fetch(`${API_BASE_URL}/ceo/staff/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (staffResponse.ok) {
        const staff = await staffResponse.json();
        setStats(prev => ({ ...prev, staffCount: staff.length }));
      }



    } catch (error) {
      setError('Dashboard verileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };



  const navigateTo = (path) => {
    navigate(path);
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
              <Building className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">CEO Dashboard</h1>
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Personel</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.staffCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Staff Management Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <Users className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">Personel Yönetimi</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Personel ekleyin, düzenleyin ve yönetin. Şirketinizin çalışanlarını organize edin.
            </p>
            <div className="space-y-2">
              <button
                onClick={() => navigate('/staff-management')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                Personel Yönetimine Git
              </button>
            </div>
          </div>

          {/* Stock Management Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <Package className="h-6 w-6 text-green-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">Stok Yönetimi</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Stok yönetimi (veri yok).
            </p>
            <div className="space-y-2">
              <button
                onClick={() => {}}
                disabled
                className="w-full bg-green-300 text-white px-4 py-2 rounded-lg cursor-not-allowed"
              >
                Stok Yönetimine Git
              </button>
            </div>
          </div>

          {/* Order Management Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <ClipboardList className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">Sipariş Yönetimi</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Sipariş yönetimi (veri yok).
            </p>
            <div className="space-y-2">
              <button
                onClick={() => {}}
                disabled
                className="w-full bg-blue-300 text-white px-4 py-2 rounded-lg cursor-not-allowed"
              >
                Sipariş Yönetimine Git
              </button>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8 bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Hızlı İşlemler</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
              <button
                onClick={() => navigateTo('/staff-management')}
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <UserPlus className="h-5 w-5 text-blue-600 mr-3" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">Personel Ekle</p>
                  <p className="text-sm text-gray-500">Yeni personel kaydı</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Modal */}
      {showCalendar && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-5 mx-auto p-5 border w-[95%] max-w-7xl shadow-lg rounded-md bg-white max-h-[95vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Takvim - {supplier?.companyName}
              </h2>
              <button
                onClick={() => setShowCalendar(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ✕
              </button>
            </div>
            
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Takvim Boş</h3>
              <p className="text-gray-500">Takvim görünümü şu anda boş.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CeoDashboard; 