import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    FlatList,
    Image,
    TextInput,
    Dimensions,
} from 'react-native';
import { X, Search } from 'lucide-react-native';
import { colors } from '../theme/colors';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const MOCK_USERS = [
    { id: '1', username: 'alice_w', avatar: 'https://i.pravatar.cc/150?u=1', fullName: 'Alice Williams' },
    { id: '2', username: 'bob_builder', avatar: 'https://i.pravatar.cc/150?u=2', fullName: 'Bob Smith' },
    { id: '3', username: 'charlie_d', avatar: 'https://i.pravatar.cc/150?u=3', fullName: 'Charlie Davis' },
    { id: '4', username: 'diana_p', avatar: 'https://i.pravatar.cc/150?u=4', fullName: 'Diana Prince' },
    { id: '5', username: 'eva_green', avatar: 'https://i.pravatar.cc/150?u=5', fullName: 'Eva Green' },
    { id: '6', username: 'frank_k', avatar: 'https://i.pravatar.cc/150?u=6', fullName: 'Frank Knight' },
];

interface MentionPickerModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (user: { id: string; username: string }) => void;
}

const MentionPickerModal = ({ visible, onClose, onSelect }: MentionPickerModalProps) => {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredUsers = MOCK_USERS.filter(user =>
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderUserItem = ({ item }: { item: typeof MOCK_USERS[0] }) => (
        <TouchableOpacity
            style={styles.userItem}
            onPress={() => onSelect({ id: item.id, username: item.username })}
        >
            <Image source={{ uri: item.avatar }} style={styles.avatar} />
            <View>
                <Text style={styles.username}>@{item.username}</Text>
                <Text style={styles.fullName}>{item.fullName}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Mention</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <X size={24} color="white" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.searchContainer}>
                        <Search size={20} color="#888" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search users..."
                            placeholderTextColor="#888"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoFocus
                        />
                    </View>

                    <FlatList
                        data={filteredUsers}
                        keyExtractor={item => item.id}
                        renderItem={renderUserItem}
                        contentContainerStyle={styles.listContent}
                    />
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#1A1A1A',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: SCREEN_HEIGHT * 0.7,
        paddingTop: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
    },
    closeButton: {
        padding: 4,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#333',
        borderRadius: 10,
        marginHorizontal: 20,
        paddingHorizontal: 12,
        marginBottom: 10,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        color: 'white',
        height: 44,
        fontSize: 16,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 0.5,
        borderBottomColor: '#333',
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginRight: 12,
    },
    username: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
    fullName: {
        color: '#888',
        fontSize: 14,
    },
});

export default MentionPickerModal;
