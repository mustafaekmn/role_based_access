import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit2, Trash2, Shield, Settings, UserPlus, X, LogOut, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StaffManagement = ({ onLogout }) => {
  const navigate = useNavigate();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [error, setError] = useState(null);

  const API_BASE_URL = 'http://localhost:8000/api';

  const permissionOptions = [
    { value: 'view_supplier_info', label: 'Firma Bilgilerini Görüntüle' },
    { value: 'edit_supplier_info', label: 'Firma Bilgilerini Düzenle' },
    { value: 'view_stock', label: 'Stok Görüntüle' },
    { value: 'edit_stock', label: 'Stok Düzenle' },
    { value: 'add_stock', label: 'Stok Ekle' },
    { value: 'delete_stock', label: 'Stok Sil' },
    { value: 'view_staff', label: 'Personel Görüntüle' },
    { value: 'manage_staff', label: 'Personel Yönet' },
    { value: 'view_reports', label: 'Raporları Görüntüle' },
    { value: 'export_data', label: 'Veri Dışa Aktar' },
  ];

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/ceo/staff/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Fetched staff data:', data);
        setStaff(data);
      } else {
        setError('Personel listesi yüklenemedi');
      }
    } catch (error) {
      setError('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  const fetchStaffPermissions = async (staffId) => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/ceo/staff/${staffId}/permissions/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPermissions(data);
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
    }
  };

  const handleAddStaff = async (formData) => {
    try {
      const token = localStorage.getItem('access');
      console.log('Sending request to:', `${API_BASE_URL}/ceo/add-staff/`);
      console.log('Form data:', formData);
      console.log('Token:', token ? 'Present' : 'Missing');
      
      // The backend will automatically find the supplier from the CEO user
      // No need to send supplier_id in the request
      const requestData = {
        ...formData
      };
      
      console.log('Request data:', requestData);
      
      const response = await fetch(`${API_BASE_URL}/ceo/add-staff/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Success response:', result);
        setShowAddModal(false);
        fetchStaff();
        setError(null);
      } else {
        const errorText = await response.text();
        console.log('Error response text:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { detail: errorText };
        }
        
        console.log('Error response parsed:', errorData);
        setError(errorData.error || errorData.detail || 'Personel eklenirken hata oluştu');
      }
    } catch (error) {
      console.error('Request error:', error);
      setError('Bağlantı hatası: ' + error.message);
    }
  };

  const handleDeleteStaff = async (staffId) => {
    console.log('handleDeleteStaff called with staffId:', staffId);
    console.log('staffId type:', typeof staffId);
    
    if (window.confirm('Bu personeli silmek istediğinizden emin misiniz?')) {
      try {
        const token = localStorage.getItem('access');
        const requestUrl = `${API_BASE_URL}/ceo/staff/${staffId}/delete/`;
        
        console.log('Deleting staff with ID:', staffId);
        console.log('Request URL:', requestUrl);
        console.log('Token present:', !!token);
        
        const response = await fetch(requestUrl, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        console.log('Delete response status:', response.status);
        console.log('Delete response headers:', response.headers);
        
        if (response.ok) {
          console.log('Staff deleted successfully');
          fetchStaff();
          setError(null);
        } else {
          const errorData = await response.json();
          console.log('Delete error response:', errorData);
          setError(errorData.error || errorData.detail || 'Personel silinirken hata oluştu');
        }
      } catch (error) {
        console.error('Delete request error:', error);
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        setError('Bağlantı hatası: ' + error.message);
      }
    }
  };

  const handleUpdatePermissions = async (staffId, permissionsData, role) => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/ceo/staff/${staffId}/permissions/`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ permissions: permissionsData, role }),
      });

      if (response.ok) {
        setShowPermissionModal(false);
        setSelectedStaff(null);
        fetchStaff();
        setError(null);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Yetkiler güncellenirken hata oluştu');
      }
    } catch (error) {
      setError('Bağlantı hatası');
    }
  };

  const openPermissionModal = async (staffMember) => {
    setSelectedStaff(staffMember);
    await fetchStaffPermissions(staffMember.id);
    setShowPermissionModal(true);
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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Personel Yönetimi</h1>
                <p className="text-gray-600">Firmanızın personelini yönetin ve yetkilerini düzenleyin</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Geri Dön
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <UserPlus className="h-4 w-4" />
                Personel Ekle
              </button>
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

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Staff List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Personel Listesi</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Personel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rol
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Yetkiler
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {staff.map((staffMember) => (
                  <tr key={staffMember.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {staffMember.user.first_name} {staffMember.user.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{staffMember.user.email}</div>
                        <div className="text-xs text-gray-400">@{staffMember.user.username}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {staffMember.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {staffMember.permissions && staffMember.permissions.length > 0 ? (
                          staffMember.permissions
                            .filter(permission => permission.granted)
                            .slice(0, 3)
                            .map((permission, index) => (
                              <span
                                key={index}
                                className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800"
                              >
                                {permission.permission}
                              </span>
                            ))
                        ) : (
                          <span className="text-xs text-gray-500">Yetki yok</span>
                        )}
                        {staffMember.permissions && 
                         staffMember.permissions.filter(p => p.granted).length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{staffMember.permissions.filter(p => p.granted).length - 3} daha
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openPermissionModal(staffMember)}
                          className="text-blue-600 hover:text-blue-900 p-1 rounded"
                          title="Yetkileri Düzenle"
                        >
                          <Shield className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStaff(staffMember.id)}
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
        </div>

        {/* Add Staff Modal */}
        {showAddModal && (
          <AddStaffModal
            onClose={() => setShowAddModal(false)}
            onSubmit={handleAddStaff}
          />
        )}

        {/* Permission Management Modal */}
        {showPermissionModal && selectedStaff && (
          <PermissionModal
            staff={selectedStaff}
            permissions={permissions}
            permissionOptions={permissionOptions}
            onClose={() => {
              setShowPermissionModal(false);
              setSelectedStaff(null);
            }}
            onSubmit={handleUpdatePermissions}
          />
        )}
      </div>
    </div>
  );
};

// Add Staff Modal Component
const AddStaffModal = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    first_name: '',
    last_name: '',
    role: 'Staff'
  });

  console.log('formData:', formData); // Debug: log formData on every render

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Personel Ekle</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Kullanıcı Adı</label>
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Şifre</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">E-posta</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Ad</label>
              <input
                type="text"
                required
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Soyad</label>
              <input
                type="text"
                required
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Rol</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Staff">Personel</option>
              <option value="Manager">Yönetici</option>
              <option value="Assistant">Asistan</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
            >
              Ekle
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Permission Management Modal Component
const PermissionModal = ({ staff, permissions, permissionOptions, onClose, onSubmit }) => {
  const [selectedPermissions, setSelectedPermissions] = useState(
    permissions.map(p => ({ permission: p.permission, granted: p.granted }))
  );
  const [role, setRole] = useState(staff.role || 'Staff');

  const handlePermissionChange = (permission, granted) => {
    setSelectedPermissions(prev => {
      const existing = prev.find(p => p.permission === permission);
      if (existing) {
        return prev.map(p => p.permission === permission ? { ...p, granted } : p);
      } else {
        return [...prev, { permission, granted }];
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(staff.id, selectedPermissions, role);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            Yetki Yönetimi - {staff.user.first_name} {staff.user.last_name}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Staff">Personel</option>
              <option value="Manager">Yönetici</option>
              <option value="Assistant">Asistan</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {permissionOptions.map((option) => {
              const currentPermission = selectedPermissions.find(p => p.permission === option.value);
              const isGranted = currentPermission ? currentPermission.granted : false;
              return (
                <div key={option.value} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <label className="text-sm font-medium text-gray-900">{option.label}</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={option.value}
                      checked={isGranted}
                      onChange={(e) => handlePermissionChange(option.value, e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="text-sm text-gray-500">
                      {isGranted ? 'Verildi' : 'Verilmedi'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
            >
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StaffManagement; 