import React, { useState, useEffect } from 'react';
import { 
  Building, 
  Users, 
  X, 
  ArrowLeft,
  Shield
} from 'lucide-react';

const DetailedView = ({ showDetailedView, setShowDetailedView, suppliers, }) => {
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [supplierDetails, setSupplierDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  const API_BASE_URL = 'http://localhost:8000/api';

  const fetchSupplierDetails = async (supplierId) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_BASE_URL}/suppliers/${supplierId}/detailed-info/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setSupplierDetails(data);
        setSelectedSupplier(supplierId);
      } else {
        console.error('Failed to fetch supplier details');
      }
    } catch (error) {
      console.error('Error fetching supplier details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowDetailedView(false);
    setSelectedSupplier(null);
    setSupplierDetails(null);
  };

  const handleBack = () => {
    setSelectedSupplier(null);
    setSupplierDetails(null);
  };

  if (!showDetailedView) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-[90%] max-w-6xl shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Tedarikçi Detaylı Görünümü</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {!selectedSupplier ? (
          // Supplier Selection Grid
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {suppliers.map((supplier) => (
                <div
                  key={supplier.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md cursor-pointer transition-shadow"
                  onClick={() => fetchSupplierDetails(supplier.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-gray-900">{supplier.companyName}</h3>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      supplier.status === 'onaylandi' ? 'bg-green-100 text-green-800' :
                      supplier.status === 'beklemede' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {supplier.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{supplier.taxNumber}</p>
                  <p className="text-sm text-gray-500">
                    {supplier.ceo ? `${supplier.ceo.first_name} ${supplier.ceo.last_name}` : 'CEO Yok'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : supplierDetails ? (
          // Detailed Supplier Information
          <div className="space-y-6">
            {/* Supplier Info */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Firma Bilgileri</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Firma Adı</p>
                  <p className="text-lg text-gray-900">{supplierDetails.supplier.companyName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Vergi Numarası</p>
                  <p className="text-lg text-gray-900">{supplierDetails.supplier.taxNumber}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">CEO</p>
                  <p className="text-lg text-gray-900">
                    {supplierDetails.supplier.ceo ? 
                      `${supplierDetails.supplier.ceo.first_name} ${supplierDetails.supplier.ceo.last_name}` : 
                      'CEO Yok'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Durum</p>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    supplierDetails.supplier.status === 'onaylandi' ? 'bg-green-100 text-green-800' :
                    supplierDetails.supplier.status === 'beklemede' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {supplierDetails.supplier.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-600">Toplam Personel</h4>
                <p className="text-2xl font-bold text-blue-900">{supplierDetails.statistics.total_staff}</p>
              </div>
            </div>

            {/* Staff List */}
            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Personel Listesi</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ad Soyad</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">E-posta</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Yetkiler</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {supplierDetails.staff && supplierDetails.staff.map((staff) => (
                      <tr key={staff.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {staff.user ? `${staff.user.first_name || ''} ${staff.user.last_name || ''}`.trim() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {staff.user ? staff.user.email : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            {staff.role || 'N/A'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-wrap gap-1">
                            {staff.permissions && Array.isArray(staff.permissions) && staff.permissions.slice(0, 3).map((permission, index) => (
                              <span
                                key={index}
                                className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800"
                              >
                                {permission.permission}
                              </span>
                            ))}
                            {staff.permissions && Array.isArray(staff.permissions) && staff.permissions.length > 3 && (
                              <span className="text-xs text-gray-500">
                                +{staff.permissions.length - 3} daha
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleBack}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Geri Dön
              </button>
            </div>
          </div>
        ) : (
          // Loading State
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Detaylar yükleniyor...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailedView; 