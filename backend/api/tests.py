from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from django.contrib.auth.models import User, Group
from .models import Supplier, StaffProfile, StaffPermission

class APIFunctionalityTests(APITestCase):
    def setUp(self):
        # Create groups
        self.ceo_group = Group.objects.create(name='ceo')
        self.staff_group = Group.objects.create(name='Staff')
        
        # Create users
        self.ceo = User.objects.create_user(username='ceo', password='pass')
        self.ceo.groups.add(self.ceo_group)
        self.staff = User.objects.create_user(username='staff', password='pass')
        self.staff.groups.add(self.staff_group)
        
        # Create supplier
        self.supplier = Supplier.objects.create(
            companyName='TestCo',
            taxNumber='123',
            companyType='LLC',
            status='Active',
            phone='1234567890',
            email='test@supplier.com',
            address='Test Address',
            employeeCount=10,
            annualCapacity=1000,
            expertiseAreas='Test',
            ceo=self.ceo
        )
        
        # Create staff profile
        self.staff_profile = StaffProfile.objects.create(
            user=self.staff,
            supplier=self.supplier,
            role='Staff'
        )
        
        self.client = APIClient()
        self.client.force_authenticate(user=self.ceo)

    def test_list_suppliers(self):
        url = reverse('supplier-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(len(response.data) > 0)

    def test_create_supplier(self):
        url = reverse('supplier-list')
        data = {
            "companyName": "NewCo",
            "taxNumber": "456",
            "companyType": "AŞ",
            "status": "Active",
            "phone": "9876543210",
            "email": "new@supplier.com",
            "address": "New Address",
            "employeeCount": 20,
            "annualCapacity": 2000,
            "expertiseAreas": "New",
            "ceo_id": self.ceo.id
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_fetch_all_staff_for_supplier(self):
        url = reverse('fetch-staff-for-supplier', args=[self.supplier.id])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(len(response.data) > 0)

    def test_list_create_staff_profile(self):
        url = reverse('staff-list-create')
        # List
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Create - use a different user to avoid duplicate
        new_user = User.objects.create_user(username='new_staff', password='pass')
        data = {
            "user_id": new_user.id,
            "supplier": self.supplier.id,
            "role": "Staff"
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_user_and_staff_separate_calls(self):
        """Test creating user and staff profile with separate API calls"""
        
        # Step 1: Create a new user
        user_url = reverse('user-create')
        user_data = {
            "username": "new_employee",
            "password": "password123",
            "email": "new@employee.com"
        }
        user_response = self.client.post(user_url, user_data)
        self.assertEqual(user_response.status_code, status.HTTP_201_CREATED)
        
        # Extract the user ID from the response
        user_id = user_response.data['id']
        self.assertIsNotNone(user_id)
        
        # Step 2: Create staff profile using the user ID
        staff_url = reverse('staff-list-create')
        staff_data = {
            "user_id": user_id,  # Use the ID from step 1
            "supplier": self.supplier.id,
            "role": "Manager",
            "permissions_list": ["Firma Bilgilerini Görüntüle", "Stok Görüntüle"]
        }
        staff_response = self.client.post(staff_url, staff_data)
        self.assertEqual(staff_response.status_code, status.HTTP_201_CREATED)
        
        # Verify the staff profile was created correctly
        self.assertEqual(staff_response.data['user']['id'], user_id)
        self.assertEqual(staff_response.data['role'], "Manager")
        self.assertEqual(staff_response.data['supplier'], self.supplier.id)

    def test_create_user_only(self):
        """Test creating just a user without staff profile"""
        user_url = reverse('user-create')
        user_data = {
            "username": "standalone_user",
            "password": "password123",
            "email": "standalone@user.com"
        }
        response = self.client.post(user_url, user_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['username'], "standalone_user")
        self.assertIn('id', response.data)

    def test_admin1_add_supplier_and_ceo(self):
        """Test creating CEO and supplier together"""
        url = reverse('add-supplier-ceo')
        data = {
            "ceo": {
                "username": "new_ceo",
                "password": "password123",
                "email": "newceo@company.com"
            },
            "supplier": {
                "companyName": "New Company",
                "email": "company@new.com",
                "address": "456 Business St",
                "phone": "9876543210",
                "employeeCount": 25,
                "annualCapacity": 500000.00,
                "expertiseAreas": "Consulting",
                "companyType": "AŞ",
                "status": "Active",
                "taxNumber": "987654321"
            }
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Verify CEO was created
        self.assertIn('ceo', response.data)
        self.assertEqual(response.data['ceo']['username'], 'new_ceo')
        
        # Verify supplier was created
        self.assertIn('supplier', response.data)
        self.assertEqual(response.data['supplier']['companyName'], 'New Company')
        
        # Verify CEO is assigned to supplier
        self.assertEqual(response.data['supplier']['ceo']['username'], 'new_ceo')
        
        # Verify CEO is in ceo group
        ceo_user = User.objects.get(username='new_ceo')
        self.assertTrue(ceo_user.groups.filter(name='ceo').exists())

    def test_admin1_update_ceo_for_supplier(self):
        """Test updating CEO information for a supplier"""
        url = reverse('update-ceo-for-supplier', args=[self.supplier.id])
        data = {
            "ceo": {
                "username": "updated_ceo",
                "email": "updated@company.com"
            }
        }
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Verify CEO was updated
        self.assertIn('ceo', response.data)
        self.assertEqual(response.data['ceo']['username'], 'updated_ceo')
        self.assertEqual(response.data['ceo']['email'], 'updated@company.com')
        
        # Verify supplier info is included
        self.assertIn('supplier', response.data)
        self.assertEqual(response.data['supplier']['id'], self.supplier.id)
        
        # Verify the database was actually updated
        updated_ceo = User.objects.get(id=self.ceo.id)
        self.assertEqual(updated_ceo.username, 'updated_ceo')
        self.assertEqual(updated_ceo.email, 'updated@company.com')

    def test_user_id_handling(self):
        """Test that user_id is properly converted to user object"""
        # Create a user first
        user = User.objects.create_user(username='test_user', password='pass')
        
        # Create staff profile using user_id
        staff_url = reverse('staff-list-create')
        staff_data = {
            "user_id": user.id,  # Send ID
            "supplier": self.supplier.id,
            "role": "Tester"
        }
        response = self.client.post(staff_url, staff_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Verify the staff profile was created with the correct user
        staff_profile = StaffProfile.objects.get(id=response.data['id'])
        self.assertEqual(staff_profile.user, user)  # Should be the User object, not just ID
        self.assertEqual(staff_profile.user.username, 'test_user')

    def test_create_staff_with_existing_user(self):
        """Test creating staff profile with an existing user"""
        # Create a new user for this test
        new_user = User.objects.create_user(username='existing_user', password='pass')
        staff_url = reverse('staff-list-create')
        staff_data = {
            "user_id": new_user.id,
            "supplier": self.supplier.id,
            "role": "Senior Manager",
            "permissions_list": ["Personel Yönet", "Raporları Görüntüle"]
        }
        response = self.client.post(staff_url, staff_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_grant_permission(self):
        url = reverse('grant-permission', args=[self.staff_profile.id])
        data = {
            "permissions": "Firma Bilgilerini Görüntüle"
        }
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("Permissions granted", response.data["message"])

    def test_permission_choices(self):
        # Check that all permission choices are valid
        for value, label in StaffPermission.PERMISSION_CHOICES:
            perm = StaffPermission.objects.create(
                staff_profile=self.staff_profile,
                permission=value,
                granted=True
            )
            self.assertEqual(perm.permission, value)
