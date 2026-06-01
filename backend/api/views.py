"""
API views — Django REST Framework.

Implements authentication, profile, book CRUD + search/filter,
wishlist and buy-request endpoints.
"""
import json
import urllib.error
import urllib.request

from django.conf import settings
from django.core.mail import send_mail
from django.db.models import Q
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import Book, BookRequest, Category, User, Wishlist
from .serializers import (
    BookRequestSerializer, BookSerializer, CategorySerializer,
    RegisterSerializer, UserSerializer, WishlistSerializer,
)


# ---- Auth -----------------------------------------------------------------
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class SendOtpView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        code = request.data.get("code")
        email = request.data.get("email")
        numbers = request.data.get("numbers")
        
        if not code:
            return Response({"detail": "Missing verification code."}, status=status.HTTP_400_BAD_REQUEST)
            
        email_sent = False
        email_error = None
        
        # 1. Send Email OTP (100% Free & Highly Reliable)
        if email:
            try:
                subject = f"Your BookLoop Verification Code: {code}"
                message = f"Hello,\n\nThank you for registering on BookLoop! Your verification code is: {code}\n\nHappy Reading,\nThe BookLoop Team"
                html_content = f"""
                <div style="font-family: 'Segoe UI', Helvetica, Arial, sans-serif; max-width: 480px; margin: 20px auto; padding: 32px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <span style="font-size: 32px; font-weight: 800; color: #4f46e5; letter-spacing: -0.5px;">BookLoop</span>
                    </div>
                    <h3 style="font-size: 20px; font-weight: 700; color: #1f2937; margin: 0 0 12px 0;">Verify your email</h3>
                    <p style="font-size: 15px; color: #4b5563; line-height: 1.6; margin: 0 0 24px 0;">
                        Thank you for joining BookLoop! Use the 4-digit verification code below to complete your registration:
                    </p>
                    <div style="background-color: #eef2ff; border: 1px solid #c7d2fe; border-radius: 12px; text-align: center; padding: 18px; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #3730a3; margin-bottom: 24px;">
                        {code}
                    </div>
                    <p style="font-size: 13px; color: #9ca3af; line-height: 1.5; margin: 0 0 16px 0; text-align: center;">
                        This code is valid for 10 minutes. If you did not request this verification, you can safely ignore this email.
                    </p>
                    <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
                    <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">
                        Sustainable reading for everyone.
                    </p>
                </div>
                """
                send_mail(
                    subject,
                    message,
                    settings.DEFAULT_FROM_EMAIL or "noreply@bookloop.com",
                    [email],
                    fail_silently=False,
                    html_message=html_content
                )
                email_sent = True
            except Exception as e:
                email_error = str(e)

        # 2. Try sending SMS as secondary channel (if possible)
        sms_sent = False
        sms_error = None
        if numbers and settings.FAST2SMS_API_KEY:
            payload = {
                "variables_values": code,
                "route": "otp",
                "numbers": numbers,
            }
            body = json.dumps(payload).encode("utf-8")
            req = urllib.request.Request(
                "https://www.fast2sms.com/dev/bulkV2",
                data=body,
                headers={
                    "authorization": settings.FAST2SMS_API_KEY,
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=8) as resp:
                    resp_body = resp.read()
                    data = json.loads(resp_body.decode("utf-8"))
                if data.get("return"):
                    sms_sent = True
            except Exception as err:
                sms_error = str(err)

        # Return status
        if email_sent:
            return Response({
                "return": True,
                "email_sent": True,
                "sms_sent": sms_sent,
                "message": "OTP verification email sent successfully!"
            }, status=status.HTTP_200_OK)
        elif sms_sent:
            return Response({
                "return": True,
                "email_sent": False,
                "sms_sent": True,
                "message": "OTP verification SMS sent successfully!"
            }, status=status.HTTP_200_OK)
        else:
            detail = "Could not deliver verification code."
            if email_error:
                detail += f" Email Error: {email_error}."
            if sms_error:
                detail += f" SMS Error: {sms_error}."
            return Response({
                "return": False,
                "detail": detail
            }, status=status.HTTP_400_BAD_REQUEST)


class LoginView(TokenObtainPairView):
    """POST email + password -> JWT access/refresh tokens."""
    permission_classes = [permissions.AllowAny]


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


# ---- Permissions ----------------------------------------------------------
class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.seller == request.user


# ---- Books (CRUD + search + filters) --------------------------------------
class BookViewSet(viewsets.ModelViewSet):
    serializer_class = BookSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def get_queryset(self):
        qs = Book.objects.select_related("seller", "category").all()
        p = self.request.query_params

        if search := p.get("q"):
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(author__icontains=search)
                | Q(category__name__icontains=search)
            )
        if category := p.get("category"):
            qs = qs.filter(category__name__iexact=category)
        if condition := p.get("condition"):
            qs = qs.filter(condition=condition)
        if location := p.get("location"):
            qs = qs.filter(location__iexact=location)
        if max_price := p.get("max_price"):
            qs = qs.filter(price__lte=max_price)
        if p.get("mine") and self.request.user.is_authenticated:
            qs = qs.filter(seller=self.request.user)

        ordering = p.get("ordering", "-created_at")
        return qs.order_by(ordering)

    @action(detail=False, methods=["get"])
    def mine(self, request):
        qs = Book.objects.filter(seller=request.user)
        return Response(BookSerializer(qs, many=True).data)


# ---- Wishlist -------------------------------------------------------------
class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["post"])
    def toggle(self, request):
        book_id = request.data.get("book")
        item = Wishlist.objects.filter(user=request.user, book_id=book_id).first()
        if item:
            item.delete()
            return Response({"in_wishlist": False})
        Wishlist.objects.create(user=request.user, book_id=book_id)
        return Response({"in_wishlist": True})


# ---- Buy / contact requests (Orders) --------------------------------------
class BookRequestViewSet(viewsets.ModelViewSet):
    serializer_class = BookRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        role = self.request.query_params.get("role")
        if role == "selling":
            return BookRequest.objects.filter(seller=user)
        if role == "buying":
            return BookRequest.objects.filter(buyer=user)
        return BookRequest.objects.filter(Q(buyer=user) | Q(seller=user))

    def perform_create(self, serializer):
        req = serializer.save()
        # Send email to the seller
        try:
            subject = f"New Buy Request for your book: {req.book.title}"
            message = f"Hello {req.seller.username},\n\n{req.buyer.username} has sent a request to buy your book '{req.book.title}'.\n\nMessage from buyer:\n\"{req.message}\"\n\nLog in to BookLoop to respond to this request!\n\nBest,\nThe BookLoop Team"
            html_message = f"""
            <div style="font-family: 'Segoe UI', Helvetica, Arial, sans-serif; max-width: 500px; margin: 20px auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
                <div style="text-align: center; margin-bottom: 20px;">
                    <span style="font-size: 24px; font-weight: 800; color: #4f46e5; letter-spacing: -0.5px;">BookLoop</span>
                </div>
                <h3 style="font-size: 18px; font-weight: 700; color: #1f2937; margin: 0 0 12px 0;">New Buy Request! 📨</h3>
                <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 16px 0;">
                    Hello <strong>{req.seller.username}</strong>,
                </p>
                <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 16px 0;">
                    <strong>{req.buyer.username}</strong> wants to buy your book <strong>{req.book.title}</strong>.
                </p>
                <div style="background-color: #f8fafc; border-left: 4px solid #4f46e5; border-radius: 4px; padding: 12px 16px; font-size: 14px; font-style: italic; color: #374151; margin: 16px 0;">
                    "{req.message}"
                </div>
                <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 20px 0;">
                    You can accept, decline or manage this request from your dashboard.
                </p>
                <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 20px 0;" />
                <p style="font-size: 11px; color: #9ca3af; text-align: center; margin: 0;">
                    Sustainable reading for everyone.
                </p>
            </div>
            """
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL or "noreply@bookloop.com",
                [req.seller.email],
                fail_silently=True,
                html_message=html_message
            )
        except Exception:
            pass

    @action(detail=True, methods=["patch"])
    def status(self, request, pk=None):
        req = self.get_object()
        if req.seller != request.user:
            return Response({"detail": "Not allowed."}, status=403)
        
        new_status = request.data.get("status")
        old_status = req.status
        req.status = new_status
        req.save()
        
        if new_status == "Completed":
            req.book.status = "Sold"
            req.book.save()
            
        # Send email to buyer if status changed to Accepted or Declined
        if new_status in ["Accepted", "Declined"] and new_status != old_status:
            try:
                subject = f"Your buy request for '{req.book.title}' has been {new_status.lower()}"
                if new_status == "Accepted":
                    message = f"Hello {req.buyer.username},\n\nGood news! {req.seller.username} has accepted your request to buy '{req.book.title}'.\n\nYou can now contact the seller at: {req.book.contact}\n\nBest,\nThe BookLoop Team"
                    html_message = f"""
                    <div style="font-family: 'Segoe UI', Helvetica, Arial, sans-serif; max-width: 500px; margin: 20px auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
                        <div style="text-align: center; margin-bottom: 20px;">
                            <span style="font-size: 24px; font-weight: 800; color: #4f46e5; letter-spacing: -0.5px;">BookLoop</span>
                        </div>
                        <h3 style="font-size: 18px; font-weight: 700; color: #10b981; margin: 0 0 12px 0;">Request Accepted! 🎉</h3>
                        <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 16px 0;">
                            Hello <strong>{req.buyer.username}</strong>,
                        </p>
                        <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 16px 0;">
                            Great news! <strong>{req.seller.username}</strong> has accepted your request to buy <strong>{req.book.title}</strong>.
                        </p>
                        <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 8px 0;">
                            Here are the contact details to coordinate the exchange:
                        </p>
                        <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; font-size: 14px; color: #166534; margin: 16px 0; line-height: 1.6;">
                            <div style="margin-bottom: 8px;"><strong>📞 Contact:</strong> {req.book.contact}</div>
                            <div><strong>📍 Location:</strong> {req.book.location}</div>
                        </div>
                        <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 20px 0;" />
                        <p style="font-size: 11px; color: #9ca3af; text-align: center; margin: 0;">
                            Sustainable reading for everyone.
                        </p>
                    </div>
                    """
                else:  # Declined
                    message = f"Hello {req.buyer.username},\n\nWe wanted to let you know that {req.seller.username} has declined your request to buy '{req.book.title}'.\n\nBrowse other books on BookLoop!\n\nBest,\nThe BookLoop Team"
                    html_message = f"""
                    <div style="font-family: 'Segoe UI', Helvetica, Arial, sans-serif; max-width: 500px; margin: 20px auto; padding: 28px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
                        <div style="text-align: center; margin-bottom: 20px;">
                            <span style="font-size: 24px; font-weight: 800; color: #4f46e5; letter-spacing: -0.5px;">BookLoop</span>
                        </div>
                        <h3 style="font-size: 18px; font-weight: 700; color: #ef4444; margin: 0 0 12px 0;">Request Update 📨</h3>
                        <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 16px 0;">
                            Hello <strong>{req.buyer.username}</strong>,
                        </p>
                        <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 16px 0;">
                            We wanted to let you know that <strong>{req.seller.username}</strong> has declined your request to buy <strong>{req.book.title}</strong>.
                        </p>
                        <p style="font-size: 14px; color: #4b5563; line-height: 1.5; margin: 0 0 20px 0;">
                            Don't worry! There are plenty of other books available on the marketplace. Keep looking!
                        </p>
                        <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 20px 0;" />
                        <p style="font-size: 11px; color: #9ca3af; text-align: center; margin: 0;">
                            Sustainable reading for everyone.
                        </p>
                    </div>
                    """
                
                send_mail(
                    subject,
                    message,
                    settings.DEFAULT_FROM_EMAIL or "noreply@bookloop.com",
                    [req.buyer.email],
                    fail_silently=True,
                    html_message=html_message
                )
            except Exception:
                pass

        return Response(BookRequestSerializer(req).data)


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
