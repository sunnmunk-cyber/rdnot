import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import { X, Gift } from 'lucide-react-native';
import { colors } from '../theme/colors';

const { height } = Dimensions.get('window');

const GIFTS = [
    { id: '1', emoji: '🌹', name: 'Rose', price: 10 },
    { id: '2', emoji: '💎', name: 'Diamond', price: 100 },
    { id: '3', emoji: '🚀', name: 'Rocket', price: 500 },
    { id: '4', emoji: '👑', name: 'Crown', price: 1000 },
    { id: '5', emoji: '🎁', name: 'Gift Box', price: 50 },
    { id: '6', emoji: '🔥', name: 'Fire', price: 20 },
    { id: '7', emoji: '✨', name: 'Sparkles', price: 30 },
    { id: '8', emoji: '🎈', name: 'Balloon', price: 5 },
];

interface GiftPickerModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (gift: any) => void;
}

export default function GiftPickerModal({ visible, onClose, onSelect }: GiftPickerModalProps) {
    const renderItem = ({ item }: { item: typeof GIFTS[0] }) => (
        <TouchableOpacity style={styles.giftCard} onPress={() => onSelect(item)}>
            <Text style={styles.giftEmoji}>{item.emoji}</Text>
            <Text style={styles.giftName}>{item.name}</Text>
            <Text style={styles.giftPrice}>₹{item.price}</Text>
        </TouchableOpacity>
    );

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerTitleRow}>
                            <Gift size={20} color={colors.primary} style={{ marginRight: 8 }} />
                            <Text style={styles.title}>Send a Gift</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <X size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <FlatList
                        data={GIFTS}
                        keyExtractor={(item) => item.id}
                        renderItem={renderItem}
                        numColumns={4}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No gifts available</Text>
                            </View>
                        }
                    />
                    
                    <View style={styles.footer}>
                        <Text style={styles.balanceText}>Balance: ₹2,450</Text>
                        <TouchableOpacity style={styles.rechargeButton}>
                            <Text style={styles.rechargeText}>Recharge</Text>
                        </TouchableOpacity>
                    </View>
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
        height: height * 0.5,
        backgroundColor: '#1E1E1E',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
    },
    closeButton: {
        padding: 4,
    },
    listContent: {
        paddingHorizontal: 10,
        paddingBottom: 20,
    },
    giftCard: {
        flex: 1,
        aspectRatio: 1,
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        margin: 6,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
    },
    giftEmoji: {
        fontSize: 32,
        marginBottom: 4,
    },
    giftName: {
        color: '#ccc',
        fontSize: 12,
        textAlign: 'center',
    },
    giftPrice: {
        color: colors.primary,
        fontSize: 11,
        fontWeight: 'bold',
        marginTop: 2,
    },
    emptyState: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#666',
        fontSize: 14,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#333',
        backgroundColor: '#1A1A1A',
    },
    balanceText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '500',
    },
    rechargeButton: {
        backgroundColor: colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    rechargeText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    }
});
