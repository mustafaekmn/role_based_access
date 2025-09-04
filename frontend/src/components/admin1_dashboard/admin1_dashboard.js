import React, { useState, useEffect } from 'react';
import { Users, Building, LogOut, Trash2, AlertTriangle, UserPlus, Shield, PlusCircle, Package, ClipboardList } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SupplierForm from '../supplier_management/supplier_form';
import DetailedView from '../detailed_view/detailed_view';

const Admin1Dashboard = ({ onLogout }) => {
  const navigate = useNavigate();
  const [ceoUsers, setCeoUsers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletionPreview, setDeletionPreview] = useState(null);
  const [showDetailedView, setShowDetailedView] = useState(false);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);

  const [formData, setFormData] = useState({
    companyName: '',
    taxNumber: '',
    companyType: 'imalat',
    status: 'beklemede',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    employeeCount: 0,
    annualCapacity: 0,
    expertiseAreas: '',
    iso9001: false,
    iso14001: false,
    ohsas18001: false
  });

  const API_BASE_URL = 'http://localhost:8000/api';

  useEffect(() => {
    fetchCeoUsers();
    fetchSuppliers();
  }, []);

  const fetchCeoUsers = async () => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/admin1/ceos/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setCeoUsers(data);
      } else {
        const errorText = await response.text();
        setError('CEO kullanıcıları yüklenirken hata oluştu');
      }
    } catch (error) {
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/suppliers/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setSuppliers(data);
      } else {
        const errorText = await response.text();
        setError('Tedarikçiler yüklenirken hata oluştu');
      }
    } catch (error) {
      setError('Bağlantı hatası');
    }
  };



  const handleDeletePreview = (ceoId) => {
    
    const ceoUser = ceoUsers.find(user => user.id === ceoId);
    if (ceoUser) {
      setDeletionPreview({
        deleted_user: {
          id: ceoUser.id,
          username: ceoUser.username,
          email: ceoUser.email,
          first_name: ceoUser.first_name,
          last_name: ceoUser.last_name
        }
      });
      setShowDeleteModal(true);
    } else {
      setError('CEO kullanıcısı bulunamadı');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletionPreview?.deleted_user) return;

    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/admin1/delete-ceo/${deletionPreview.deleted_user.id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setShowDeleteModal(false);
        setDeletionPreview(null);
        fetchCeoUsers(); // Refresh the list
        alert('CEO kullanıcısı başarıyla silindi');
      } else {
        setError('CEO kullanıcısı silinirken hata oluştu');
      }
    } catch (error) {
      setError('Bağlantı hatası');
    }
  };

  const navigateTo = (path) => {
    navigate(path);
  };

  const handleAddSupplier = () => {
    setFormData({
      companyName: '',
      taxNumber: '',
      companyType: 'imalat',
      status: 'beklemede',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      employeeCount: 0,
      annualCapacity: 0,
      expertiseAreas: '',
      iso9001: false,
      iso14001: false,
      ohsas18001: false
    });
    setEditingSupplier(null);
    setShowSupplierForm(true);
  };

  const handleEditSupplier = (supplier) => {
    setFormData(supplier);
    setEditingSupplier(supplier);
    setShowSupplierForm(true);
  };

  const handleDeleteSupplier = async (supplierId) => {
    if (!window.confirm('Bu tedarikçiyi silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/suppliers/${supplierId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setSuppliers(prev => prev.filter(s => s.id !== supplierId));
        // Refresh ceo users list to update supplier counts
        fetchCeoUsers();
        alert('Tedarikçi başarıyla silindi');
      } else {
        setError('Tedarikçi silinirken hata oluştu');
      }
    } catch (error) {
      setError('Bağlantı hatası');
    }
  };

  const handleSupplierFormSubmit = async (formData) => {
    try {
      const token = localStorage.getItem('access');
      let response;

      if (editingSupplier) {
        // Update existing supplier
        response = await fetch(`${API_BASE_URL}/suppliers/${editingSupplier.id}/`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(formData)
        });
      } else {
        // Create new supplier
        response = await fetch(`${API_BASE_URL}/suppliers/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(formData)
        });
      }

      if (response.ok) {
        const result = await response.json();
        if (editingSupplier) {
          setSuppliers(prev => prev.map(s => s.id === editingSupplier.id ? result : s));
        } else {
          setSuppliers(prev => [...prev, result]);
        }
        setShowSupplierForm(false);
        setEditingSupplier(null);
        alert(editingSupplier ? 'Tedarikçi başarıyla güncellendi!' : 'Tedarikçi başarıyla eklendi!');
      } else {
        const errorData = await response.json();
        setError('Hata: ' + JSON.stringify(errorData));
      }
    } catch (error) {
      setError('Bağlantı hatası: ' + error.message);
    }
  };

  const resetSupplierForm = () => {
    setShowSupplierForm(false);
    setEditingSupplier(null);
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
                <h1 className="text-2xl font-bold text-gray-900">Admin1 Dashboard</h1>
                <p className="text-sm text-gray-500">Sistem Yöneticisi Paneli</p>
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

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <Building className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">Tedarikçi Yönetimi</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Tedarikçi firmaları ekleyin, düzenleyin ve yönetin.
            </p>
            <div className="space-y-2">
              <button
                onClick={handleAddSupplier}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                Yeni Tedarikçi Ekle
              </button>
              <div className="text-sm text-gray-500 text-center">
                Toplam {suppliers.length} tedarikçi
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <Users className="h-6 w-6 text-green-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">CEO Yönetimi</h3>
            </div>
            <p className="text-gray-600 mb-4">
              CEO kullanıcılarını görüntüleyin ve yönetin.
            </p>
            <div className="text-sm text-gray-500 mb-4">
              Toplam {ceoUsers.length} CEO kullanıcısı
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <Shield className="h-6 w-6 text-purple-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">Detaylı Görünüm</h3>
            </div>
            <p className="text-gray-600 mb-4">
              Tüm tedarikçilerin detaylı bilgilerini, personel ve stok verilerini görüntüleyin.
            </p>
            <button
              onClick={() => setShowDetailedView(true)}
              className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Detaylı Görünüm
            </button>
          </div>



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
                className="w-full bg-green-300 text-white px-4 py-2 rounded-lg cursor-not-allowed"
              >
                Stok Yönetimine Git
              </button>
            </div>
          </div>
        </div>

        {/* Suppliers List */}
        <div className="bg-white shadow rounded-lg overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Tedarikçi Firmaları</h2>
            <p className="text-sm text-gray-500 mt-1">Sistemdeki tüm tedarikçi firmaları</p>
          </div>
          
          {suppliers.length === 0 ? (
            <div className="text-center py-12">
              <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz tedarikçi yok</h3>
              <p className="text-gray-500 mb-4">İlk tedarikçi firmasını ekleyerek başlayın</p>
              <button
                onClick={handleAddSupplier}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Tedarikçi Ekle
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Firma Adı
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vergi No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CEO
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {suppliers.map((supplier) => (
                    <tr key={supplier.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{supplier.companyName}</div>
                        <div className="text-sm text-gray-500">{supplier.companyType}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {supplier.taxNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          supplier.status === 'onaylandi' ? 'bg-green-100 text-green-800' :
                          supplier.status === 'beklemede' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {supplier.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {supplier.ceo ? `${supplier.ceo.first_name} ${supplier.ceo.last_name}` : 'Atanmamış'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditSupplier(supplier)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded"
                            title="Düzenle"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteSupplier(supplier.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded"
                            title="Sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* CEO Users List */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">CEO Kullanıcıları</h2>
            <p className="text-sm text-gray-500 mt-1">Sistemdeki tüm CEO kullanıcıları</p>
          </div>
          
          {ceoUsers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz CEO kullanıcısı yok</h3>
              <p className="text-gray-500 mb-4">İlk CEO kullanıcısını oluşturmak için tedarikçi ekleyin</p>
              <button
                onClick={handleAddSupplier}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Tedarikçi Ekle
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kullanıcı
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      E-posta
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tedarikçi Sayısı
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {ceoUsers.map((ceo) => (
                    <tr key={ceo.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">
                                {ceo.first_name ? ceo.first_name.charAt(0).toUpperCase() : 
                                 ceo.username.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {ceo.first_name} {ceo.last_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              @{ceo.username}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {ceo.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {ceo.supplier_count || 0} tedarikçi
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDeletePreview(ceo.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded"
                            title="Sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deletionPreview && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">CEO Silme Onayı</h3>
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeletionPreview(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-4">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
                    <span className="text-sm font-medium text-red-800">Dikkat!</span>
                  </div>
                  <p className="text-sm text-red-700 mt-1">
                    Bu CEO kullanıcısını silmek istediğinizden emin misiniz?
                  </p>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">CEO Kullanıcısı:</span>
                    <span className="font-medium">{deletionPreview.deleted_user?.username || 'Bilinmeyen'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ad Soyad:</span>
                    <span className="font-medium">{deletionPreview.deleted_user ? `${deletionPreview.deleted_user.first_name} ${deletionPreview.deleted_user.last_name}` : 'Bilinmeyen'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">E-posta:</span>
                    <span className="font-medium">{deletionPreview.deleted_user?.email || 'Bilinmeyen'}</span>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                  <p className="text-sm text-blue-800">
                    <strong>Not:</strong> CEO kullanıcısı silinecek. Tedarikçi verileri korunacak, sadece CEO erişimi kaldırılacak.
                  </p>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeletionPreview(null);
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  İptal
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Sil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed View Component */}
      <DetailedView
        showDetailedView={showDetailedView}
        setShowDetailedView={setShowDetailedView}
        suppliers={suppliers}
        onBack={() => {
          setSelectedSupplier(null);
          setSupplierDetails(null);
        }}
      />



      {/* Supplier Form Modal */}
      {showSupplierForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-[90%] max-w-4xl shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingSupplier ? 'Tedarikçi Düzenle' : 'Yeni Tedarikçi Ekle'}
              </h2>
              <button
                onClick={resetSupplierForm}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <SupplierForm
              formData={formData}
              setFormData={setFormData}
              handleSubmit={(e) => {
                e.preventDefault();
                // Use formData for submission
                handleSupplierFormSubmit(formData);
              }}
              resetForm={resetSupplierForm}
              editingId={editingSupplier?.id}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin1Dashboard; 