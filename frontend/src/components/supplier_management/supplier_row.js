import React from 'react';
import { Phone, Mail, Users, Edit2, Trash2, User, Eye } from 'lucide-react';

const SupplierRow = ({ supplier, onEdit, onDelete, onViewCompany, getStatusColor, formatCurrency }) => {
  return (
    <tr 
      key={supplier.id} 
      className="hover:bg-gray-50 cursor-pointer transition-colors"
      onClick={() => onViewCompany(supplier.id)}
    >
      <td className="px-6 py-4 whitespace-nowrap">
        <div>
          <div className="text-sm font-medium text-gray-900">{supplier.companyName}</div>
          <div className="text-sm text-gray-500">VN: {supplier.taxNumber}</div>
          <div className="text-sm text-gray-500 capitalize">{supplier.companyType}</div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">
          {supplier.ceo ? (
            <div className="flex items-center gap-1">
              <User className="h-3 w-3" />
              {supplier.ceo.first_name} {supplier.ceo.last_name}
            </div>
          ) : (
            supplier.contactPerson || 'CEO Yok'
          )}
        </div>
        <div className="text-sm text-gray-500 flex items-center gap-1">
          <Phone className="h-3 w-3" />
          {supplier.phone}
        </div>
        <div className="text-sm text-gray-500 flex items-center gap-1">
          <Mail className="h-3 w-3" />
          {supplier.ceo ? supplier.ceo.email : supplier.email}
        </div>
        {supplier.ceo && (
          <div className="text-xs text-gray-400">
            Kullanıcı: {supplier.ceo.username}
          </div>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900 flex items-center gap-1">
          <Users className="h-3 w-3" />
          {supplier.employeeCount} kişi
        </div>
        <div className="text-sm text-gray-500">
          {formatCurrency(supplier.annualCapacity)}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm text-gray-900">{supplier.expertiseAreas}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(supplier.status)}`}>
          {supplier.status?   supplier.status.charAt(0).toUpperCase() + supplier.status.slice(1)
          : 'Durum Yok'}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewCompany(supplier.id);
            }}
            className="text-green-600 hover:text-green-900 p-1 rounded"
            title="Detayları Görüntüle"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(supplier);
            }}
            className="text-blue-600 hover:text-blue-900 p-1 rounded"
            title="Düzenle"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(supplier.id);
            }}
            className="text-red-600 hover:text-red-900 p-1 rounded"
            title="Sil"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default SupplierRow; 