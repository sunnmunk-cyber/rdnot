import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { X, Calendar, Users, DollarSign, MessageSquare } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Typography from '@/constants/typography';
import Button from '@/components/Button';
import { FontWeight } from '@/types/styles';

interface RequestQuoteModalProps {
  visible: boolean;
  onClose: () => void;
  vendorName: string;
  vendorId: string;
  onSubmit: (quoteData: QuoteRequest) => Promise<void>;
}

export interface QuoteRequest {
  vendorId: string;
  weddingDate: string;
  guestCount: string;
  budgetRange: string;
  message: string;
  userEmail: string;
  userPhone: string;
  userName: string;
}

export default function RequestQuoteModal({
  visible,
  onClose,
  vendorName,
  vendorId,
  onSubmit,
}: RequestQuoteModalProps) {
  const [formData, setFormData] = useState<QuoteRequest>({
    vendorId,
    weddingDate: '',
    guestCount: '',
    budgetRange: '',
    message: '',
    userEmail: '',
    userPhone: '',
    userName: '',
  });
  const [loading, setLoading] = useState(false);

  const budgetRanges = [
    'Under $1,000',
    '$1,000 - $2,500',
    '$2,500 - $5,000',
    '$5,000 - $10,000',
    '$10,000+',
    'Not sure yet',
  ];

  const handleSubmit = async () => {
    // Validation
    if (!formData.userName.trim()) {
      Alert.alert('Required', 'Please enter your name');
      return;
    }
    if (!formData.userEmail.trim()) {
      Alert.alert('Required', 'Please enter your email');
      return;
    }
    if (!formData.weddingDate.trim()) {
      Alert.alert('Required', 'Please enter your wedding date');
      return;
    }
    if (!formData.budgetRange) {
      Alert.alert('Required', 'Please select a budget range');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
      Alert.alert(
        'Quote Request Sent!',
        `Your inquiry has been sent to ${vendorName}. They will respond within 24-48 hours.`,
        [{ text: 'OK', onPress: handleClose }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send quote request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      vendorId,
      weddingDate: '',
      guestCount: '',
      budgetRange: '',
      message: '',
      userEmail: '',
      userPhone: '',
      userName: '',
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Request Quote</Text>
                <Text style={styles.modalSubtitle}>from {vendorName}</Text>
              </View>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <X size={24} color={Colors.light.text} strokeWidth={1.5} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.formContainer}
              showsVerticalScrollIndicator={false}
            >
              {/* Info Banner */}
              <View style={styles.infoBanner}>
                <Text style={styles.infoBannerText}>
                  💡 Your contact info will be shared with the vendor so they can respond to your inquiry.
                </Text>
              </View>

              {/* Your Information */}
              <Text style={styles.sectionTitle}>Your Information</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Your Name *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor={Colors.light.textLight}
                  value={formData.userName}
                  onChangeText={(text) => setFormData({ ...formData, userName: text })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="your.email@example.com"
                  placeholderTextColor={Colors.light.textLight}
                  value={formData.userEmail}
                  onChangeText={(text) => setFormData({ ...formData, userEmail: text })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone (Optional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="(555) 123-4567"
                  placeholderTextColor={Colors.light.textLight}
                  value={formData.userPhone}
                  onChangeText={(text) => setFormData({ ...formData, userPhone: text })}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Wedding Details */}
              <Text style={styles.sectionTitle}>Wedding Details</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Wedding Date *</Text>
                <View style={styles.inputWithIcon}>
                  <Calendar size={20} color={Colors.light.textLight} strokeWidth={1.5} />
                  <TextInput
                    style={styles.inputWithIconText}
                    placeholder="MM/DD/YYYY or 'Not set yet'"
                    placeholderTextColor={Colors.light.textLight}
                    value={formData.weddingDate}
                    onChangeText={(text) => setFormData({ ...formData, weddingDate: text })}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Guest Count (Optional)</Text>
                <View style={styles.inputWithIcon}>
                  <Users size={20} color={Colors.light.textLight} strokeWidth={1.5} />
                  <TextInput
                    style={styles.inputWithIconText}
                    placeholder="Approximate number of guests"
                    placeholderTextColor={Colors.light.textLight}
                    value={formData.guestCount}
                    onChangeText={(text) => setFormData({ ...formData, guestCount: text })}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Budget Range *</Text>
                <View style={styles.budgetOptions}>
                  {budgetRanges.map((range) => (
                    <TouchableOpacity
                      key={range}
                      style={[
                        styles.budgetOption,
                        formData.budgetRange === range && styles.budgetOptionSelected,
                      ]}
                      onPress={() => setFormData({ ...formData, budgetRange: range })}
                    >
                      <Text
                        style={[
                          styles.budgetOptionText,
                          formData.budgetRange === range && styles.budgetOptionTextSelected,
                        ]}
                      >
                        {range}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Message (Optional)</Text>
                <View style={styles.inputWithIcon}>
                  <MessageSquare size={20} color={Colors.light.textLight} strokeWidth={1.5} />
                  <TextInput
                    style={[styles.inputWithIconText, styles.textArea]}
                    placeholder="Tell the vendor about your wedding vision, specific requirements, or questions..."
                    placeholderTextColor={Colors.light.textLight}
                    value={formData.message}
                    onChangeText={(text) => setFormData({ ...formData, message: text })}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>
              </View>

              <View style={styles.bottomSpacing} />
            </ScrollView>

            {/* Footer */}
            <View style={styles.modalFooter}>
              <Button
                title={loading ? 'Sending...' : 'Send Quote Request'}
                onPress={handleSubmit}
                disabled={loading}
                style={styles.submitButton}
              />
              <TouchableOpacity onPress={handleClose} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.light.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  modalTitle: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: '700' as FontWeight,
    color: Colors.light.text,
  },
  modalSubtitle: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.textLight,
    marginTop: 4,
  },
  closeButton: {
    padding: 4,
  },
  formContainer: {
    flex: 1,
    padding: 20,
  },
  infoBanner: {
    backgroundColor: Colors.light.primary + '15',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  infoBannerText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.text,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: '600' as FontWeight,
    color: Colors.light.text,
    marginBottom: 16,
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: '500' as FontWeight,
    color: Colors.light.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 8,
    padding: 12,
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.backgroundAlt,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
    gap: 8,
  },
  inputWithIconText: {
    flex: 1,
    fontSize: Typography.fontSizes.md,
    color: Colors.light.text,
  },
  textArea: {
    minHeight: 80,
    paddingTop: 8,
  },
  budgetOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  budgetOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.light.backgroundAlt,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  budgetOptionSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  budgetOptionText: {
    fontSize: Typography.fontSizes.sm,
    color: Colors.light.text,
    fontWeight: '500' as FontWeight,
  },
  budgetOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600' as FontWeight,
  },
  bottomSpacing: {
    height: 20,
  },
  modalFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  submitButton: {
    marginBottom: 12,
  },
  cancelButton: {
    alignItems: 'center',
    padding: 12,
  },
  cancelButtonText: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    fontWeight: '500' as FontWeight,
  },
});