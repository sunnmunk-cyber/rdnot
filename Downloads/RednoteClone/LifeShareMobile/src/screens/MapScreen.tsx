import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    Dimensions,
    TouchableOpacity,
    SafeAreaView,
    StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

const PLACES = [
    { id: '1', name: 'Cafe Mocha', type: 'Cafe', top: '30%', left: '40%', rating: 4.5 },
    { id: '2', name: 'Central Park', type: 'Park', top: '45%', left: '55%', rating: 4.8 },
    { id: '3', name: 'Art Gallery', type: 'Museum', top: '60%', left: '25%', rating: 4.3 },
];

export default function MapScreen() {
    const navigation = useNavigation();

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Map Background (Mock) */}
            <Image
                source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200' }}
                style={styles.mapImage}
                resizeMode="cover"
            />

            {/* Header */}
            <SafeAreaView style={styles.headerContainer}>
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={20} color={colors.textMuted} />
                        <Text style={styles.searchText}>Search area...</Text>
                    </View>
                </View>
            </SafeAreaView>

            {/* Markers */}
            {PLACES.map((place) => (
                <View
                    key={place.id}
                    style={[styles.markerContainer, { top: place.top, left: place.left } as any]}
                >
                    <View style={styles.markerBubble}>
                        <Text style={styles.markerText}>{place.name}</Text>
                        <View style={styles.ratingBadge}>
                            <Ionicons name="star" size={10} color="white" />
                            <Text style={styles.ratingText}>{place.rating}</Text>
                        </View>
                    </View>
                    <View style={styles.pinPoint} />
                </View>
            ))}

            {/* Bottom Action */}
            <View style={styles.bottomContainer}>
                <TouchableOpacity style={styles.listButton}>
                    <Ionicons name="list" size={24} color="white" />
                    <Text style={styles.listButtonText}>View List</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.locationButton}>
                    <Ionicons name="locate" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    mapImage: {
        width: width,
        height: height,
        position: 'absolute',
    },
    headerContainer: {
        backgroundColor: 'transparent',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingTop: 10,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        marginLeft: 12,
        height: 40,
        borderRadius: 20,
        paddingHorizontal: 12,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    searchText: {
        marginLeft: 8,
        color: colors.textMuted,
    },
    markerContainer: {
        position: 'absolute',
        alignItems: 'center',
    },
    markerBubble: {
        backgroundColor: 'white',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
        marginBottom: 4,
    },
    markerText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.text,
        marginRight: 4,
    },
    ratingBadge: {
        flexDirection: 'row',
        backgroundColor: colors.primary,
        paddingHorizontal: 4,
        paddingVertical: 1,
        borderRadius: 4,
        alignItems: 'center',
    },
    ratingText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 2,
    },
    pinPoint: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: 'white',
    },
    bottomContainer: {
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    listButton: {
        flexDirection: 'row',
        backgroundColor: 'black',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 24,
        alignItems: 'center',
    },
    listButtonText: {
        color: 'white',
        fontWeight: '600',
        marginLeft: 8,
        fontSize: 16,
    },
    locationButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'white',
        position: 'absolute',
        right: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 4,
    },
});
