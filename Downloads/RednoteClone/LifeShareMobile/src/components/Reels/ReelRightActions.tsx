import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated } from 'react-native';
import { Heart, MessageCircle, Share2, MoreHorizontal, Bookmark, Music, Send, Flag } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface ReelRightActionsProps {
    item: any;
    spinValue: Animated.Value;
    onLike: () => void;
    onFavorite: () => void;
    onComment: () => void;
    onShare: () => void;
    onMore: () => void;
    onMusicPress?: () => void;
    onSendTo?: () => void;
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
    onSendTo,
}: ReelRightActionsProps) => {
    const [likeScale] = useState(new Animated.Value(1));
    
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
    
    const handleLike = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        // Animate like button
        Animated.sequence([
            Animated.timing(likeScale, { toValue: 1.3, duration: 100, useNativeDriver: true }),
            Animated.timing(likeScale, { toValue: 1, duration: 100, useNativeDriver: true }),
        ]).start();
        onLike();
    };

    const formatCount = (count: string | number) => {
        if (typeof count === 'number') {
            if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
            if (count >= 1000) return (count / 1000).toFixed(1) + 'K';
            return count.toString();
        }
        return count; // Already a string
    };

    return (
        <View style={styles.rightActions}>
            {/* Like Button with animation */}
            <Animated.View style={{ transform: [{ scale: likeScale }] }}>
                <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
                    <Heart
                        size={32}
                        color={item.isLiked ? '#ff2b55' : 'white'}
                        fill={item.isLiked ? '#ff2b55' : 'transparent'}
                    />
                    <Text style={styles.actionText}>{formatCount(item.likes)}</Text>
                </TouchableOpacity>
            </Animated.View>

            {/* Comment Button */}
            <TouchableOpacity style={styles.actionButton} onPress={onComment}>
                <MessageCircle size={32} color="white" />
                <Text style={styles.actionText}>{formatCount(item.comments)}</Text>
            </TouchableOpacity>

            {/* Bookmark/Save Button */}
            <TouchableOpacity style={styles.actionButton} onPress={onFavorite}>
                <Bookmark 
                    size={32} 
                    color={item.isBookmarked ? '#ffd700' : 'white'} 
                    fill={item.isBookmarked ? '#ffd700' : 'transparent'}
                />
                <Text style={styles.actionText}>{formatCount(item.favorites)}</Text>
            </TouchableOpacity>

            {/* Share/Send Button */}
            <TouchableOpacity style={styles.actionButton} onPress={onShare}>
                <Send size={30} color="white" />
                <Text style={styles.actionText}>{formatCount(item.shares)}</Text>
            </TouchableOpacity>

            {/* More Options */}
            <TouchableOpacity style={styles.actionButton} onPress={onMore}>
                <MoreHorizontal size={28} color="white" />
            </TouchableOpacity>

            {/* Music Disc with Label - Instagram/TikTok Style */}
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
        width: 56,
    },
    actionButton: {
        alignItems: 'center',
        marginBottom: 16,
    },
    actionText: {
        color: 'white',
        fontSize: 12,
        marginTop: 3,
        fontWeight: '600',
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    musicContainer: {
        alignItems: 'center',
        marginTop: 4,
    },
    musicCoverContainer: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: '#222',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 7,
        borderColor: '#333',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
        elevation: 5,
    },
    musicCover: {
        width: 24,
        height: 24,
        borderRadius: 12,
    },
    musicLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
        marginTop: 6,
        maxWidth: 65,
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
