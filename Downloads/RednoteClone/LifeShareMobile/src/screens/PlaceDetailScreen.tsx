import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Clock, Star, Phone, Globe, Navigation, ShoppingBag } from 'lucide-react-native';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');

// Mock data
const placePosts = [
    { id: '1', imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=500' },
    { id: '2', imageUrl: 'https://images.unsplash.com/photo-1544025162-d76690b6d012?w=500' },
    { id: '3', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500' },
    { id: '4', imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=500' },
];

export default function PlaceDetailScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const { place } = route.params || {};
    const [activeSlide, setActiveSlide] = useState(0);

    // Fallback data
    const item = place || {
        name: 'Cafe Mocha',
        type: 'Cafe',
        rating: 4.5,
        image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500',
        distance: '0.3 km',
        open: true,
        address: '123 Main St, New York, NY',
        hours: 'Open • Closes 9 PM',
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header Image Carousel */}
                <View style={styles.imageHeader}>
                    <ScrollView
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={({ nativeEvent }) => {
                            const slide = Math.ceil(nativeEvent.contentOffset.x / nativeEvent.layoutMeasurement.width);
                            if (slide !== activeSlide) setActiveSlide(slide);
                        }}
                        scrollEventThrottle={16}
                    >
                        {[item.image, ...placePosts.map(p => p.imageUrl)].slice(0, 5).map((img, index) => (
                            <Image key={index} source={{ uri: img }} style={{ width: width, height: 300 }} />
                        ))}
                    </ScrollView>
                    
                    {/* Pagination Dots */}
                    <View style={styles.pagination}>
                        {[item.image, ...placePosts.map(p => p.imageUrl)].slice(0, 5).map((_, index) => (
                            <View key={index} style={[styles.dot, activeSlide === index && styles.activeDot]} />
                        ))}
                    </View>

                    <LinearGradient
                        colors={['rgba(0,0,0,0.4)', 'transparent']}
                        style={styles.headerGradient}
                    >
                        <SafeAreaView style={styles.safeArea}>
                            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                                <Ionicons name="arrow-back" size={24} color="white" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn}>
                                <Ionicons name="heart-outline" size={24} color="white" />
                            </TouchableOpacity>
                        </SafeAreaView>
                    </LinearGradient>
                </View>

                <View style={styles.content}>
                    {/* Title & Rating */}
                    <View style={styles.titleSection}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.name}>{item.name}</Text>
                            <Text style={styles.type}>{item.type} • {item.distance}</Text>
                        </View>
                        <View style={styles.ratingBox}>
                            <Text style={styles.ratingScore}>{item.rating}</Text>
                            <View style={{ flexDirection: 'row' }}>
                                {[1, 2, 3, 4, 5].map(i => (
                                    <Star key={i} size={8} color="white" fill={i <= Math.floor(item.rating) ? "white" : "transparent"} />
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* Quick Actions - Updated Website to Order */}
                    <View style={styles.actionsRow}>
                        <TouchableOpacity style={styles.actionBtn}>
                            <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
                                <Navigation size={20} color="#2196F3" />
                            </View>
                            <Text style={styles.actionLabel}>Directions</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn}>
                            <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
                                <Phone size={20} color="#4CAF50" />
                            </View>
                            <Text style={styles.actionLabel}>Call</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Shop')}>
                            <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
                                <ShoppingBag size={20} color="#FF9800" />
                            </View>
                            <Text style={styles.actionLabel}>Order</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn}>
                            <View style={[styles.actionIcon, { backgroundColor: '#F3E5F5' }]}>
                                <Ionicons name="share-outline" size={22} color="#9C27B0" />
                            </View>
                            <Text style={styles.actionLabel}>Share</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.divider} />

                    {/* Popular Items Section - New Feature */}
                    <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>Popular Items</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                        {[
                            { name: 'Cappuccino', price: '$4.50', img: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400' },
                            { name: 'Croissant', price: '$3.50', img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400' },
                            { name: 'Avocado Toast', price: '$8.00', img: 'https://images.unsplash.com/photo-1588137372308-15f75323a675?w=400' }
                        ].map((prod, i) => (
                            <TouchableOpacity key={i} style={styles.menuItem}>
                                <Image source={{ uri: prod.img }} style={styles.menuItemImage} />
                                <View style={styles.menuItemInfo}>
                                    <Text style={styles.menuItemName}>{prod.name}</Text>
                                    <Text style={styles.menuItemPrice}>{prod.price}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <View style={styles.divider} />

                    {/* Info Rows */}
                    <View style={styles.infoRow}>
                        <MapPin size={20} color={colors.textMuted} />
                        <Text style={styles.infoText}>{item.address || '45 Park Avenue, New York, NY 10016'}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Clock size={20} color={colors.textMuted} />
                        <Text style={[styles.infoText, { color: '#4CAF50', fontWeight: '500' }]}>{item.hours || 'Open Now'}</Text>
                    </View>

                    <View style={styles.divider} />

                    {/* Photos Section */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Photos & Videos from here</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photosScroll}>
                        {placePosts.map((post, idx) => (
                            <TouchableOpacity key={idx} style={styles.photoCard}>
                                <Image source={{ uri: post.imageUrl }} style={styles.photo} />
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <TouchableOpacity style={styles.checkInButton}>
                        <Text style={styles.checkInText}>Create Post Here</Text>
                    </TouchableOpacity>

                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    imageHeader: {
        height: 300,
        width: '100%',
        position: 'relative',
    },
    headerImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    headerGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    safeArea: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    saveBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        backgroundColor: colors.background,
        marginTop: -30,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
        minHeight: 500,
    },
    titleSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 4,
    },
    type: {
        fontSize: 14,
        color: colors.textMuted,
    },
    ratingBox: {
        backgroundColor: colors.primary,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        alignItems: 'center',
    },
    ratingScore: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 2,
    },
    actionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    actionBtn: {
        alignItems: 'center',
        width: width / 5,
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    actionLabel: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    divider: {
        height: 1,
        backgroundColor: colors.borderLight,
        marginVertical: 16,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    infoText: {
        marginLeft: 12,
        fontSize: 15,
        color: colors.text,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.text,
    },
    seeAll: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '600',
    },
    photosScroll: {
        paddingBottom: 24,
    },
    photoCard: {
        width: 120,
        height: 120,
        borderRadius: 12,
        marginRight: 10,
        overflow: 'hidden',
    },
    photo: {
        width: '100%',
        height: '100%',
    },
    checkInButton: {
        backgroundColor: colors.primary,
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    checkInText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    pagination: {
        position: 'absolute',
        bottom: 50,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.4)',
        marginHorizontal: 3,
    },
    activeDot: {
        backgroundColor: colors.white,
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    menuItem: {
        width: 140,
        marginRight: 12,
        backgroundColor: colors.surface,
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.border,
    },
    menuItemImage: {
        width: '100%',
        height: 100,
        resizeMode: 'cover',
    },
    menuItemInfo: {
        padding: 8,
    },
    menuItemName: {
        fontWeight: '600',
        fontSize: 14,
        marginBottom: 4,
        color: colors.text,
    },
    menuItemPrice: {
        fontWeight: 'bold',
        color: colors.primary,
        fontSize: 13,
    },
});
