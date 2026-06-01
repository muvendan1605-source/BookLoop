"""DRF serializers converting models <-> JSON for the REST API."""
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, Category, Book, Wishlist, BookRequest


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "phone", "location"]

    def to_internal_value(self, data):
        # Create a mutable copy of the input data
        mutable_data = data.copy() if hasattr(data, "copy") else dict(data)
        
        if "username" in mutable_data:
            import re
            username_val = mutable_data["username"]
            if isinstance(username_val, str):
                cleaned = re.sub(r'\s+', '_', username_val.strip())
                cleaned = re.sub(r'[^\w.@+-]', '', cleaned)
                if not cleaned:
                    cleaned = "user"
                
                # Make sure the cleaned username is unique
                original = cleaned
                counter = 1
                while User.objects.filter(username=cleaned).exists():
                    cleaned = f"{original}_{counter}"
                    counter += 1
                
                mutable_data["username"] = cleaned
        
        return super().to_internal_value(mutable_data)

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "phone", "location", "bio", "avatar", "created_at"]
        read_only_fields = ["id", "email", "created_at"]


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "icon"]


class BookSerializer(serializers.ModelSerializer):
    seller_name = serializers.CharField(source="seller.username", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Book
        fields = [
            "id", "title", "author", "category", "category_name", "condition",
            "price", "description", "location", "image", "contact", "status",
            "seller", "seller_name", "created_at",
        ]
        read_only_fields = ["seller", "status", "created_at"]

    def create(self, validated_data):
        validated_data["seller"] = self.context["request"].user
        return super().create(validated_data)


class WishlistSerializer(serializers.ModelSerializer):
    book_detail = BookSerializer(source="book", read_only=True)

    class Meta:
        model = Wishlist
        fields = ["id", "book", "book_detail", "created_at"]


class BookRequestSerializer(serializers.ModelSerializer):
    buyer_name = serializers.CharField(source="buyer.username", read_only=True)
    seller_name = serializers.CharField(source="seller.username", read_only=True)
    book_detail = BookSerializer(source="book", read_only=True)

    class Meta:
        model = BookRequest
        fields = [
            "id", "book", "book_detail", "buyer", "buyer_name", "seller",
            "seller_name", "message", "status", "created_at",
        ]
        read_only_fields = ["buyer", "seller", "status", "created_at"]

    def create(self, validated_data):
        book = validated_data["book"]
        validated_data["buyer"] = self.context["request"].user
        validated_data["seller"] = book.seller
        return super().create(validated_data)
