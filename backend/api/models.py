"""
Database models for the BookLoop marketplace.
Maps directly to the MySQL relational schema (see backend/schema.sql).
"""
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom user — email is the unique login identifier."""
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True)
    location = models.CharField(max_length=120, blank=True)
    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email


class Category(models.Model):
    """Book genres / categories."""
    name = models.CharField(max_length=60, unique=True)
    icon = models.CharField(max_length=10, blank=True)

    class Meta:
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name


class Book(models.Model):
    CONDITION_CHOICES = [("New", "New"), ("Good", "Good"), ("Used", "Used")]
    STATUS_CHOICES = [("Available", "Available"), ("Sold", "Sold")]

    title = models.CharField(max_length=200)
    author = models.CharField(max_length=160)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name="books")
    condition = models.CharField(max_length=10, choices=CONDITION_CHOICES, default="Good")
    price = models.DecimalField(max_digits=8, decimal_places=2)
    description = models.TextField()
    location = models.CharField(max_length=120)
    image = models.ImageField(upload_to="books/")
    contact = models.CharField(max_length=120)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="Available")
    seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name="books")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} — {self.author}"


class Wishlist(models.Model):
    """Many-to-many join table between users and their favourite books."""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="wishlist")
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name="wishlisted_by")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "book")


class BookRequest(models.Model):
    """Buy / contact request between a buyer and a seller (the Orders table)."""
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Accepted", "Accepted"),
        ("Completed", "Completed"),
        ("Declined", "Declined"),
    ]
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name="requests")
    buyer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="purchase_requests")
    seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sale_requests")
    message = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
