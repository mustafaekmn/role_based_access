import os
import sys
import django
from django.test import TestCase
from django.contrib.auth.models import User, Group
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from api.models import Supplier, StaffProfile, StaffPermission

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

class CompleteFunctionalityTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        
        # Create admin1 user
        self.admin1 = User.objects.create_user(
            username='admin1',
            email='admin1@test.com',
            password='testpass123'
        )
        admin1_group, _ = Group.objects.get_or_create(name='admin1')
        self.admin1.groups.add(admin1_group)
        
        # Create CEO user
        self.ceo = User.objects.create_user(
            username='ceo1',
            email='ceo1@test.com',
            password='testpass123'
        )
        ceo_group, _ = Group.objects.get_or_create(name='ceo')
        self.ceo.groups.add(ceo_group)
        
        # Create staff user
        self.staff = User.objects.create_user(
            username='staff1',
            email='staff1@test.com',
            password='testpass123'
        )
        staff_group, _ = Group.objects.get_or_create(name='Staff')
        self.staff.groups.add(staff_group)
        
        # Create supplier
        self.supplier = Supplier.objects.create(
            companyName='Test Supplier',
            taxNumber='123456',
            companyType='Anonim',
            status='Active',
            phone='1234567890',
            email='supplier@test.com',
            address='Test Address',
            employeeCount=10,
            annualCapacity=1000000.00,
            expertiseAreas='Test Area',
            iso9001=True,
            iso14001=False,
            ohsas18001=False,
            ceo=self.ceo
        )
        
        # Create staff profile
        self.staff_profile = StaffProfile.objects.create(
            user=self.staff,
            supplier=self.supplier,
            role='Staff'
        )
        
        # Create staff permission
        self.staff_permission = StaffPermission.objects.create(
            staff_profile=self.staff_profile,
            permission='Firma Bilgilerini Görüntüle',
            granted=True
        )

    def test_admin1_add_supplier_and_ceo(self):
        """Test Admin1 creating supplier and CEO together"""
        self.client.force_authenticate(user=self.admin1)
        
        data = {
            'ceo': {
                'username': 'newceo',
                'email': 'newceo@test.com',
                'password': 'testpass123',
                'first_name': 'New',
                'last_name': 'CEO'
            },
            'supplier': {
                'companyName': 'New Supplier',
                'taxNumber': '654321',
                'companyType': 'Limited',
                'status': 'Active',
                'phone': '0987654321',
                'email': 'newsupplier@test.com',
                'address': 'New Address',
                'employeeCount': 5,
                'annualCapacity': 500000.00,
                'expertiseAreas': 'New Area',
                'iso9001': False,
                'iso14001': True,
                'ohsas18001': True
            }
        }
        
        response = self.client.post(reverse('add-supplier-ceo'), data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['message'], 'CEO and supplier created successfully')

    def test_ceo_add_staff(self):
        """Test CEO adding staff to their company"""
        self.client.force_authenticate(user=self.ceo)
        
        data = {
            'username': 'newstaff',
            'email': 'newstaff@test.com',
            'password': 'testpass123',
            'first_name': 'New',
            'last_name': 'Staff',
            'role': 'Manager'
        }
        
        response = self.client.post(reverse('add-staff'), data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'Staff created')

    def test_ceo_view_staff(self):
        """Test CEO viewing their staff"""
        self.client.force_authenticate(user=self.ceo)
        
        response = self.client.get(reverse('staff-list'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)  # Should have one staff member

    def test_ceo_update_staff_role(self):
        """Test CEO updating staff role"""
        self.client.force_authenticate(user=self.ceo)
        
        data = {'role': 'Senior Manager'}
        response = self.client.patch(
            reverse('update-staff', kwargs={'staff_id': self.staff_profile.id}), 
            data, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['role'], 'Senior Manager')

    def test_ceo_manage_staff_permissions(self):
        """Test CEO managing staff permissions"""
        self.client.force_authenticate(user=self.ceo)
        
        # Get current permissions
        response = self.client.get(
            reverse('staff-permissions', kwargs={'staff_id': self.staff_profile.id})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Update permissions
        permissions_data = {
            'permissions': [
                {'permission': 'Firma Bilgilerini Görüntüle', 'granted': True},
                {'permission': 'Stok Görüntüle', 'granted': True},
                {'permission': 'Personel Görüntüle', 'granted': False}
            ]
        }
        
        response = self.client.put(
            reverse('staff-permissions', kwargs={'staff_id': self.staff_profile.id}),
            permissions_data, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 3)

    def test_staff_view_own_permissions(self):
        """Test staff viewing their own permissions"""
        self.client.force_authenticate(user=self.staff)
        
        response = self.client.get(reverse('my-permissions'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)  # Should have one permission

    def test_admin1_list_ceos(self):
        """Test Admin1 listing all CEOs"""
        self.client.force_authenticate(user=self.admin1)
        
        response = self.client.get(reverse('ceo-list'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)  # Should have one CEO
        self.assertEqual(response.data[0]['username'], 'ceo1')

    def test_admin1_delete_ceo_preview(self):
        """Test Admin1 previewing CEO deletion"""
        self.client.force_authenticate(user=self.admin1)
        
        response = self.client.delete(
            reverse('delete-ceo', kwargs={'ceo_id': self.ceo.id})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'Preview of deletion')

    def test_admin1_delete_ceo_force(self):
        """Test Admin1 force deleting CEO"""
        self.client.force_authenticate(user=self.admin1)
        
        response = self.client.delete(
            reverse('delete-ceo', kwargs={'ceo_id': self.ceo.id}) + '?force_delete=true'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'CEO and all associated data deleted successfully')

    def test_supplier_detailed_info(self):
        """Test getting detailed supplier information"""
        self.client.force_authenticate(user=self.admin1)
        
        response = self.client.get(
            reverse('supplier-detailed-info', kwargs={'supplier_id': self.supplier.id})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('supplier', response.data)
        self.assertIn('staff', response.data)
        self.assertIn('statistics', response.data)

    def test_supplier_delete_with_cleanup(self):
        """Test deleting supplier with proper cleanup"""
        self.client.force_authenticate(user=self.admin1)
        
        response = self.client.delete(
            reverse('supplier-delete', kwargs={'supplier_id': self.supplier.id})
        )
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_ceo_delete_staff(self):
        """Test CEO deleting staff"""
        self.client.force_authenticate(user=self.ceo)
        
        response = self.client.delete(
            reverse('delete-staff', kwargs={'staff_id': self.staff_profile.id})
        )
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_unauthorized_access(self):
        """Test unauthorized access to CEO endpoints"""
        self.client.force_authenticate(user=self.staff)
        
        # Staff trying to add staff (should fail)
        data = {
            'username': 'newstaff',
            'email': 'newstaff@test.com',
            'password': 'testpass123'
        }
        response = self.client.post(reverse('add-staff'), data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_duplicate_username(self):
        """Test adding staff with duplicate username"""
        self.client.force_authenticate(user=self.ceo)
        
        data = {
            'username': 'staff1',  # Already exists
            'email': 'newstaff@test.com',
            'password': 'testpass123'
        }
        response = self.client.post(reverse('add-staff'), data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('Bu kullanıcı adı zaten mevcut', response.data['error'])

if __name__ == '__main__':
    import django
    django.setup()
    from django.test.utils import get_runner
    from django.conf import settings
    TestRunner = get_runner(settings)
    test_runner = TestRunner()
    failures = test_runner.run_tests(['test_complete_functionality'])
    if failures:
        sys.exit(1)
    else:
        print("All tests passed!") 