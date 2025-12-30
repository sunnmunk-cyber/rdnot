import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  FlatList,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { CreditCard, Wallet, ArrowUp, ArrowDown, Clock, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

const TRANSACTIONS = [
  { id: '1', title: 'Top Up', date: '2024-03-20', amount: '+ $50.00', type: 'credit' },
  { id: '2', title: 'Gift Sent to @sarah', date: '2024-03-19', amount: '- $5.00', type: 'debit' },
  { id: '3', title: 'Shop Purchase', date: '2024-03-18', amount: '- $24.99', type: 'debit' },
  { id: '4', title: 'Live Stream Gift', date: '2024-03-15', amount: '- $10.00', type: 'debit' },
  { id: '5', title: 'Refund', date: '2024-03-10', amount: '+ $24.99', type: 'credit' },
];

const TOPUP_AMOUNTS = [10, 25, 50, 100, 200, 500];

export default function WalletScreen() {
  const navigation = useNavigation();
  const [balance, setBalance] = useState(125.50);
  const [transactions, setTransactions] = useState(TRANSACTIONS);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const handleTopUp = () => {
    setShowTopUpModal(true);
  };

  const handleWithdraw = () => {
    setShowWithdrawModal(true);
  };

  const confirmTopUp = () => {
    const amount = selectedAmount || parseFloat(customAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please select or enter an amount');
      return;
    }
    
    setBalance(prev => prev + amount);
    const newTransaction = {
      id: Date.now().toString(),
      title: 'Top Up',
      date: new Date().toISOString().split('T')[0],
      amount: `+ $${amount.toFixed(2)}`,
      type: 'credit',
    };
    setTransactions(prev => [newTransaction, ...prev]);
    setShowTopUpModal(false);
    setSelectedAmount(null);
    setCustomAmount('');
    Alert.alert('Success', `$${amount.toFixed(2)} has been added to your wallet!`);
  };

  const confirmWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (amount > balance) {
      Alert.alert('Error', 'Insufficient balance');
      return;
    }
    
    setBalance(prev => prev - amount);
    const newTransaction = {
      id: Date.now().toString(),
      title: 'Withdrawal',
      date: new Date().toISOString().split('T')[0],
      amount: `- $${amount.toFixed(2)}`,
      type: 'debit',
    };
    setTransactions(prev => [newTransaction, ...prev]);
    setShowWithdrawModal(false);
    setWithdrawAmount('');
    Alert.alert('Success', `$${amount.toFixed(2)} withdrawal request submitted. Funds will arrive in 2-3 business days.`);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Wallet</Text>
        <TouchableOpacity style={styles.historyButton}>
          <Clock size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Balance Card */}
        <LinearGradient
          colors={[colors.primary, '#FF6B7A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
          
          <View style={styles.cardActions}>
            <TouchableOpacity style={styles.actionButton} onPress={handleTopUp}>
              <View style={styles.iconCircle}>
                <ArrowUp size={20} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Top Up</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.actionButton} onPress={handleWithdraw}>
               <View style={styles.iconCircle}>
                <ArrowDown size={20} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Methods</Text>
          <TouchableOpacity style={styles.paymentMethod}>
            <CreditCard size={24} color={colors.text} />
            <Text style={styles.methodText}>**** **** **** 4242</Text>
            <Text style={styles.defaultBadge}>Default</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addMethod}>
            <Ionicons name="add" size={24} color={colors.primary} />
            <Text style={styles.addMethodText}>Add New Card</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {transactions.map((item) => (
            <View key={item.id} style={styles.transactionItem}>
              <View style={[styles.transactionIcon, item.type === 'credit' ? styles.creditIcon : styles.debitIcon]}>
                <Ionicons 
                    name={item.type === 'credit' ? "arrow-down" : "arrow-up"} 
                    size={16} 
                    color={item.type === 'credit' ? colors.success : colors.text} 
                />
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionTitle}>{item.title}</Text>
                <Text style={styles.transactionDate}>{item.date}</Text>
              </View>
              <Text style={[styles.transactionAmount, item.type === 'credit' ? styles.creditText : styles.debitText]}>
                {item.amount}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Top Up Modal */}
      <Modal visible={showTopUpModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Top Up Wallet</Text>
              <TouchableOpacity onPress={() => setShowTopUpModal(false)}>
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalLabel}>Select Amount</Text>
            <View style={styles.amountGrid}>
              {TOPUP_AMOUNTS.map((amount) => (
                <TouchableOpacity
                  key={amount}
                  style={[styles.amountChip, selectedAmount === amount && styles.amountChipActive]}
                  onPress={() => { setSelectedAmount(amount); setCustomAmount(''); }}
                >
                  <Text style={[styles.amountChipText, selectedAmount === amount && styles.amountChipTextActive]}>
                    ${amount}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <Text style={styles.modalLabel}>Or Enter Custom Amount</Text>
            <View style={styles.customAmountInput}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={customAmount}
                onChangeText={(text) => { setCustomAmount(text); setSelectedAmount(null); }}
              />
            </View>
            
            <TouchableOpacity style={styles.confirmButton} onPress={confirmTopUp}>
              <Text style={styles.confirmButtonText}>Add Funds</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Withdraw Modal */}
      <Modal visible={showWithdrawModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Withdraw Funds</Text>
              <TouchableOpacity onPress={() => setShowWithdrawModal(false)}>
                <X size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.availableBalance}>Available: ${balance.toFixed(2)}</Text>
            
            <Text style={styles.modalLabel}>Enter Amount</Text>
            <View style={styles.customAmountInput}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={withdrawAmount}
                onChangeText={setWithdrawAmount}
              />
            </View>
            
            <TouchableOpacity 
              style={styles.quickAmountRow}
              onPress={() => setWithdrawAmount(balance.toFixed(2))}
            >
              <Text style={styles.quickAmountText}>Withdraw All</Text>
            </TouchableOpacity>
            
            <View style={styles.withdrawInfo}>
              <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
              <Text style={styles.withdrawInfoText}>Funds will arrive in 2-3 business days</Text>
            </View>
            
            <TouchableOpacity style={styles.confirmButton} onPress={confirmWithdraw}>
              <Text style={styles.confirmButtonText}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  historyButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 16,
  },
  balanceCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 8,
  },
  balanceAmount: {
    color: 'white',
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 24,
  },
  cardActions: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 4,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  divider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: 12,
  },
  methodText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: colors.text,
    fontFamily: 'monospace', // Use fixed-width for card number
  },
  defaultBadge: {
    backgroundColor: colors.primary + '20',
    color: colors.primary,
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontWeight: '600',
  },
  addMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    borderStyle: 'dashed',
  },
  addMethodText: {
    marginLeft: 8,
    color: colors.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  transactionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  creditIcon: {
    backgroundColor: colors.success + '20',
  },
  debitIcon: {
    backgroundColor: colors.border,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: colors.textMuted,
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: '600',
  },
  creditText: {
    color: colors.success,
  },
  debitText: {
    color: colors.text,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 12,
    marginTop: 16,
  },
  amountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  amountChip: {
    width: '30%',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  amountChipActive: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  amountChipText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  amountChipTextActive: {
    color: colors.primary,
  },
  customAmountInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 20,
    color: colors.text,
    paddingVertical: 14,
  },
  confirmButton: {
    backgroundColor: colors.primary,
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  availableBalance: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  quickAmountRow: {
    alignItems: 'flex-end',
    marginTop: 8,
  },
  quickAmountText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  withdrawInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 10,
    marginTop: 16,
    gap: 8,
  },
  withdrawInfoText: {
    fontSize: 13,
    color: colors.textMuted,
    flex: 1,
  },
});
