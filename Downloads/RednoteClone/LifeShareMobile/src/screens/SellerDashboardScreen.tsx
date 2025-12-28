import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { api } from '../config/api';
import { useQuery } from '@tanstack/react-query';

// Mock charts for mobile (Chart.js works best on web, for RN we'd use react-native-chart-kit)
// Since this is a dashboard, we'll stick to simple stats cards primarily

export default function SellerDashboardScreen() {
  const navigation = useNavigation<any>();

  // Fetch Stats
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['seller-stats'],
    queryFn: async () => {
      const res = await api.get('/seller/stats');
      return res.data;
    },
  });

  // Fetch Orders
  const { data: orders, isLoading: ordersLoading, refetch: refetchOrders } = useQuery({
    queryKey: ['seller-orders'],
    queryFn: async () => {
      const res = await api.get('/seller/orders');
      return res.data;
    },
  });

  useFocusEffect(
    React.useCallback(() => {
      refetchStats();
      refetchOrders();
    }, [])
  );

  // Render Stats Card
  const renderStatCard = (title: string, value: string | number, icon: string, color: string) => (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  );

  const renderOrderItem = ({ item }: { item: any }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Order #{item.id.slice(0, 8)}</Text>
        <Text style={[styles.orderStatus, { color: item.status === 'delivered' ? colors.success : colors.warning }]}>
          {item.status.toUpperCase()}
        </Text>
      </View>
      <View style={styles.orderDivider} />
      <View style={styles.orderRow}>
         <Text style={styles.orderLabel}>Date</Text>
         <Text style={styles.orderValue}>{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
      <View style={styles.orderRow}>
         <Text style={styles.orderLabel}>Total</Text>
         <Text style={styles.orderValue}>₹{item.total}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vendor Dashboard</Text>
        
        <TouchableOpacity 
            style={styles.addProductBtn}
            onPress={() => navigation.navigate('AddProduct')}
        >
            <Ionicons name="add" size={24} color={colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
            {statsLoading ? (
                <ActivityIndicator color={colors.primary} />
            ) : (
                <>
                    {renderStatCard('Revenue', `₹${stats?.totalRevenue || 0}`, 'cash', '#10B981')}
                    {renderStatCard('Orders', stats?.totalOrders || 0, 'cart', '#3B82F6')}
                    {renderStatCard('Products', stats?.totalProducts || 0, 'cube', '#8B5CF6')}
                    {renderStatCard('Pending', stats?.pendingOrders || 0, 'time', '#F59E0B')}
                </>
            )}
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
             <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('MyProducts')}>
                <Ionicons name="list" size={24} color={colors.text} />
                <Text style={styles.actionText}>My Products</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert('Coming Soon', 'Analytics detailed view coming soon!')}>
                <Ionicons name="bar-chart" size={24} color={colors.text} />
                <Text style={styles.actionText}>Analytics</Text>
            </TouchableOpacity>
             <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert('Coming Soon', 'Payout settings coming soon!')}>
                <Ionicons name="wallet" size={24} color={colors.text} />
                <Text style={styles.actionText}>Payouts</Text>
            </TouchableOpacity>
        </View>

        {/* Recent Orders */}
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        {ordersLoading ? (
            <ActivityIndicator color={colors.primary} />
        ) : (
            <FlatList
                data={orders}
                renderItem={renderOrderItem}
                keyExtractor={item => item.id}
                scrollEnabled={false}
                ListEmptyComponent={<Text style={styles.emptyText}>No orders yet.</Text>}
            />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: colors.text },
  addProductBtn: { 
    backgroundColor: colors.primary, width: 36, height: 36, borderRadius: 18, 
    justifyContent: 'center', alignItems: 'center' 
  },
  content: { padding: 16 },
  statsGrid: {
      flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24
  },
  statCard: {
      width: '48%', backgroundColor: colors.card, padding: 16, borderRadius: 12,
      marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12,
      borderWidth: 1, borderColor: colors.border
  },
  statIcon: {
      width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center'
  },
  statValue: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  statTitle: { fontSize: 12, color: colors.textSecondary },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  actionButton: {
      width: '30%', backgroundColor: colors.card, padding: 16, borderRadius: 12,
      alignItems: 'center', borderWidth: 1, borderColor: colors.border
  },
  actionText: { marginTop: 8, fontSize: 12, color: colors.text, fontWeight: '500' },
  orderCard: {
      backgroundColor: colors.card, padding: 16, borderRadius: 12, marginBottom: 12,
      borderWidth: 1, borderColor: colors.border
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  orderId: { fontWeight: 'bold', color: colors.text },
  orderStatus: { fontWeight: '600', fontSize: 12 },
  orderDivider: { height: 1, backgroundColor: colors.border, marginVertical: 8 },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  orderLabel: { color: colors.textSecondary },
  orderValue: { color: colors.text, fontWeight: '500' },
  emptyText: { textAlign: 'center', color: colors.textMuted, marginTop: 20 }
});
