import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import paymentService, { ShippingAddress, PaymentMethod } from '../services/payment';
import { useQueryClient } from '@tanstack/react-query';
import RazorpayCheckout from 'react-native-razorpay';

type PaymentType = 'card' | 'upi' | 'wallet' | 'cod';

export default function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const queryClient = useQueryClient();
  
  const { items = [], subtotal = 0, shipping = 0, total = 0 } = route.params || {};

  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<ShippingAddress | null>(null);
  const [paymentType, setPaymentType] = useState<PaymentType>('cod');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [showAddAddress, setShowAddAddress] = useState(false);

  // New address form
  const [newAddress, setNewAddress] = useState<Partial<ShippingAddress>>({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    const addrs = await paymentService.getAddresses();
    setAddresses(addrs);
    const defaultAddr = addrs.find(a => a.isDefault) || addrs[0];
    if (defaultAddr) setSelectedAddress(defaultAddr);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsApplyingCoupon(true);
    const result = await paymentService.validateCoupon(couponCode, subtotal);
    setIsApplyingCoupon(false);
    
    if (result.valid) {
      setDiscount(result.discount);
      setCouponMessage(`Coupon applied! You save ₹${result.discount}`);
    } else {
      setDiscount(0);
      setCouponMessage(result.message || 'Invalid coupon');
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.fullName || !newAddress.phone || !newAddress.addressLine1 || 
        !newAddress.city || !newAddress.state || !newAddress.postalCode) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    const added = await paymentService.addAddress(newAddress as Omit<ShippingAddress, 'id'>);
    if (added) {
      setAddresses([...addresses, added]);
      setSelectedAddress(added);
      setShowAddAddress(false);
      setNewAddress({
        fullName: '', phone: '', addressLine1: '', addressLine2: '',
        city: '', state: '', postalCode: '', country: 'India',
      });
    } else {
      Alert.alert('Error', 'Failed to add address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      Alert.alert('Error', 'Please select a delivery address');
      return;
    }

    setIsLoading(true);
    const result = await paymentService.createOrder({
      items: items.map((item: any) => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        variant: item.size,
      })),
      shippingAddressId: selectedAddress.id!,
      paymentType,
      couponCode: discount > 0 ? couponCode : undefined,
    });

    if (result.error) {
       setIsLoading(false);
       Alert.alert('Error', result.error);
       return;
    }

    // Handle Razorpay
    if (result.razorpayConfig) {
      const config = result.razorpayConfig;
      const options = {
        description: 'LifeShare Order',
        image: 'https://via.placeholder.com/150', // Replace with your app logo URL
        currency: config.currency,
        key: config.key,
        amount: config.amount,
        name: 'LifeShare',
        order_id: config.razorpayOrderId,
        theme: { color: colors.primary }
      };

      RazorpayCheckout.open(options).then(async (data: any) => {
        // Payment Success -> Verify
        const verifyResult = await paymentService.verifyPayment({
          ...data,
          items: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            variant: item.size,
          })),
          shippingAddressId: selectedAddress.id!,
          couponCode: discount > 0 ? couponCode : undefined,
        });

        setIsLoading(false);
        if (verifyResult.success && verifyResult.order) {
           queryClient.invalidateQueries({ queryKey: ['cart'] });
           navigation.replace('OrderConfirmation', { order: verifyResult.order });
        } else {
           Alert.alert('Error', verifyResult.error || 'Payment verification failed');
        }
      }).catch((error: any) => {
        setIsLoading(false);
        // Error code 0: Payment cancelled by user
        if (error.code && error.code !== 0) {
           Alert.alert('Error', `Payment failed: ${error.description}`);
        }
      });
      return;
    }

    // Handle Normal COD Order
    setIsLoading(false);
    if (result.success && result.order) {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      navigation.replace('OrderConfirmation', { order: result.order });
    }
  };

  const finalTotal = Math.max(0, total - discount);

  const paymentOptions: { type: PaymentType; label: string; icon: string }[] = [
    { type: 'cod', label: 'Cash on Delivery', icon: 'cash-outline' },
    { type: 'upi', label: 'UPI', icon: 'phone-portrait-outline' },
    { type: 'card', label: 'Credit/Debit Card', icon: 'card-outline' },
    { type: 'wallet', label: 'Wallet', icon: 'wallet-outline' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Checkout</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <TouchableOpacity onPress={() => setShowAddAddress(!showAddAddress)}>
              <Text style={styles.addBtn}>{showAddAddress ? 'Cancel' : '+ Add New'}</Text>
            </TouchableOpacity>
          </View>

          {showAddAddress ? (
            <View style={styles.addressForm}>
              <TextInput
                style={styles.input}
                placeholder="Full Name *"
                placeholderTextColor={colors.textMuted}
                value={newAddress.fullName}
                onChangeText={(t) => setNewAddress({ ...newAddress, fullName: t })}
              />
              <TextInput
                style={styles.input}
                placeholder="Phone Number *"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
                value={newAddress.phone}
                onChangeText={(t) => setNewAddress({ ...newAddress, phone: t })}
              />
              <TextInput
                style={styles.input}
                placeholder="Address Line 1 *"
                placeholderTextColor={colors.textMuted}
                value={newAddress.addressLine1}
                onChangeText={(t) => setNewAddress({ ...newAddress, addressLine1: t })}
              />
              <TextInput
                style={styles.input}
                placeholder="Address Line 2"
                placeholderTextColor={colors.textMuted}
                value={newAddress.addressLine2}
                onChangeText={(t) => setNewAddress({ ...newAddress, addressLine2: t })}
              />
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, { flex: 1, marginRight: 8 }]}
                  placeholder="City *"
                  placeholderTextColor={colors.textMuted}
                  value={newAddress.city}
                  onChangeText={(t) => setNewAddress({ ...newAddress, city: t })}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="State *"
                  placeholderTextColor={colors.textMuted}
                  value={newAddress.state}
                  onChangeText={(t) => setNewAddress({ ...newAddress, state: t })}
                />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Postal Code *"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                value={newAddress.postalCode}
                onChangeText={(t) => setNewAddress({ ...newAddress, postalCode: t })}
              />
              <TouchableOpacity style={styles.saveAddressBtn} onPress={handleAddAddress}>
                <Text style={styles.saveAddressBtnText}>Save Address</Text>
              </TouchableOpacity>
            </View>
          ) : (
            addresses.map((addr) => (
              <TouchableOpacity
                key={addr.id}
                style={[styles.addressCard, selectedAddress?.id === addr.id && styles.selectedCard]}
                onPress={() => setSelectedAddress(addr)}
              >
                <View style={styles.radioOuter}>
                  {selectedAddress?.id === addr.id && <View style={styles.radioInner} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addressName}>{addr.fullName}</Text>
                  <Text style={styles.addressText}>
                    {addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                  </Text>
                  <Text style={styles.addressText}>
                    {addr.city}, {addr.state} - {addr.postalCode}
                  </Text>
                  <Text style={styles.addressPhone}>{addr.phone}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}

          {addresses.length === 0 && !showAddAddress && (
            <Text style={styles.noAddress}>No saved addresses. Add one to continue.</Text>
          )}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          {paymentOptions.map((opt) => (
            <TouchableOpacity
              key={opt.type}
              style={[styles.paymentOption, paymentType === opt.type && styles.selectedPayment]}
              onPress={() => setPaymentType(opt.type)}
            >
              <View style={styles.radioOuter}>
                {paymentType === opt.type && <View style={styles.radioInner} />}
              </View>
              <Ionicons name={opt.icon as any} size={22} color={colors.text} style={{ marginRight: 12 }} />
              <Text style={styles.paymentLabel}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Coupon */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Apply Coupon</Text>
          <View style={styles.couponRow}>
            <TextInput
              style={styles.couponInput}
              placeholder="Enter coupon code"
              placeholderTextColor={colors.textMuted}
              value={couponCode}
              onChangeText={setCouponCode}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={styles.applyBtn}
              onPress={handleApplyCoupon}
              disabled={isApplyingCoupon}
            >
              {isApplyingCoupon ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={styles.applyBtnText}>Apply</Text>
              )}
            </TouchableOpacity>
          </View>
          {couponMessage ? (
            <Text style={[styles.couponMessage, { color: discount > 0 ? colors.success : colors.error }]}>
              {couponMessage}
            </Text>
          ) : null}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal ({items.length} items)</Text>
            <Text style={styles.summaryValue}>₹{subtotal}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={styles.summaryValue}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</Text>
          </View>
          {discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.success }]}>Discount</Text>
              <Text style={[styles.summaryValue, { color: colors.success }]}>-₹{discount}</Text>
            </View>
          )}
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{finalTotal}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Place Order Button */}
      <View style={styles.footer}>
        <View style={styles.footerTotal}>
          <Text style={styles.footerTotalLabel}>Total</Text>
          <Text style={styles.footerTotalValue}>₹{finalTotal}</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeOrderBtn, isLoading && styles.disabledBtn]}
          onPress={handlePlaceOrder}
          disabled={isLoading || !selectedAddress}
        >
          {isLoading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.placeOrderText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.text },
  content: { flex: 1 },
  section: { backgroundColor: colors.card, padding: 16, marginBottom: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: 12 },
  addBtn: { color: colors.primary, fontWeight: '600' },
  addressCard: {
    flexDirection: 'row', padding: 12, borderRadius: 8, borderWidth: 1,
    borderColor: colors.border, marginBottom: 8,
  },
  selectedCard: { borderColor: colors.primary, backgroundColor: colors.primary + '10' },
  radioOuter: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.primary,
    marginRight: 12, justifyContent: 'center', alignItems: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  addressName: { fontWeight: '600', color: colors.text, marginBottom: 4 },
  addressText: { color: colors.textSecondary, fontSize: 13 },
  addressPhone: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  noAddress: { color: colors.textMuted, textAlign: 'center', padding: 20 },
  addressForm: { marginTop: 8 },
  input: {
    backgroundColor: colors.surface, borderRadius: 8, padding: 12, marginBottom: 12,
    color: colors.text, borderWidth: 1, borderColor: colors.border,
  },
  row: { flexDirection: 'row' },
  saveAddressBtn: { backgroundColor: colors.primary, padding: 14, borderRadius: 8, alignItems: 'center' },
  saveAddressBtnText: { color: colors.white, fontWeight: '600' },
  paymentOption: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 8,
    borderWidth: 1, borderColor: colors.border, marginBottom: 8,
  },
  selectedPayment: { borderColor: colors.primary, backgroundColor: colors.primary + '10' },
  paymentLabel: { color: colors.text, fontSize: 15 },
  couponRow: { flexDirection: 'row', alignItems: 'center' },
  couponInput: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 8, padding: 12,
    color: colors.text, borderWidth: 1, borderColor: colors.border, marginRight: 8,
  },
  applyBtn: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  applyBtnText: { color: colors.white, fontWeight: '600' },
  couponMessage: { marginTop: 8, fontSize: 13 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { color: colors.textSecondary },
  summaryValue: { color: colors.text, fontWeight: '500' },
  totalRow: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, marginTop: 8 },
  totalLabel: { fontSize: 16, fontWeight: '600', color: colors.text },
  totalValue: { fontSize: 18, fontWeight: 'bold', color: colors.primary },
  footer: {
    flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: colors.card,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  footerTotal: { flex: 1 },
  footerTotalLabel: { color: colors.textMuted, fontSize: 12 },
  footerTotalValue: { fontSize: 20, fontWeight: 'bold', color: colors.text },
  placeOrderBtn: { backgroundColor: colors.primary, paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12 },
  disabledBtn: { opacity: 0.6 },
  placeOrderText: { color: colors.white, fontSize: 16, fontWeight: '600' },
});
