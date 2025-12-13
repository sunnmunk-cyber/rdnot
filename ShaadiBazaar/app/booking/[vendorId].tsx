import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  SafeAreaView,
} from "react-native";
import { useRouter, useLocalSearchParams, Stack } from "expo-router";
import { ChevronLeft, Calendar, Users, Package, MessageSquare, Check } from "lucide-react-native";
import Colors from "@/constants/colors";
import Typography from "@/constants/typography";
import { FontWeight } from "@/types/styles";
import { useWeddingStore } from "@/stores/wedding-store";
import Button from "@/components/Button";

export default function BookingScreen() {
  const router = useRouter();
  const { vendorId } = useLocalSearchParams();
  const { vendors } = useWeddingStore();

  const vendor = vendors.find(v => v.id === vendorId);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [guestCount, setGuestCount] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [paymentOption, setPaymentOption] = useState<"full" | "advance">("advance");
  const [advanceAmount, setAdvanceAmount] = useState("25");

  if (!vendor) {
    return (
      <View style={styles.container}>
        <Text>Vendor not found</Text>
      </View>
    );
  }

  const selectedPkg = vendor.packages.find(p => p.id === selectedPackage);

  const handleAddonToggle = (addonId: string) => {
    if (selectedAddons.includes(addonId)) {
      setSelectedAddons(selectedAddons.filter(id => id !== addonId));
    } else {
      setSelectedAddons([...selectedAddons, addonId]);
    }
  };

  const handleSubmitBooking = () => {
    if (!selectedDate || !selectedPackage || !name || !phone || !email) {
      Alert.alert("Missing Information", "Please fill in all required fields");
      return;
    }

    // Navigate to confirmation page with booking details
    router.push({
      pathname: "/booking-confirmation",
      params: {
        vendorName: vendor.name,
        packageName: selectedPkg?.title || "",
        packagePrice: selectedPkg?.price || "",
        date: selectedDate,
        name,
        phone,
        email,
        guestCount,
        paymentOption,
        advanceAmount: paymentOption === "advance" ? advanceAmount : "100",
      },
    } as any);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Vendor</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Vendor Info */}
        <View style={styles.vendorInfo}>
          <Text style={styles.vendorName}>{vendor.name}</Text>
          <Text style={styles.vendorCategory}>{vendor.category}</Text>
          <Text style={styles.vendorPrice}>{vendor.priceRange}</Text>
        </View>

        {/* Event Date */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Calendar size={20} color={Colors.light.primary} />
            <Text style={styles.sectionTitle}>Event Date *</Text>
          </View>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            value={selectedDate}
            onChangeText={setSelectedDate}
            placeholderTextColor={Colors.light.textLight}
          />
        </View>

        {/* Select Package */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Package size={20} color={Colors.light.primary} />
            <Text style={styles.sectionTitle}>Select Package *</Text>
          </View>
          {vendor.packages.map(pkg => (
            <TouchableOpacity
              key={pkg.id}
              style={[
                styles.packageOption,
                selectedPackage === pkg.id && styles.selectedPackage,
              ]}
              onPress={() => setSelectedPackage(pkg.id)}
            >
              <View style={styles.packageHeader}>
                <Text style={styles.packageTitle}>{pkg.title}</Text>
                <Text style={styles.packagePrice}>{pkg.price}</Text>
              </View>
              <View style={styles.packageFeatures}>
                {pkg.features.slice(0, 3).map((feature, index) => (
                  <Text key={index} style={styles.packageFeature}>
                    • {feature}
                  </Text>
                ))}
              </View>
              {selectedPackage === pkg.id && (
                <View style={styles.selectedIndicator}>
                  <Check size={16} color={Colors.light.primary} />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Guest Count */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Users size={20} color={Colors.light.primary} />
            <Text style={styles.sectionTitle}>Number of Guests</Text>
          </View>
          <TextInput
            style={styles.input}
            placeholder="e.g., 200"
            value={guestCount}
            onChangeText={setGuestCount}
            keyboardType="numeric"
            placeholderTextColor={Colors.light.textLight}
          />
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information *</Text>
          <TextInput
            style={styles.input}
            placeholder="Your Name"
            value={name}
            onChangeText={setName}
            placeholderTextColor={Colors.light.textLight}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholderTextColor={Colors.light.textLight}
          />
          <TextInput
            style={styles.input}
            placeholder="Email Address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholderTextColor={Colors.light.textLight}
          />
        </View>

        {/* Special Requests */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MessageSquare size={20} color={Colors.light.primary} />
            <Text style={styles.sectionTitle}>Special Requests</Text>
          </View>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Any special requirements or questions..."
            value={specialRequests}
            onChangeText={setSpecialRequests}
            multiline
            numberOfLines={4}
            placeholderTextColor={Colors.light.textLight}
          />
        </View>

        {/* Payment Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Option *</Text>
          
          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentOption === "advance" && styles.selectedPayment,
            ]}
            onPress={() => setPaymentOption("advance")}
          >
            <View style={styles.paymentHeader}>
              <View style={styles.radioButton}>
                {paymentOption === "advance" && <View style={styles.radioButtonInner} />}
              </View>
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>Pay Advance</Text>
                <Text style={styles.paymentDescription}>
                  Pay {advanceAmount}% now to confirm booking
                </Text>
              </View>
            </View>
            {paymentOption === "advance" && (
              <View style={styles.advanceSlider}>
                <Text style={styles.advanceLabel}>Advance Amount: {advanceAmount}%</Text>
                <View style={styles.advanceOptions}>
                  {["10", "25", "50"].map((amount) => (
                    <TouchableOpacity
                      key={amount}
                      style={[
                        styles.advanceChip,
                        advanceAmount === amount && styles.selectedAdvanceChip,
                      ]}
                      onPress={() => setAdvanceAmount(amount)}
                    >
                      <Text
                        style={[
                          styles.advanceChipText,
                          advanceAmount === amount && styles.selectedAdvanceChipText,
                        ]}
                      >
                        {amount}%
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentOption === "full" && styles.selectedPayment,
            ]}
            onPress={() => setPaymentOption("full")}
          >
            <View style={styles.paymentHeader}>
              <View style={styles.radioButton}>
                {paymentOption === "full" && <View style={styles.radioButtonInner} />}
              </View>
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>Pay Full Amount</Text>
                <Text style={styles.paymentDescription}>
                  Pay complete amount now
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Price Summary */}
        {selectedPkg && (
          <View style={styles.priceSummary}>
            <Text style={styles.summaryTitle}>Booking Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Package</Text>
              <Text style={styles.summaryValue}>{selectedPkg.title}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Price</Text>
              <Text style={styles.summaryValue}>{selectedPkg.price}</Text>
            </View>
            {guestCount && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Guests</Text>
                <Text style={styles.summaryValue}>{guestCount}</Text>
              </View>
            )}
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabelBold}>
                {paymentOption === "advance" ? `Advance Payment (${advanceAmount}%)` : "Total Payment"}
              </Text>
              <Text style={styles.summaryValueBold}>
                {paymentOption === "advance" ? `~${advanceAmount}% of total` : selectedPkg.price}
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Button
          title="Confirm Booking"
          onPress={handleSubmitBooking}
          style={styles.bookButton}
        />
      </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#001F3F",
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600" as FontWeight,
    color: "#FFFFFF",
  },
  content: {
    flex: 1,
  },
  vendorInfo: {
    padding: 20,
    backgroundColor: Colors.light.backgroundAlt,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  vendorName: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: "700" as FontWeight,
    color: Colors.light.text,
    marginBottom: 4,
  },
  vendorCategory: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    marginBottom: 8,
  },
  vendorPrice: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600" as FontWeight,
    color: Colors.light.primary,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  packageOption: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: Colors.light.background,
    position: "relative",
  },
  selectedPackage: {
    borderColor: Colors.light.primary,
    borderWidth: 2,
    backgroundColor: "#FFF5F0",
  },
  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  packageTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
  },
  packagePrice: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "700" as FontWeight,
    color: Colors.light.primary,
  },
  packageFeatures: {
    gap: 4,
  },
  packageFeature: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
  },
  selectedIndicator: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.light.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.light.primary,
  },
  priceSummary: {
    margin: 20,
    padding: 16,
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  summaryTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
  },
  summaryValue: {
    fontSize: Typography.fontSizes.md,
    fontWeight: "600" as FontWeight,
    color: Colors.light.text,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
    backgroundColor: Colors.light.background,
  },
  bookButton: {
    width: "100%",
  },
  paymentOption: {
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  selectedPayment: {
    borderColor: Colors.light.primary,
    backgroundColor: '#FFF5F0',
  },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.light.primary,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
    marginBottom: 4,
  },
  paymentDescription: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
  },
  advanceSlider: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  advanceLabel: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
    marginBottom: 12,
  },
  advanceOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  advanceChip: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  selectedAdvanceChip: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primary,
  },
  advanceChipText: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
  },
  selectedAdvanceChipText: {
    color: '#FFFFFF',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: 12,
  },
  summaryLabelBold: {
    fontSize: Typography.fontSizes.md,
    fontWeight: '700' as FontWeight,
    color: Colors.light.text,
  },
  summaryValueBold: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '700' as FontWeight,
    color: Colors.light.primary,
  },
});
