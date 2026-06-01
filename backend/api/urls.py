"""API URL routing — all endpoints are namespaced under /api/."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

router = DefaultRouter()
router.register(r"books", views.BookViewSet, basename="book")
router.register(r"wishlist", views.WishlistViewSet, basename="wishlist")
router.register(r"requests", views.BookRequestViewSet, basename="request")

urlpatterns = [
    # Auth
    path("auth/register/", views.RegisterView.as_view(), name="register"),
    path("auth/login/", views.LoginView.as_view(), name="login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/profile/", views.ProfileView.as_view(), name="profile"),
    path("sms/send/", views.SendOtpView.as_view(), name="sms_send"),
    # Categories
    path("categories/", views.CategoryListView.as_view(), name="categories"),
    # Router (books, wishlist, requests)
    path("", include(router.urls)),
]

# Resulting endpoints:
#   POST   /api/auth/register/
#   POST   /api/auth/login/                     -> { access, refresh }
#   POST   /api/auth/refresh/
#   GET/PUT /api/auth/profile/
#   GET    /api/categories/
#   GET    /api/books/?q=&category=&condition=&location=&max_price=&ordering=
#   POST   /api/books/                          (auth, multipart for image)
#   GET    /api/books/{id}/
#   PUT/PATCH/DELETE /api/books/{id}/           (owner only)
#   GET    /api/books/mine/
#   GET    /api/wishlist/
#   POST   /api/wishlist/toggle/                { book: <id> }
#   GET    /api/requests/?role=buying|selling
#   POST   /api/requests/                       { book, message }
#   PATCH  /api/requests/{id}/status/           { status }
