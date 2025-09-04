import React, { useState, useEffect } from 'react';
import { X, Mail, Users, Award, Save, UserPlus, Building, UserCheck, UserX } from 'lucide-react';

const SupplierForm = ({ formData, setFormData, handleSubmit, resetForm, editingId }) => {
  const [ceoData, setCeoData] = useState({
    username: '',
    password: '',
    email: '',
    first_name: '',
    last_name: ''
  });
  const [ceoUsers, setCeoUsers] = useState([]);
  const [showCeoModal, setShowCeoModal] = useState(false);
  const [ceoAction, setCeoAction] = useState('assign_existing');
  const [selectedCeoId, setSelectedCeoId] = useState('');

  const API_BASE_URL = 'http://localhost:8000/api';
   useEffect(() => {
    if (editingId && formData.ceo) {
      setCeoData({
        username: formData.ceo.username || '',
        password: '',
        email: formData.ceo.email || '',
        first_name: formData.ceo.first_name || '',
        last_name: formData.ceo.last_name || ''
      });
    } else {
      
      setCeoData({
        username: '',
        password: '',
        email: '',
        first_name: '',
        last_name: ''
      });
    }
  }, [editingId, formData.ceo]);

 
  useEffect(() => {
    if (editingId) {
      fetchCeoUsers();
    }
  }, [editingId]);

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
      }
    } catch (error) {
      console.error('Error fetching CEO users:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCeoChange = (e) => {
    const { name, value } = e.target;
    setCeoData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCeoUpdate = async () => {
    try {
      const token = localStorage.getItem('access');
      let requestData = {};

      if (ceoAction === 'assign_existing') {
        requestData = {
          action_type: 'assign_existing',
          ceo_id: parseInt(selectedCeoId)
        };
      } else {
        requestData = {
          action_type: 'create_new',
          ceo_data: ceoData
        };
      }

      const response = await fetch(`${API_BASE_URL}/admin1/update-delete-ceo/${editingId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        const result = await response.json();
        alert('CEO başarıyla güncellendi!');
        setShowCeoModal(false);
        
        window.location.reload();
      } else {
        const error = await response.json();
        alert('Hata: ' + JSON.stringify(error));
      }
    } catch (error) {
      alert('Bir hata oluştu: ' + error.message);
    }
  };

  const handleRemoveCeo = async () => {
    if (!window.confirm('Bu tedarikçiden CEO \'yu kaldırmak istediğinizden emin misiniz?')) {
      return;
    }

    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/admin1/update-delete-ceo/${editingId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        alert('CEO başarıyla kaldırıldı!');
        window.location.reload();
      } else {
        const error = await response.json();
        alert('Hata: ' + JSON.stringify(error));
      }
    } catch (error) {
      alert('Bir hata oluştu: ' + error.message);
    }
  };

  const handleCombinedSubmit = async (e) => {
    e.preventDefault();
    
    if (editingId) {
      handleSubmit(e);
    } else {
      
      const combinedData = {
        supplier: formData,
        ceo: ceoData
      };

      const token = localStorage.getItem('access');

      try {
        const response = await fetch(`${API_BASE_URL}/admin1/add-supplier-ceo/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(combinedData)
        });

        if (response.ok) {
          const result = await response.json();
          resetForm();
          setCeoData({
            username: '',
            password: '',
            email: '',
            first_name: '',
            last_name: ''
          });
          
          window.location.reload(); 
        } else {
          const error = await response.json();
          alert('Hata: ' + JSON.stringify(error));
        }
      } catch (error) {
        alert('Bir hata oluştu: ' + error.message);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              {editingId ? 'Tedarikçi Düzenle' : 'Yeni Tedarikçi Ekle'}
            </h3>
            <button
              onClick={resetForm}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleCombinedSubmit} className="space-y-6">
            {/* Firma Bilgileri */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <Building className="h-5 w-5" />
                Firma Bilgileri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Firma Adı *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vergi Numarası *
                  </label>
                  <input
                    type="text"
                    name="taxNumber"
                    value={formData.taxNumber}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Firma Türü *
                  </label>
                  <select
                    name="companyType"
                    value={formData.companyType}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="imalat">İmalat</option>
                    <option value="hizmet">Hizmet</option>
                    <option value="ticaret">Ticaret</option>
                    <option value="diger">Diğer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Durum *
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="beklemede">Beklemede</option>
                    <option value="onaylandi">Onaylandı</option>
                    <option value="reddedildi">Reddedildi</option>
                    <option value="askida">Askıda</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefon *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    E-mail *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adres
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Personel Sayısı
                  </label>
                  <input
                    type="number"
                    name="employeeCount"
                    value={formData.employeeCount}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Yıllık Kapasite (TL)
                  </label>
                  <input
                    type="number"
                    name="annualCapacity"
                    value={formData.annualCapacity}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Uzmanlık Alanları
                  </label>
                  <textarea
                    name="expertiseAreas"
                    value={formData.expertiseAreas}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* CEO Bilgileri */}
            <div className="border-b pb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  CEO Kullanıcı Bilgileri
                </h3>
                {editingId && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowCeoModal(true)}
                      className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                    >
                      <UserCheck className="h-4 w-4" />
                      CEO Değiştir
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveCeo}
                      className="flex items-center gap-2 px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700"
                    >
                      <UserX className="h-4 w-4" />
                      CEO Kaldır
                    </button>
                  </div>
                )}
              </div>
              
              {editingId && formData.ceo ? (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mevcut CEO
                      </label>
                      <div className="text-sm text-gray-900">
                        <strong>{formData.ceo.first_name} {formData.ceo.last_name}</strong>
                      </div>
                      <div className="text-sm text-gray-500">
                        @{formData.ceo.username} • {formData.ceo.email}
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>CEO bilgilerini değiştirmek için "CEO Değiştir" butonunu kullanın.</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kullanıcı Adı *
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={ceoData.username}
                      onChange={handleCeoChange}
                      required={!editingId}
                      disabled={editingId}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        editingId ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Şifre *
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={ceoData.password}
                      onChange={handleCeoChange}
                      required={!editingId}
                      disabled={editingId}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        editingId ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      E-mail *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={ceoData.email}
                      onChange={handleCeoChange}
                      required={!editingId}
                      disabled={editingId}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        editingId ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ad *
                    </label>
                    <input
                      type="text"
                      name="first_name"
                      value={ceoData.first_name}
                      onChange={handleCeoChange}
                      required={!editingId}
                      disabled={editingId}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        editingId ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Soyad *
                    </label>
                    <input
                      type="text"
                      name="last_name"
                      value={ceoData.last_name}
                      onChange={handleCeoChange}
                      required={!editingId}
                      disabled={editingId}
                      className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        editingId ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ISO Sertifikaları */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <Award className="h-5 w-5" />
                ISO Sertifikaları
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="iso9001"
                    checked={formData.iso9001}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">ISO 9001</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="iso14001"
                    checked={formData.iso14001}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">ISO 14001</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="ohsas18001"
                    checked={formData.ohsas18001}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">OHSAS 18001</span>
                </label>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                İptal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {editingId ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* CEO Update Modal */}
      {showCeoModal && editingId && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-60">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">CEO Güncelle</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    İşlem Türü
                  </label>
                  <select
                    value={ceoAction}
                    onChange={(e) => setCeoAction(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="assign_existing">Mevcut CEO Ata</option>
                    <option value="create_new">Yeni CEO Oluştur</option>
                  </select>
                </div>

                {ceoAction === 'assign_existing' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CEO Seç
                    </label>
                    <select
                      value={selectedCeoId}
                      onChange={(e) => setSelectedCeoId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">CEO seçin...</option>
                      {ceoUsers.map((ceo) => (
                        <option key={ceo.id} value={ceo.id}>
                          {ceo.first_name} {ceo.last_name} (@{ceo.username})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Kullanıcı Adı *
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={ceoData.username}
                        onChange={handleCeoChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Şifre *
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={ceoData.password}
                        onChange={handleCeoChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        E-mail *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={ceoData.email}
                        onChange={handleCeoChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Ad *
                        </label>
                        <input
                          type="text"
                          name="first_name"
                          value={ceoData.first_name}
                          onChange={handleCeoChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Soyad *
                        </label>
                        <input
                          type="text"
                          name="last_name"
                          value={ceoData.last_name}
                          onChange={handleCeoChange}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowCeoModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  İptal
                </button>
                <button
                  onClick={handleCeoUpdate}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Güncelle
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierForm; 