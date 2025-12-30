import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, FlatList, Image, Dimensions, ActivityIndicator } from 'react-native';
import { Search, ShoppingBag, X, CheckCircle, ShoppingCart, Package } from 'lucide-react-native';
import { productsApi, cartApi, ordersApi } from '../services/api';
import { Product } from '../types';

const { height } = Dimensions.get('window');

interface GoodsPickerModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (item: any) => void;
}

export default function GoodsPickerModal({ visible, onClose, onSelect }: GoodsPickerModalProps) {
    const [activeTab, setActiveTab] = useState<'store' | 'cart' | 'purchased'>('store');
    const [searchQuery, setSearchQuery] = useState('');
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchData = useCallback(async () => {
        if (!visible) return;
        
        setLoading(true);
        try {
            let response;
            if (activeTab === 'store') {
                if (searchQuery) {
                    response = await productsApi.search(searchQuery);
                } else {
                    response = await productsApi.getAll();
                }
                setItems(response.data);
            } else if (activeTab === 'cart') {
                response = await cartApi.get();
                // Map cart items to match the expected product format if needed
                const cartProducts = response.data.map((item: any) => item.product || item);
                setItems(cartProducts);
            } else if (activeTab === 'purchased') {
                response = await ordersApi.getMyOrders();
                // Map order items to products
                const purchasedProducts = response.data.map((order: any) => ({
                    ...order.product,
                    orderId: order.id,
                    purchasedAt: order.createdAt
                }));
                setItems(purchasedProducts);
            }
        } catch (error) {
            console.error('Error fetching goods:', error);
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [activeTab, searchQuery, visible]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity style={styles.itemCard} onPress={() => onSelect(item)}>
            <Image 
                source={{ uri: item.imageUrl || item.image || 'https://via.placeholder.com/150' }} 
                style={styles.itemImage} 
            />
            <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.itemPrice}>
                    {typeof item.price === 'number' ? `$${item.price.toFixed(2)}` : item.price}
                </Text>
                {activeTab === 'purchased' && (
                    <View style={styles.purchasedBadge}>
                        <CheckCircle size={14} color="#4ade80" />
                        <Text style={styles.purchasedText}>Purchased</Text>
                    </View>
                )}
            </View>
            <TouchableOpacity style={styles.selectButton} onPress={() => onSelect(item)}>
                <Text style={styles.selectButtonText}>Select</Text>
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.title}>Goods</Text>
                        <TouchableOpacity onPress={onClose}>
                            <X size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabsContainer}>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'store' && styles.activeTab]}
                            onPress={() => setActiveTab('store')}
                        >
                            <ShoppingBag size={16} color={activeTab === 'store' ? '#ff2b55' : '#888'} />
                            <Text style={[styles.tabText, activeTab === 'store' && styles.activeTabText]}>Store</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'cart' && styles.activeTab]}
                            onPress={() => setActiveTab('cart')}
                        >
                            <ShoppingCart size={16} color={activeTab === 'cart' ? '#ff2b55' : '#888'} />
                            <Text style={[styles.tabText, activeTab === 'cart' && styles.activeTabText]}>Cart</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'purchased' && styles.activeTab]}
                            onPress={() => setActiveTab('purchased')}
                        >
                            <Package size={16} color={activeTab === 'purchased' ? '#ff2b55' : '#888'} />
                            <Text style={[styles.tabText, activeTab === 'purchased' && styles.activeTabText]}>Purchased</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Search */}
                    <View style={styles.searchContainer}>
                        <Search size={20} color="#888" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search items..."
                            placeholderTextColor="#666"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    {/* Content */}
                    {loading ? (
                        <View style={styles.centerContainer}>
                            <ActivityIndicator size="large" color="#ff2b55" />
                        </View>
                    ) : (
                        <FlatList
                            data={items}
                            keyExtractor={(item, index) => item.id || index.toString()}
                            renderItem={renderItem}
                            contentContainerStyle={styles.listContent}
                            ListEmptyComponent={
                                <View style={styles.emptyState}>
                                    <Text style={styles.emptyText}>No items found</Text>
                                </View>
                            }
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'flex-end',
    },
    container: {
        height: height * 0.75,
        backgroundColor: '#1E1E1E',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingTop: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
    },
    tabsContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#333',
        marginBottom: 16,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        gap: 6,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#ff2b55',
    },
    tabText: {
        color: '#888',
        fontSize: 14,
        fontWeight: '600',
    },
    activeTabText: {
        color: '#fff',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        marginHorizontal: 20,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginBottom: 16,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 14,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    itemCard: {
        flexDirection: 'row',
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 10,
        marginBottom: 12,
        alignItems: 'center',
    },
    itemImage: {
        width: 60,
        height: 60,
        borderRadius: 8,
        backgroundColor: '#333',
    },
    itemInfo: {
        flex: 1,
        marginLeft: 12,
    },
    itemName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    itemPrice: {
        color: '#ccc',
        fontSize: 14,
    },
    purchasedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        gap: 4,
    },
    purchasedText: {
        color: '#4ade80',
        fontSize: 12,
    },
    selectButton: {
        backgroundColor: '#333',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    selectButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    emptyState: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#666',
        fontSize: 14,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
