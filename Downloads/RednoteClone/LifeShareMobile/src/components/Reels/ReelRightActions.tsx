import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated } from 'react-native';
import { Heart, MessageCircle, Share2, MoreHorizontal, Bookmark, Music } from 'lucide-react-native';

interface ReelRightActionsProps {
    item: any;
    spinValue: Animated.Value;
    onLike: () => void;
    onFavorite: () => void;
    onComment: () => void;
    onShare: () => void;
    onMore: () => void;
    onMusicPress?: () => void;
}

export const ReelRightActions = ({
    item,
    spinValue,
    onLike,
    onFavorite,
    onComment,
    onShare,
    onMore,
    onMusicPress,
}: ReelRightActionsProps) => {
    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });

    // Extract music label - show "Original Audio" if it contains "Original" or show truncated music name
    const getMusicLabel = () => {
        const music = item.music || 'Original Audio';
        if (music.toLowerCase().includes('original')) {
            return 'Original';
        }
        // Truncate long music names
        return music.length > 12 ? music.substring(0, 10) + '...' : music;
    };

    return (
        <View style={styles.rightActions}>
            <TouchableOpacity style={styles.actionButton} onPress={onLike}>
                <Heart
                    size={35}
                    color={item.isLiked ? '#ff2b55' : 'white'}
                    fill={item.isLiked ? '#ff2b55' : 'transparent'}
                />
                <Text style={styles.actionText}>{item.likes}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={onFavorite}>
                <Bookmark 
                    size={35} 
                    color={item.isBookmarked ? '#ffd700' : 'white'} 
                    fill={item.isBookmarked ? '#ffd700' : 'transparent'}
                />
                <Text style={styles.actionText}>{item.favorites}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={onComment}>
                <MessageCircle size={35} color="white" />
                <Text style={styles.actionText}>{item.comments}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={onShare}>
                <Share2 size={35} color="white" />
                <Text style={styles.actionText}>{item.shares}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={onMore}>
                <MoreHorizontal size={35} color="white" />
            </TouchableOpacity>

            {/* Music Disc with Label - Instagram Style */}
            <TouchableOpacity style={styles.musicContainer} onPress={onMusicPress} activeOpacity={0.8}>
                <Animated.View style={[styles.musicCoverContainer, { transform: [{ rotate: spin }] }]}>
                    <Image source={{ uri: item.user.avatar || 'https://via.placeholder.com/50' }} style={styles.musicCover} />
                </Animated.View>
                {/* Music Label Pill */}
                <View style={styles.musicLabelContainer}>
                    <Music size={10} color="white" style={styles.musicIcon} />
                    <Text style={styles.musicLabel} numberOfLines={1}>{getMusicLabel()}</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    rightActions: {
        alignItems: 'center',
        paddingBottom: 4,
        width: 60,
    },
    actionButton: {
        alignItems: 'center',
        marginBottom: 18,
    },
    actionText: {
        color: 'white',
        fontSize: 13,
        marginTop: 4,
        fontWeight: '600',
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    musicContainer: {
        alignItems: 'center',
        marginTop: 6,
    },
    musicCoverContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 8,
        borderColor: 'rgba(50,50,50,0.8)',
    },
    musicCover: {
        width: 24,
        height: 24,
        borderRadius: 12,
    },
    musicLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
        marginTop: 6,
        maxWidth: 70,
    },
    musicIcon: {
        marginRight: 3,
    },
    musicLabel: {
        color: 'white',
        fontSize: 9,
        fontWeight: '600',
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0.5, height: 0.5 },
        textShadowRadius: 1,
    },
});
