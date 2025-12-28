import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';

type Address = {
  id: string;
  recipient: string;
  phone: string;
  region: string;
  detail: string;
  isDefault: boolean;
};

export default function AddressBookScreen() {
  const navigation = useNavigation();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [recipient, setRecipient] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('');
  const [detail, setDetail] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const handleSave = () => {
    if (!recipient || !phone || !region || !detail) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    const newAddress: Address = {
      id: Date.now().toString(),
      recipient,
      phone,
      region,
      detail,
      isDefault: addresses.length === 0 ? true : isDefault, // First one always default
    };

    if (newAddress.isDefault) {
      setAddresses(prev => prev.map(a => ({ ...a, isDefault: false })).concat(newAddress));
    } else {
      setAddresses(prev => [...prev, newAddress]);
    }

    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setRecipient('');
    setPhone('');
    setRegion('');
    setDetail('');
    setIsDefault(false);
  };

  const renderForm = () => (
    <View style={styles.formContainer}>
      <Text style={styles.sectionTitle}>Add New Address</Text>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Recipient</Text>
        <TextInput 
            style={styles.input} 
            placeholder="Name" 
            placeholderTextColor={colors.textMuted}
            value={recipient}
            onChangeText={setRecipient}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Contact No.</Text>
        <TextInput 
            style={styles.input} 
            placeholder="Phone number" 
            keyboardType="phone-pad"
            placeholderTextColor={colors.textMuted}
            value={phone}
            onChangeText={setPhone}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Region</Text>
        <TextInput 
            style={styles.input} 
            placeholder="City, State, Zip" 
            placeholderTextColor={colors.textMuted}
            value={region}
            onChangeText={setRegion}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Address</Text>
        <TextInput 
            style={[styles.input, styles.textArea]} 
            placeholder="Street, Building, Apt" 
            multiline 
            placeholderTextColor={colors.textMuted}
            value={detail}
            onChangeText={setDetail}
        />
      </View>

      <View style={styles.toggleRow}>
        <Text style={styles.label}>Set as default address</Text>
        <Switch 
            value={isDefault} 
            onValueChange={setIsDefault}
            trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Save Delivery Address</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.cancelButton} onPress={() => setIsAdding(false)}>
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => isAdding ? setIsAdding(false) : navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>{isAdding ? 'New Address' : 'Address Book'}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {isAdding ? (
            renderForm()
        ) : (
            <>
                {addresses.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="location-outline" size={64} color={colors.textMuted} />
                        <Text style={styles.emptyText}>No addresses found</Text>
                        <Text style={styles.emptySubtext}>Please add a new delivery address</Text>
                    </View>
                ) : (
                    addresses.map(addr => (
                        <View key={addr.id} style={styles.addressCard}>
                            <View style={styles.addressHeader}>
                                <Text style={styles.recipientName}>{addr.recipient}</Text>
                                <Text style={styles.phoneText}>{addr.phone}</Text>
                            </View>
                            <Text style={styles.addressText}>{addr.detail}, {addr.region}</Text>
                            {addr.isDefault && (
                                <View style={styles.defaultBadge}>
                                    <Text style={styles.defaultText}>Default</Text>
                                </View>
                            )}
                        </View>
                    ))
                )}

                <TouchableOpacity style={styles.addButton} onPress={() => setIsAdding(true)}>
                    <Text style={styles.addButtonText}>+ Add New Address</Text>
                </TouchableOpacity>
            </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  content: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginTop: 16,
  },
  emptySubtext: {
    color: colors.textMuted,
    marginTop: 8,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  // Form Styles
  formContainer: {
    gap: 16
  },
  sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8
  },
  inputGroup: {
      marginBottom: 12
  },
  label: {
      fontSize: 14,
      color: colors.text,
      marginBottom: 8,
      fontWeight: '500'
  },
  input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      padding: 12,
      color: colors.text,
      fontSize: 14
  },
  textArea: {
      height: 80,
      textAlignVertical: 'top'
  },
  toggleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 8,
      marginBottom: 24
  },
  saveButton: {
      backgroundColor: colors.primary,
      paddingVertical: 14,
      borderRadius: 8,
      alignItems: 'center'
  },
  saveButtonText: {
      color: 'white',
      fontWeight: '600',
      fontSize: 16
  },
  cancelButton: {
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 8
  },
  cancelButtonText: {
      color: colors.textMuted,
      fontSize: 14
  },
  // Address List Styles
  addressCard: {
      backgroundColor: colors.card,
      padding: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.borderLight,
      marginBottom: 12
  },
  addressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8
  },
  recipientName: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text
  },
  phoneText: {
      color: colors.textMuted
  },
  addressText: {
      color: colors.text,
      lineHeight: 20
  },
  defaultBadge: {
      backgroundColor: colors.primary + '20',
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
      marginTop: 8
  },
  defaultText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '600'
  }
});
