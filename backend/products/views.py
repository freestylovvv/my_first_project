from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import JSONParser
from .models import Category, Product, ProductImage, Cart, CartItem, Order, OrderItem
from .serializers import (
    CategorySerializer, ProductSerializer, CartSerializer,
    CartItemSerializer, OrderSerializer,
)
from django.db.models import Q


# ==================== CATEGORIES ====================

class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer
    queryset = Category.objects.filter(is_active=True)


class CategoryDetailView(generics.RetrieveAPIView):
    queryset = Category.objects.filter(is_active=True)
    lookup_field = 'slug'
    serializer_class = CategorySerializer


# ==================== PRODUCTS ====================

class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True)
        category = self.request.query_params.get('category', None)
        search = self.request.query_params.get('search', None)
        min_price = self.request.query_params.get('min_price', None)
        max_price = self.request.query_params.get('max_price', None)

        if category:
            queryset = queryset.filter(category__slug=category)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        return queryset


class FeaturedProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    queryset = Product.objects.filter(is_active=True, is_featured=True)


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True)
    lookup_field = 'slug'
    serializer_class = ProductSerializer


# ==================== CART ====================

@api_view(['GET'])
def get_cart(request):
    session_key = request.session.session_key
    if not session_key:
        request.session.create()
        session_key = request.session.session_key

    cart, _ = Cart.objects.get_or_create(session_key=session_key)
    serializer = CartSerializer(cart)
    return Response(serializer.data)


@api_view(['POST'])
@parser_classes([JSONParser])
def add_to_cart(request):
    product_id = request.data.get('product_id')
    quantity = int(request.data.get('quantity', 1))

    if not product_id:
        return Response(
            {'error': 'product_id required'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        product = Product.objects.get(id=product_id, is_active=True)
    except Product.DoesNotExist:
        return Response(
            {'error': 'Product not found'},
            status=status.HTTP_404_NOT_FOUND,
        )

    session_key = request.session.session_key
    if not session_key:
        request.session.create()
        session_key = request.session.session_key

    cart, _ = Cart.objects.get_or_create(session_key=session_key)

    cart_item, created = CartItem.objects.get_or_create(
        cart=cart,
        product=product,
    )

    if not created:
        cart_item.quantity += quantity
    else:
        cart_item.quantity = quantity

    cart_item.save()
    serializer = CartSerializer(cart)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['PUT'])
@parser_classes([JSONParser])
def update_cart_item(request, item_id):
    try:
        cart_item = CartItem.objects.get(id=item_id)
    except CartItem.DoesNotExist:
        return Response(
            {'error': 'Item not found'},
            status=status.HTTP_404_NOT_FOUND,
        )

    quantity = request.data.get('quantity')
    if quantity:
        cart_item.quantity = int(quantity)
        cart_item.save()

    session_key = request.session.session_key
    cart = Cart.objects.get(session_key=session_key)
    serializer = CartSerializer(cart)
    return Response(serializer.data)


@api_view(['DELETE'])
def remove_from_cart(request, item_id):
    try:
        CartItem.objects.get(id=item_id).delete()
    except CartItem.DoesNotExist:
        pass

    session_key = request.session.session_key
    cart = Cart.objects.get(session_key=session_key)
    serializer = CartSerializer(cart)
    return Response(serializer.data)


# ==================== ORDERS ====================

class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    queryset = Order.objects.all()


class OrderDetailView(generics.RetrieveAPIView):
    queryset = Order.objects.all()
    lookup_field = 'pk'
    serializer_class = OrderSerializer


class OrderStatusView(generics.UpdateAPIView):
    queryset = Order.objects.all()
    lookup_field = 'pk'

    def update(self, request, *args, **kwargs):
        order = self.get_object()
        order.status = request.data.get('status', order.status)
        order.save()
        serializer = self.get_serializer(order)
        return Response(serializer.data)
