from django.contrib.auth.models import User, Group
from rest_framework import serializers
from .models import Supplier, StaffProfile, StaffPermission
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer



class CeoUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User 
        fields = ["id","username","password"]
        extra_kwargs = {"password":{"write_only":True}}#It accepts but do not return it no one can read password

    def create(self,validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class SupplierSerializer(serializers.ModelSerializer):
    ceo = CeoUserSerializer(read_only=True)
   
    ceo_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(), 
        source='ceo', 
        write_only=True,
        required=False
    )
    staff_profiles = serializers.SerializerMethodField()

    class Meta:
        model = Supplier
        fields = '__all__'

    def get_staff_profiles(self, obj):
        staff_profiles = StaffProfile.objects.filter(supplier=obj)
        return StaffProfileSerializer(staff_profiles, many=True).data

class StaffPermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = StaffPermission
        fields = ('id', 'permission', 'granted' )

class StaffProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='user',
        write_only=True
    )
    permissions = StaffPermissionSerializer(many=True, read_only=True)
    permissions_list = serializers.ListField(
        child=serializers.ChoiceField(choices=StaffPermission.PERMISSION_CHOICES),
        write_only=True,
        required=False
    )
    supplier_name = serializers.CharField(source='supplier.companyName', read_only=True)
    supplier = serializers.PrimaryKeyRelatedField(
        queryset=Supplier.objects.all(),
        write_only=True,
        required=False,
        allow_null=True,
        default=None
    )
    
    class Meta:
        model = StaffProfile
        fields = ('id', 'user', 'user_id', 'supplier', 'supplier_name', 'role', 'permissions', 'permissions_list', 'created_at')
    
    def create(self, validated_data):
        permissions_data = validated_data.pop('permissions_list', [])
        staff_profile = StaffProfile.objects.create(**validated_data)
        for perm in permissions_data:
            StaffPermission.objects.create(staff_profile=staff_profile, permission=perm)
        return staff_profile






class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        
      
        data['user_id'] = self.user.id
        data['username'] = self.user.username
        data['email'] = self.user.email
        data['first_name'] = self.user.first_name
        data['last_name'] = self.user.last_name
        data['is_staff'] = self.user.is_staff
        data['is_superuser'] = self.user.is_superuser
        data['groups'] = list(self.user.groups.values_list('name', flat=True))
        
        if self.user.groups.filter(name='ceo').exists():
            supplier = Supplier.objects.filter(ceo=self.user).first()
            if supplier:
                data['supplier_id'] = supplier.id
                data['supplier_name'] = supplier.companyName
        
       
        if self.user.groups.filter(name='Staff').exists():
            staff_profile = StaffProfile.objects.filter(user=self.user).first()
            if staff_profile:
                data['staff_profile_id'] = staff_profile.id
                data['supplier_id'] = staff_profile.supplier.id
                data['supplier_name'] = staff_profile.supplier.companyName
                data['role'] = staff_profile.role
                data['permissions'] = list(staff_profile.permissions.filter(granted=True).values_list('permission', flat=True))
            else:
               
                data['supplier_id'] = None
                data['supplier_name'] = None
        return data

    def get_token(self, user):
        token = super().get_token(user)
        
       
        token['user_id'] = user.id
        token['username'] = user.username
        token['email'] = user.email
        token['first_name'] = user.first_name
        token['last_name'] = user.last_name
        token['is_staff'] = user.is_staff
        token['is_superuser'] = user.is_superuser
        token['groups'] = list(user.groups.values_list('name', flat=True))
        
        
        if user.groups.filter(name='ceo').exists():
            supplier = Supplier.objects.filter(ceo=user).first()
            if supplier:
                token['supplier_id'] = supplier.id
                token['supplier_name'] = supplier.companyName
        
        
        if user.groups.filter(name='Staff').exists():
            staff_profile = StaffProfile.objects.filter(user=user).first()
            if staff_profile:
                token['staff_profile_id'] = staff_profile.id
                token['supplier_id'] = staff_profile.supplier.id
                token['supplier_name'] = staff_profile.supplier.companyName
                token['role'] = staff_profile.role
                token['permissions'] = list(staff_profile.permissions.filter(granted=True).values_list('permission', flat=True))
            else:
                token['supplier_id'] = None
                token['supplier_name'] = None
        return token
