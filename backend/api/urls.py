from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    TestAuthView,
    SupplierViewSet,
    SupplierDeleteView,
    SupplierDetailedInfoView,
    FetchAllStaffForSupplier,
    StaffProfileCreateView,
    Admin1AddSupplierAndCeo,
    Admin1UpdateDeleteCeoForSupplier,
    CeoAddStaffView,
    CeoStaffListView,
    StaffPermissionManagementView,
    StaffOwnPermissionsView,
    CeoDeletionView,
    CeoUserListView,
)

# Create router for ViewSet
router = DefaultRouter()
router.register(r'suppliers', SupplierViewSet)

urlpatterns = [
    # Test endpoint
    path('test-auth/', TestAuthView.as_view(), name='test-auth'),
    
    # Admin1 endpoints (Super Admin)
    path('admin1/add-supplier-ceo/', Admin1AddSupplierAndCeo.as_view(), name='add-supplier-ceo'),
    path('admin1/update-delete-ceo/<int:supplier_id>/', Admin1UpdateDeleteCeoForSupplier.as_view(), name='update-delete-ceo-for-supplier'),
    path('admin1/ceos/', CeoUserListView.as_view(), name='ceo-list'),
    path('admin1/delete-ceo/<int:ceo_id>/', CeoDeletionView.as_view(), name='delete-ceo'),
    
    # CEO endpoints (Company Admin)
    path('ceo/add-staff/', CeoAddStaffView.as_view(), name='add-staff'),
    path('ceo/staff/', CeoStaffListView.as_view(), name='staff-list'),
    path('ceo/staff/<int:staff_id>/delete/', CeoStaffListView.as_view(), name='delete-staff'),
    path('ceo/staff/<int:staff_id>/permissions/', StaffPermissionManagementView.as_view(), name='staff-permissions'),
    
    # Staff endpoints
    path('staff/my-permissions/', StaffOwnPermissionsView.as_view(), name='my-permissions'),
    path('staff/', StaffProfileCreateView.as_view(), name='staff-list-create'),
    
    # Supplier endpoints
    path('suppliers/<int:supplier_id>/staff/', FetchAllStaffForSupplier.as_view(), name='fetch-staff-for-supplier'),
    path('suppliers/<int:supplier_id>/delete/', SupplierDeleteView.as_view(), name='supplier-delete'),
    path('suppliers/<int:supplier_id>/detailed-info/', SupplierDetailedInfoView.as_view(), name='supplier-detailed-info'),
    
    # Include ViewSet URLs (basic CRUD operations)
    path('', include(router.urls)),
]