import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TextInput,
    TouchableOpacity,
    FlatList,
    Dimensions,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { X, Search, MapPin, Navigation } from 'lucide-react-native';
import { colors } from '../theme/colors';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Location {
    id: string;
    name: string;
    address: string;
}

const MOCK_LOCATIONS: Location[] = [
    { id: '1', name: 'Central Park', address: 'New York, NY, USA' },
    { id: '2', name: 'Times Square', address: 'Manhattan, New York, NY, USA' },
    { id: '3', name: 'Brooklyn Bridge', address: 'New York, NY, USA' },
    { id: '4', name: 'Empire State Building', address: '350 5th Ave, New York, NY, USA' },
    { id: '5', name: 'Grand Central Terminal', address: '89 E 42nd St, New York, NY 10017' },
    { id: '6', name: 'The High Line', address: 'New York, NY 10011, USA' },
    { id: '7', name: 'Rockefeller Center', address: '45 Rockefeller Plaza, New York, NY 10111' },
    { id: '8', name: 'One World Trade Center', address: '285 Fulton St, New York, NY 10007' },
];

interface LocationPickerModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (location: string) => void;
}

export const LocationPickerModal = ({ visible, onClose, onSelect }: LocationPickerModalProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [locations, setLocations] = useState(MOCK_LOCATIONS);

    const handleSearch = (text: string) => {
        setSearchQuery(text);
        if (text.trim() === '') {
            setLocations(MOCK_LOCATIONS);
        } else {
            const filtered = MOCK_LOCATIONS.filter(
                loc => loc.name.toLowerCase().includes(text.toLowerCase()) || 
                       loc.address.toLowerCase().includes(text.toLowerCase())
            );
            setLocations(filtered);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <KeyboardAvoidingView 
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalContent}
                >
                    <View style={styles.header}>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <X size={24} color="white" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Select Location</Text>
                        <View style={{ width: 24 }} />
                    </View>

                    <View style={styles.searchContainer}>
                        <Search size={20} color="#888" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search locations..."
                            placeholderTextColor="#888"
                            value={searchQuery}
                            onChangeText={handleSearch}
                            autoFocus
                        />
                    </View>

                    <TouchableOpacity style={styles.currentLocationRow}>
                        <View style={styles.locationIconContainer}>
                            <Navigation size={20} color="white" />
                        </View>
                        <View>
                            <Text style={styles.locationName}>Current Location</Text>
                            <Text style={styles.locationAddress}>Based on your GPS</Text>
                        </View>
                    </TouchableOpacity>

                    <Text style={styles.sectionTitle}>Nearby Locations</Text>

                    <FlatList
                        data={locations}
                        keyExtractor={item => item.id}
                        renderItem={({ item }) => (
                            <TouchableOpacity 
                                style={styles.locationItem}
                                onPress={() => {
                                    onSelect(item.name);
                                    onClose();
                                }}
                            >
                                <View style={styles.locationIconSmall}>
                                    <MapPin size={18} color="#888" />
                                </View>
                                <View style={styles.locationInfo}>
                                    <Text style={styles.locationName}>{item.name}</Text>
                                    <Text style={styles.locationAddress}>{item.address}</Text>
                                </View>
                            </TouchableOpacity>
                        )}
                        contentContainerStyle={styles.listContent}
                    />
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#121212',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: SCREEN_HEIGHT * 0.8,
        paddingTop: 16,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    headerTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    closeButton: {
        padding: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        marginHorizontal: 16,
        borderRadius: 10,
        paddingHorizontal: 12,
        marginBottom: 20,
        height: 44,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
    },
    currentLocationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    locationIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    locationIconSmall: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#262626',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    sectionTitle: {
        color: '#888',
        fontSize: 14,
        fontWeight: '600',
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    listContent: {
        paddingBottom: 40,
    },
    locationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#262626',
    },
    locationInfo: {
        flex: 1,
    },
    locationName: {
        color: 'white',
        fontSize: 16,
        fontWeight: '500',
    },
    locationAddress: {
        color: '#888',
        fontSize: 12,
        marginTop: 2,
    },
});

export default LocationPickerModal;
