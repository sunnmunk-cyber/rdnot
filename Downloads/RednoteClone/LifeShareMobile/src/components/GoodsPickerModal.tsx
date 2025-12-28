import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, FlatList, Image, Dimensions } from 'react-native';
import { Search, ShoppingBag, X, CheckCircle, ShoppingCart, Package } from 'lucide-react-native';

const { height } = Dimensions.get('window');

// Mock Data
const STORE_ITEMS = [
    { id: '1', name: 'Summer Dress', price: '$29.99', image: 'https://picsum.photos/200/300?random=1' },
    { id: '2', name: 'Beach Hat', price: '$12.00', image: 'https://picsum.photos/200/300?random=2' },
    { id: '3', name: 'Sunglasses', price: '$15.50', image: 'https://picsum.photos/200/300?random=3' },
    { id: '4', name: 'Sandals', price: '$22.00', image: 'https://picsum.photos/200/300?random=4' },
    { id: '5', name: 'Tote Bag', price: '$18.00', image: 'https://picsum.photos/200/300?random=5' },
];

const CART_ITEMS = [
    { id: '2', name: 'Beach Hat', price: '$12.00', image: 'https://picsum.photos/200/300?random=2' },
];

const PURCHASED_ITEMS = [
    { id: '6', name: 'Vintage Camera', price: '$150.00', image: 'https://picsum.photos/200/300?random=6' },
];

interface GoodsPickerModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (item: any) => void;
}

export default function GoodsPickerModal({ visible, onClose, onSelect }: GoodsPickerModalProps) {
    const [activeTab, setActiveTab] = useState<'store' | 'cart' | 'purchased'>('store');
    const [searchQuery, setSearchQuery] = useState('');

    const getData = () => {
        const source = activeTab === 'store' ? STORE_ITEMS : activeTab === 'cart' ? CART_ITEMS : PURCHASED_ITEMS;
        if (!searchQuery) return source;
        return source.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity style={styles.itemCard} onPress={() => onSelect(item)}>
            <Image source={{ uri: item.image }} style={styles.itemImage} />
            <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>{item.price}</Text>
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
        <Modal visible={visible} animationType="slide" transparent>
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
                            <ShoppingBag size={16} color={activeTab === 'store' ? '#fff' : '#888'} />
                            <Text style={[styles.tabText, activeTab === 'store' && styles.activeTabText]}>Store</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'cart' && styles.activeTab]}
                            onPress={() => setActiveTab('cart')}
                        >
                            <ShoppingCart size={16} color={activeTab === 'cart' ? '#fff' : '#888'} />
                            <Text style={[styles.tabText, activeTab === 'cart' && styles.activeTabText]}>Cart</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'purchased' && styles.activeTab]}
                            onPress={() => setActiveTab('purchased')}
                        >
                            <Package size={16} color={activeTab === 'purchased' ? '#fff' : '#888'} />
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
                    <FlatList
                        data={getData()}
                        keyExtractor={item => item.id}
                        renderItem={renderItem}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No items found</Text>
                            </View>
                        }
                    />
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
        height: height * 0.75, // 75% height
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
    }
});
