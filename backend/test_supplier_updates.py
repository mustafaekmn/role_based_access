import os
import sys
import django
from django.test import TestCase
from django.contrib.auth.models import User, Group
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from api.models import Supplier

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

class SupplierUpdateTest(TestCase):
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
        
        # Create another CEO user
        self.ceo2 = User.objects.create_user(
            username='ceo2',
            email='ceo2@test.com',
            password='testpass123'
        )
        self.ceo2.groups.add(ceo_group)
        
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
        
        # Authenticate as admin1
        self.client.force_authenticate(user=self.admin1)

    def test_supplier_viewset_put_update(self):
        """Test PUT request to update supplier using ModelViewSet"""
        url = reverse('supplier-detail', kwargs={'pk': self.supplier.id})
        
        data = {
            'companyName': 'Updated Supplier Name',
            'taxNumber': '654321',
            'companyType': 'Limited',
            'status': 'Inactive',
            'phone': '0987654321',
            'email': 'updated@test.com',
            'address': 'Updated Address',
            'employeeCount': 20,
            'annualCapacity': 2000000.00,
            'expertiseAreas': 'Updated Area',
            'iso9001': False,
            'iso14001': True,
            'ohsas18001': True,
            'ceo_id': self.ceo2.id  # Change CEO
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['companyName'], 'Updated Supplier Name')
        self.assertEqual(response.data['taxNumber'], '654321')
        self.assertEqual(response.data['status'], 'Inactive')
        
        # Verify CEO was changed
        self.supplier.refresh_from_db()
        self.assertEqual(self.supplier.ceo, self.ceo2)

    def test_supplier_viewset_patch_partial_update(self):
        """Test PATCH request to partially update supplier using ModelViewSet"""
        url = reverse('supplier-detail', kwargs={'pk': self.supplier.id})
        
        # Only update specific fields
        data = {
            'companyName': 'Partially Updated Supplier',
            'phone': '5555555555',
            'status': 'Pending'
        }
        
        response = self.client.patch(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['companyName'], 'Partially Updated Supplier')
        self.assertEqual(response.data['phone'], '5555555555')
        self.assertEqual(response.data['status'], 'Pending')
        
        # Verify other fields remain unchanged
        self.assertEqual(response.data['taxNumber'], '123456')
        self.assertEqual(response.data['email'], 'supplier@test.com')
        self.assertEqual(response.data['ceo']['username'], 'ceo1')

    def test_supplier_viewset_update_without_ceo_change(self):
        """Test updating supplier without changing CEO"""
        url = reverse('supplier-detail', kwargs={'pk': self.supplier.id})
        
        data = {
            'companyName': 'No CEO Change Supplier',
            'taxNumber': '999999',
            'companyType': 'Limited',
            'status': 'Active',
            'phone': '1111111111',
            'email': 'nochange@test.com',
            'address': 'No Change Address',
            'employeeCount': 15,
            'annualCapacity': 1500000.00,
            'expertiseAreas': 'No Change Area',
            'iso9001': True,
            'iso14001': True,
            'ohsas18001': False
            # Note: No ceo_id field, so CEO remains the same
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['companyName'], 'No CEO Change Supplier')
        
        # Verify CEO remains the same
        self.supplier.refresh_from_db()
        self.assertEqual(self.supplier.ceo, self.ceo)

    def test_supplier_viewset_update_validation(self):
        """Test validation errors when updating supplier with invalid data"""
        url = reverse('supplier-detail', kwargs={'pk': self.supplier.id})
        
        # Invalid data - missing required fields
        data = {
            'companyName': '',  # Empty name
            'taxNumber': '',    # Empty tax number
            'email': 'invalid-email'  # Invalid email format
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('companyName', response.data)
        self.assertIn('taxNumber', response.data)
        self.assertIn('email', response.data)

    def test_supplier_viewset_update_nonexistent_supplier(self):
        """Test updating a supplier that doesn't exist"""
        url = reverse('supplier-detail', kwargs={'pk': 99999})
        
        data = {
            'companyName': 'Updated Supplier',
            'taxNumber': '123456'
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_supplier_viewset_update_with_invalid_ceo(self):
        """Test updating supplier with non-existent CEO"""
        url = reverse('supplier-detail', kwargs={'pk': self.supplier.id})
        
        data = {
            'companyName': 'Updated Supplier',
            'taxNumber': '123456',
            'companyType': 'Limited',
            'status': 'Active',
            'phone': '1234567890',
            'email': 'test@test.com',
            'address': 'Test Address',
            'employeeCount': 10,
            'annualCapacity': 1000000.00,
            'expertiseAreas': 'Test Area',
            'iso9001': True,
            'iso14001': False,
            'ohsas18001': False,
            'ceo_id': 99999  # Non-existent CEO
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('ceo_id', response.data)

    def test_supplier_viewset_list_suppliers(self):
        """Test listing all suppliers using ModelViewSet"""
        url = reverse('supplier-list')
        
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['companyName'], 'Test Supplier')

    def test_supplier_viewset_retrieve_supplier(self):
        """Test retrieving a specific supplier using ModelViewSet"""
        url = reverse('supplier-detail', kwargs={'pk': self.supplier.id})
        
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['companyName'], 'Test Supplier')
        self.assertEqual(response.data['ceo']['username'], 'ceo1')

    def test_supplier_viewset_create_supplier(self):
        """Test creating a new supplier using ModelViewSet"""
        url = reverse('supplier-list')
        
        data = {
            'companyName': 'New Supplier via ViewSet',
            'taxNumber': '777777',
            'companyType': 'Limited',
            'status': 'Active',
            'phone': '7777777777',
            'email': 'newviewset@test.com',
            'address': 'New ViewSet Address',
            'employeeCount': 25,
            'annualCapacity': 2500000.00,
            'expertiseAreas': 'ViewSet Area',
            'iso9001': True,
            'iso14001': False,
            'ohsas18001': True,
            'ceo_id': self.ceo2.id
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['companyName'], 'New Supplier via ViewSet')
        self.assertEqual(response.data['ceo']['username'], 'ceo2')

    def test_supplier_viewset_unauthorized_access(self):
        """Test unauthorized access to supplier endpoints"""
        # Create a regular user without admin privileges
        regular_user = User.objects.create_user(
            username='regular',
            email='regular@test.com',
            password='testpass123'
        )
        self.client.force_authenticate(user=regular_user)
        
        url = reverse('supplier-detail', kwargs={'pk': self.supplier.id})
        
        # Try to update supplier
        data = {'companyName': 'Unauthorized Update'}
        response = self.client.put(url, data, format='json')
        
        # Should still work because IsAuthenticated allows any authenticated user
        # If you want to restrict access, you'd need custom permissions
        self.assertEqual(response.status_code, status.HTTP_200_OK)

if __name__ == '__main__':
    import django
    django.setup()
    from django.test.utils import get_runner
    from django.conf import settings
    TestRunner = get_runner(settings)
    test_runner = TestRunner()
    failures = test_runner.run_tests(['test_supplier_updates'])
    if failures:
        sys.exit(1)
    else:
        print("All supplier update tests passed!") 