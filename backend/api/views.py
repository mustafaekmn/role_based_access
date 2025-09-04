from django.contrib.auth.models import User, Group
from rest_framework import generics, status, viewsets, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from django.db.models import Q
from django.db import transaction
from .serializers import (
    UserSerializer, SupplierSerializer, StaffPermissionSerializer, 
    StaffProfileSerializer, CeoUserSerializer
)
from .models import Supplier, StaffPermission, StaffProfile


class TestAuthView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        groups = list(user.groups.values_list('name', flat=True))
        
        return Response({
            'user_id': user.id,
            'username': user.username,
            'email': user.email,
            'is_staff': user.is_staff,
            'is_superuser': user.is_superuser,
            'groups': groups,
            'has_ceo_group': user.groups.filter(name='ceo').exists(),
            'has_staff_group': user.groups.filter(name='Staff').exists(),
        })

class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer  
    permission_classes = [IsAuthenticated]

class FetchAllStaffForSupplier(APIView):  
    permission_classes = [IsAuthenticated]
    
    def get(self, request, supplier_id):  
        try:
            supplier = Supplier.objects.get(id=supplier_id)
        except Supplier.DoesNotExist:
            return Response({"error": "No matching supplier found"}, 
                status=status.HTTP_404_NOT_FOUND)

        staff_list = StaffProfile.objects.filter(supplier=supplier)  
        serializer = StaffProfileSerializer(staff_list, many=True)
        return Response(serializer.data)    

class StaffProfileCreateView(generics.ListCreateAPIView):
    queryset = StaffProfile.objects.all()
    serializer_class = StaffProfileSerializer
    permission_classes = [IsAuthenticated]


class SupplierDeleteView(APIView):
    permission_classes = [IsAuthenticated]
    
    def delete(self, request, supplier_id):
        try:
            with transaction.atomic():
                supplier = Supplier.objects.get(id=supplier_id)
                current_ceo = supplier.ceo
                staff_profiles = StaffProfile.objects.filter(supplier=supplier)
                for staff_profile in staff_profiles:
                    staff_profile.user.delete()
                
                supplier.delete()
                if current_ceo and Supplier.objects.filter(ceo=current_ceo).count() == 0:
                    ceo_group = Group.objects.get(name='ceo')
                    current_ceo.groups.remove(ceo_group)
            
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Supplier.DoesNotExist:
            return Response({'error': 'Supplier not found'}, 
                          status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': f'Error deleting supplier: {str(e)}'}, 
                          status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SupplierDetailedInfoView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request, supplier_id):
        try:
            supplier = Supplier.objects.get(id=supplier_id)
            staff_profiles = StaffProfile.objects.filter(supplier=supplier)
            staff_serializer = StaffProfileSerializer(staff_profiles, many=True)
            total_staff = staff_profiles.count()
            
            return Response({
                'supplier': SupplierSerializer(supplier).data,
                'staff': staff_serializer.data,
                'statistics': {
                    'total_staff': total_staff
                }
            })
        except Supplier.DoesNotExist:
            return Response({'error': 'Supplier not found'}, 
                          status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': f'Error getting detailed info: {str(e)}'}, 
                          status=status.HTTP_500_INTERNAL_SERVER_ERROR)




class Admin1AddSupplierAndCeo(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        ceo_data=request.data.get("ceo")
        supplier_data=request.data.get("supplier")
        
        if not ceo_data or not supplier_data:
            return Response({'error': "ceo and company info is required."}, status=status.HTTP_400_BAD_REQUEST)

        ceo_serializer = UserSerializer(data=ceo_data)
        if ceo_serializer.is_valid():
            ceo = ceo_serializer.save()  
            ceo_group, _ = Group.objects.get_or_create(name='ceo')
            ceo.groups.add(ceo_group)
            
            supplier_data['ceo_id'] = ceo.id
            supplier_serializer = SupplierSerializer(data=supplier_data)
            
            if supplier_serializer.is_valid():
                supplier = supplier_serializer.save()
                return Response({'message': 'CEO and supplier created successfully',
                    'ceo': {
                        'id': ceo.id,
                        'username': ceo.username,
                        'email': ceo.email
                    },
                    'supplier': SupplierSerializer(supplier).data
                }, status=status.HTTP_201_CREATED)
            else:
                ceo.delete()
                return Response({'error': 'Supplier data is invalid',
                    'details': supplier_serializer.errors
                }, status=status.HTTP_400_BAD_REQUEST)

class Admin1UpdateDeleteCeoForSupplier(APIView):
    permission_classes = [IsAuthenticated]
    def put(self, request, supplier_id):
        try:
            supplier = Supplier.objects.get(id=supplier_id)
        except Supplier.DoesNotExist:
            return Response({"error": "No supplier found"}, status=status.HTTP_404_NOT_FOUND)
        
        action_type = request.data.get('action_type', 'assign_existing') 
        if action_type == 'assign_existing':
            ceo_id = request.data.get('ceo_id')
            if not ceo_id:
                return Response({'error': 'ceo_id is required for assign_existing action'}, 
                              status=status.HTTP_400_BAD_REQUEST)
            try:
                ceo = User.objects.get(id=ceo_id)
                supplier.ceo = ceo  
                supplier.save()
                return Response({
                    'message': 'CEO assigned successfully',
                    'supplier': SupplierSerializer(supplier).data
                }, status=status.HTTP_200_OK)
            except User.DoesNotExist:
                return Response({'error': 'No CEO found'}, status=status.HTTP_404_NOT_FOUND)
        elif action_type == 'create_new':
            ceo_data = request.data.get('ceo_data')
            if not ceo_data:
                return Response({'error': 'ceo_data is required for create_new action'}, 
                              status=status.HTTP_400_BAD_REQUEST)
            user_serializer = UserSerializer(data=ceo_data)
            if user_serializer.is_valid():
                user = user_serializer.save()
                ceo_group, _ = Group.objects.get_or_create(name='ceo')
                user.groups.add(ceo_group)
                
                supplier.ceo = user
                supplier.save()
                return Response({
                    'message': 'New CEO created and assigned successfully',
                    'supplier': SupplierSerializer(supplier).data
                }, status=status.HTTP_201_CREATED)
            else:
                return Response(user_serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        else:
            return Response({'error': 'Invalid action type'}, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, supplier_id):
        try:
            supplier = Supplier.objects.get(id=supplier_id)
            current_ceo = supplier.ceo
            
            if not current_ceo:
                return Response({'error': 'No CEO assigned to this supplier'}, 
                              status=status.HTTP_400_BAD_REQUEST)
            
            supplier.ceo = None
            supplier.save()
            
            if Supplier.objects.filter(ceo=current_ceo).count() == 0:
                ceo_group = Group.objects.get(name="ceo")
                current_ceo.groups.remove(ceo_group)
                return Response({
                    'status': 'CEO removed from supplier and user group updated',
                    'message': 'CEO user no longer has any suppliers and group access removed'
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'status': 'CEO removed from supplier',
                    'message': 'CEO user still has other suppliers'
                }, status=status.HTTP_200_OK)

        except Supplier.DoesNotExist:
            return Response({'error': 'Supplier not found'}, status=status.HTTP_404_NOT_FOUND)
        except Group.DoesNotExist:
            return Response({'error': 'CEO group not found'}, status=status.HTTP_404_NOT_FOUND)

class CeoAddStaffView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not request.user.groups.filter(name='ceo').exists():
            return Response({'error': 'You are not a CEO , not allowed'}, status=status.HTTP_403_FORBIDDEN)
        
        supplier = Supplier.objects.filter(ceo=request.user).first()
        if not supplier:
            return Response({'error': 'No supplier found for this CEO.'}, status=status.HTTP_404_NOT_FOUND)
        
        username = request.data.get('username')
        if username and User.objects.filter(username=username).exists():
            return Response({'error': 'Username already exists.'}, status=status.HTTP_400_BAD_REQUEST)
        
        user_serializer = UserSerializer(data=request.data)
        if not user_serializer.is_valid():
            return Response(user_serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        user = user_serializer.save()
        staff_group, _ = Group.objects.get_or_create(name='Staff')
        user.groups.add(staff_group)
        
        staff_data = {
            'user_id': user.id,
            'role': request.data.get('role', 'Staff'),
            'permissions_list': request.data.get('permissions_list', ['Firma Bilgilerini Görüntüle'])  # Get permissions from request or use default
        }
        
        staff_serializer = StaffProfileSerializer(data=staff_data)
        if staff_serializer.is_valid():
            staff_profile = staff_serializer.save(supplier=supplier)
            return Response({'status': 'Staff created successfully'}, status=status.HTTP_201_CREATED)
        else:
            
            user.delete()
            return Response(staff_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CeoStaffListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.groups.filter(name='ceo').exists():
            return Response({'error': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)
        
        supplier = Supplier.objects.filter(ceo=request.user).first()
        if not supplier:
            return Response({'error': 'No supplier found for this CEO.'}, status=status.HTTP_404_NOT_FOUND)
        
        staff_profiles = StaffProfile.objects.filter(supplier=supplier)
        serializer = StaffProfileSerializer(staff_profiles, many=True)
        return Response(serializer.data)

    def delete(self, request, staff_id=None):
        if not request.user.groups.filter(name='ceo').exists():
            return Response({'error': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)
        
        supplier = Supplier.objects.filter(ceo=request.user).first()
        if not supplier:
            return Response({'error': 'No supplier found for this CEO.'}, status=status.HTTP_404_NOT_FOUND)
        
        try:
            staff_profile = StaffProfile.objects.get(id=staff_id, supplier=supplier)
            user = staff_profile.user
            staff_profile.delete()
            user.delete()  
            return Response({'status': 'Staff deleted'}, status=status.HTTP_204_NO_CONTENT)
        except StaffProfile.DoesNotExist:
            return Response({'error': 'Staff not found or not part of your firm.'}, status=status.HTTP_404_NOT_FOUND)


class StaffPermissionManagementView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, staff_id):
        if not request.user.groups.filter(name='ceo').exists():
            return Response({'error': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)
        
        supplier = Supplier.objects.filter(ceo=request.user).first()
        if not supplier:
            return Response({'error': 'No supplier found for this CEO.'}, status=status.HTTP_404_NOT_FOUND)
        
        try:
            staff_profile = StaffProfile.objects.get(id=staff_id, supplier=supplier)
            permissions = StaffPermission.objects.filter(staff_profile=staff_profile)
            serializer = StaffPermissionSerializer(permissions, many=True)
            return Response(serializer.data)
        except StaffProfile.DoesNotExist:
            return Response({'error': 'Staff not found'}, status=status.HTTP_404_NOT_FOUND)

    def put(self, request, staff_id):
        return self._update_permissions(request, staff_id)

    def patch(self, request, staff_id):
        return self._update_permissions(request, staff_id)

    def _update_permissions(self, request, staff_id):
        if not request.user.groups.filter(name='ceo').exists():
            return Response({'error': 'Not allowed'}, status=status.HTTP_403_FORBIDDEN)
        
        supplier = Supplier.objects.filter(ceo=request.user).first()
        if not supplier:
            return Response({'error': 'No supplier found for this CEO.'}, status=status.HTTP_404_NOT_FOUND)
        
        try:
            staff_profile = StaffProfile.objects.get(id=staff_id, supplier=supplier)
            permissions_data = request.data.get('permissions', [])
            
          
            role = request.data.get('role')
            if role:
                staff_profile.role = role
                staff_profile.save()
            
            
            StaffPermission.objects.filter(staff_profile=staff_profile).delete()
            for perm_data in permissions_data:
                StaffPermission.objects.create(
                    staff_profile=staff_profile,
                    permission=perm_data['permission'],
                    granted=perm_data.get('granted', True),
                )
            permissions = StaffPermission.objects.filter(staff_profile=staff_profile)
            serializer = StaffPermissionSerializer(permissions, many=True)
            return Response(serializer.data)
        except StaffProfile.DoesNotExist:
            return Response({'error': 'Staff not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': f'Error updating permissions: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class StaffOwnPermissionsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get permissions for the currently logged-in staff member"""
        if not request.user.groups.filter(name='Staff').exists():
            return Response({'error': 'Not a staff member'}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            staff_profile = StaffProfile.objects.get(user=request.user)
            permissions = StaffPermission.objects.filter(staff_profile=staff_profile)
            serializer = StaffPermissionSerializer(permissions, many=True)
            return Response(serializer.data)
        except StaffProfile.DoesNotExist:
            return Response({'error': 'Staff profile not found'}, status=status.HTTP_404_NOT_FOUND)

class CeoDeletionView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, ceo_id):
        try:
            ceo_user = User.objects.get(id=ceo_id)
            if not ceo_user.groups.filter(name='ceo').exists():
                return Response({'error': 'User is not a CEO'}, status=status.HTTP_400_BAD_REQUEST)
            suppliers = Supplier.objects.filter(ceo=ceo_user)
            
            staff_profiles = StaffProfile.objects.filter(supplier__in=suppliers)
            suppliers.update(ceo=None)
            ceo_group = Group.objects.get(name='ceo')
            ceo_user.groups.remove(ceo_group)
            ceo_user.delete()
            
            return Response({
                'status': 'CEO deleted successfully',
                'message': 'CEO removed from all suppliers. Staff members and supplier data preserved.',
                'deletion_summary': {
                    'ceo_user': {
                        'id': ceo_user.id,
                        'username': ceo_user.username,
                        'email': ceo_user.email,
                        'first_name': ceo_user.first_name,
                        'last_name': ceo_user.last_name
                    },
                    'affected_suppliers': list(suppliers.values('id', 'companyName')),
                    'affected_staff_count': staff_profiles.count()
                }
            }, status=status.HTTP_200_OK)
                
        except User.DoesNotExist:
            return Response({'error': 'CEO user not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({'error': f'Error deleting CEO: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class CeoUserListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        ceo_group = Group.objects.get(name='ceo')
        users = ceo_group.user_set.all()
        data = [
            {
                'id': user.id, 
                'username': user.username, 
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'supplier_count': Supplier.objects.filter(ceo=user).count()
            }
            for user in users
        ]
        return Response(data)

      
                

