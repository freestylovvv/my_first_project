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


# ==================== CART (CBV) ====================

class CartView(generics.GenericAPIView):
    def get(self, request, *args, **kwargs):
        session_key = request.session.session_key
        if not session_key:
            request.session.create()
            session_key = request.session.session_key

        cart, _ = Cart.objects.get_or_create(session_key=session_key)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


class CartAddView(generics.GenericAPIView):
    parser_classes = [JSONParser]

    def post(self, request, *args, **kwargs):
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


class CartItemUpdateView(generics.GenericAPIView):
    parser_classes = [JSONParser]

    def put(self, request, item_id, *args, **kwargs):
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


class CartItemRemoveView(generics.GenericAPIView):
    def delete(self, request, item_id, *args, **kwargs):
        try:
            CartItem.objects.get(id=item_id).delete()
        except CartItem.DoesNotExist:
            pass

        session_key = request.session.session_key
        cart = Cart.objects.get(session_key=session_key)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


# ==================== ORDERS ====================

class OrderListView(generics.GenericAPIView):
    serializer_class = OrderSerializer
    queryset = Order.objects.all()

    def get(self, request, *args, **kwargs):
        # Admin: list all orders
        orders = self.get_queryset()
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data)

    def post(self, request, *args, **kwargs):
        data = request.data

        # Get cart
        session_key = request.session.session_key
        if not session_key:
            return Response(
                {'error': 'Session not found'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            cart = Cart.objects.get(session_key=session_key)
        except Cart.DoesNotExist:
            return Response(
                {'error': 'Cart not found'},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not cart.items.exists():
            return Response(
                {'error': 'Cart is empty'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Calculate total
        total_price = sum(item.total_price for item in cart.items.all())

        # Create order
        order = Order.objects.create(
            first_name=data.get('firstName', ''),
            last_name=data.get('lastName', ''),
            email=data.get('email', ''),
            phone=data.get('phone', ''),
            address=data.get('address', ''),
            total_price=total_price,
        )

        # Create order items
        for cart_item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=cart_item.product,
                quantity=cart_item.quantity,
                price=cart_item.product.price,
            )

        # Clear cart
        cart.items.all().delete()

        serializer = OrderSerializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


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
