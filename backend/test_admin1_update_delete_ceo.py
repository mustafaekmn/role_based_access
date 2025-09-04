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

class Admin1UpdateDeleteCeoForSupplierTest(TestCase):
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
        # Use all required fields for Supplier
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

    def test_assign_existing_ceo(self):
        """Test assigning an existing CEO to a supplier"""
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': self.supplier.id})
        data = {
            'action_type': 'assign_existing',
            'ceo_id': self.ceo2.id
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['message'], 'CEO assigned successfully')
        
        # Verify supplier CEO was updated
        self.supplier.refresh_from_db()
        self.assertEqual(self.supplier.ceo, self.ceo2)

    def test_create_new_ceo(self):
        """Test creating a new CEO and assigning to supplier"""
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': self.supplier.id})
        data = {
            'action_type': 'create_new',
            'ceo_data': {
                'username': 'newceo',
                'email': 'newceo@test.com',
                'password': 'testpass123',
                'first_name': 'New',
                'last_name': 'CEO'
            }
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['message'], 'New CEO created and assigned successfully')
        
        # Verify new CEO was created and assigned
        self.supplier.refresh_from_db()
        new_ceo = User.objects.get(username='newceo')
        self.assertEqual(self.supplier.ceo, new_ceo)
        self.assertTrue(new_ceo.groups.filter(name='ceo').exists())

    def test_delete_ceo_from_supplier(self):
        """Test removing CEO from supplier"""
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': self.supplier.id})
        
        response = self.client.delete(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'CEO removed from supplier and user group updated')
        
        # Verify CEO was removed from supplier
        self.supplier.refresh_from_db()
        self.assertIsNone(self.supplier.ceo)
        
        # Verify CEO was removed from ceo group (no other suppliers)
        self.assertFalse(self.ceo.groups.filter(name='ceo').exists())

    def test_delete_ceo_keeps_group_if_other_suppliers(self):
        """Test that CEO keeps group if they have other suppliers"""
        # Create another supplier with same CEO
        supplier2 = Supplier.objects.create(
            companyName='Test Supplier 2',
            taxNumber='654321',
            companyType='Limited',
            status='Active',
            phone='0987654321',
            email='supplier2@test.com',
            address='Test Address 2',
            employeeCount=5,
            annualCapacity=500000.00,
            expertiseAreas='Other Area',
            iso9001=False,
            iso14001=True,
            ohsas18001=True,
            ceo=self.ceo
        )
        
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': self.supplier.id})
        
        response = self.client.delete(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'CEO removed from supplier')
        
        # Verify CEO still has ceo group (has other suppliers)
        self.assertTrue(self.ceo.groups.filter(name='ceo').exists())

    def test_assign_existing_ceo_invalid_id(self):
        """Test assigning non-existent CEO"""
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': self.supplier.id})
        data = {
            'action_type': 'assign_existing',
            'ceo_id': 99999  # Non-existent ID
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data['error'], 'CEO user not found')

    def test_create_new_ceo_invalid_data(self):
        """Test creating CEO with invalid data"""
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': self.supplier.id})
        data = {
            'action_type': 'create_new',
            'ceo_data': {
                'username': 'newceo',
            }
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', response.data)

    def test_delete_ceo_no_ceo_assigned(self):
        """Test deleting CEO when no CEO is assigned"""
        # Remove CEO from supplier
        self.supplier.ceo = None
        self.supplier.save()
        
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': self.supplier.id})
        
        response = self.client.delete(url)
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['error'], 'No CEO assigned to this supplier')

    def test_invalid_action_type(self):
        """Test with invalid action_type"""
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': self.supplier.id})
        data = {
            'action_type': 'invalid_action'
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['error'], 'Invalid action_type')

    def test_supplier_not_found(self):
        """Test with non-existent supplier"""
        url = reverse('update-delete-ceo-for-supplier', kwargs={'supplier_id': 99999})
        data = {
            'action_type': 'assign_existing',
            'ceo_id': self.ceo.id
        }
        
        response = self.client.put(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data['error'], 'No supplier found')

if __name__ == '__main__':
    # Run the tests
    import django
    django.setup()
    
    from django.test.utils import get_runner
    from django.conf import settings
    
    TestRunner = get_runner(settings)
    test_runner = TestRunner()
    
    failures = test_runner.run_tests(['test_admin1_update_delete_ceo'])
    
    if failures:
        sys.exit(1)
    else:
        print("All tests passed!") 