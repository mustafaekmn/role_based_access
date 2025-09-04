import React, { useState, useEffect } from 'react';
import { Building, PlusCircle } from 'lucide-react';
import SupplierForm from './supplier_form';
import SupplierTable from './supplier_table';
import CompanyInfo from '../company_info/company_info';

const API_URL = 'http://localhost:8000/api/suppliers/';

const SupplierManagement = ({ onLogout }) => {
  const [tedarikcilar, setTedarikcilar] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showCompanyInfo, setShowCompanyInfo] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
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

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(API_URL, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setTedarikcilar(data);
      } else {
        console.error('Failed to fetch suppliers');
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('access');
    
    try {
      if (editingId) {
        const response = await fetch(`${API_URL}${editingId}/`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          const updatedSupplier = await response.json();
          setTedarikcilar(prev => prev.map(t => t.id === editingId ? updatedSupplier : t));
          resetForm();
        } else {
          console.error('Failed to update supplier');
        }
      } else {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          const newSupplier = await response.json();
          setTedarikcilar(prev => [...prev, newSupplier]);
          resetForm();
        } else {
          console.error('Failed to create supplier');
        }
      }
    } catch (error) {
      console.error('Error saving supplier:', error);
    }
  };

  const resetForm = () => {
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
    setShowForm(false);
    setEditingId(null);
  };

  const handleEdit = (tedarikci) => {
    setFormData(tedarikci);
    setEditingId(tedarikci.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('access');
      const response = await fetch(`${API_URL}${id}/`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        setTedarikcilar(prev => prev.filter(t => t.id !== id));
      } else {
        console.error('Failed to delete supplier');
      }
    } catch (error) {
      console.error('Error deleting supplier:', error);
    }
  };

  const handleViewCompany = (supplierId) => {
    setSelectedCompanyId(supplierId);
    setShowCompanyInfo(true);
  };

  const handleBackFromCompany = () => {
    setShowCompanyInfo(false);
    setSelectedCompanyId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Building className="h-7 w-7 text-blue-600" />
                TUSAŞ Tedarikçi Yönetimi
              </h1>
              <p className="text-gray-600 mt-1">Yardımcı sanayi tedarikçilerini kaydedin ve yönetin</p>
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={() => setShowForm(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                <PlusCircle className="h-5 w-5" />
                Yeni Tedarikçi
              </button>
              <button
                onClick={onLogout}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Çıkış Yap
              </button>
            </div>
          </div>
        </div>

        {showForm && (
          <SupplierForm
            formData={formData}
            setFormData={setFormData}
            handleSubmit={handleSubmit}
            resetForm={resetForm}
            editingId={editingId}
          />
        )}

        {showCompanyInfo ? (
          <CompanyInfo
            supplierId={selectedCompanyId}
            onBack={handleBackFromCompany}
            onLogout={onLogout}
            userRole="Admin1"
          />
        ) : (
          <SupplierTable
            suppliers={tedarikcilar}
            handleEdit={handleEdit}
            handleDelete={handleDelete}
            handleViewCompany={handleViewCompany}
            setShowForm={setShowForm}
          />
        )}
      </div>
    </div>
  );
};

export default SupplierManagement; 