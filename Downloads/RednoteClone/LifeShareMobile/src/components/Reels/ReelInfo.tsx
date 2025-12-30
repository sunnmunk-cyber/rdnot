import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated } from 'react-native';
import { Music, Plus, Check, MapPin, Hash, ShoppingBag } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface ReelInfoProps {
    item: any;
    onFollow?: () => void;
    onUserPress?: () => void;
    onMusicPress?: () => void;
    onLocationPress?: () => void;
    onHashtagPress?: (tag: string) => void;
    onDescriptionPress?: () => void;
}

export const ReelInfo = ({ item, onFollow, onUserPress, onMusicPress, onLocationPress, onHashtagPress, onDescriptionPress }: ReelInfoProps) => {
    const [isFollowing, setIsFollowing] = useState(item.user?.isFollowing || false);
    const [followScale] = useState(new Animated.Value(1));
    
    const handleFollow = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        
        // Animate button
        Animated.sequence([
            Animated.timing(followScale, { toValue: 0.9, duration: 100, useNativeDriver: true }),
            Animated.timing(followScale, { toValue: 1, duration: 100, useNativeDriver: true }),
        ]).start();
        
        setIsFollowing(!isFollowing);
        onFollow?.();
    };
    
    // Extract hashtags from description
    const renderDescription = () => {
        const text = item.description || '';
        const parts = text.split(/(#\w+)/g);
        
        return (
            <TouchableOpacity onPress={onDescriptionPress} activeOpacity={0.9}>
                <Text style={styles.description} numberOfLines={2}>
                    {parts.map((part: string, index: number) => {
                        if (part.startsWith('#')) {
                            return (
                                <Text
                                    key={index}
                                    style={styles.hashtag}
                                    onPress={() => onHashtagPress?.(part)}
                                >
                                    {part}
                                </Text>
                            );
                        }
                        return part;
                    })}
                </Text>
            </TouchableOpacity>
        );
    };
    
    return (
        <View style={styles.leftContent}>
            {/* User Info Row with Avatar and Follow */}
            <View style={styles.userInfoRow}>
                <TouchableOpacity style={styles.avatarContainer} onPress={onUserPress} activeOpacity={0.8}>
                    <Image source={{ uri: item.user.avatar || 'https://via.placeholder.com/50' }} style={styles.avatarSmall} />
                    {/* Follow Plus Icon on Avatar */}
                    {!isFollowing && (
                        <TouchableOpacity style={styles.avatarFollowBadge} onPress={handleFollow}>
                            <Plus size={10} color="white" strokeWidth={3} />
                        </TouchableOpacity>
                    )}
                </TouchableOpacity>
                
                <TouchableOpacity onPress={onUserPress} activeOpacity={0.8}>
                    <Text style={styles.username}>{item.user.username}</Text>
                </TouchableOpacity>
                
                {/* Follow Button */}
                <Animated.View style={{ transform: [{ scale: followScale }] }}>
                    <TouchableOpacity 
                        style={[styles.followButton, isFollowing && styles.followingButton]} 
                        onPress={handleFollow}
                        activeOpacity={0.8}
                    >
                        {isFollowing ? (
                            <>
                                <Check size={12} color="white" strokeWidth={3} />
                                <Text style={styles.followingText}>Following</Text>
                            </>
                        ) : (
                            <Text style={styles.followText}>Follow</Text>
                        )}
                    </TouchableOpacity>
                </Animated.View>
            </View>

            {/* Tagged Product */}
            {item.taggedProduct && (
                <TouchableOpacity style={styles.productChip} activeOpacity={0.8}>
                    <ShoppingBag size={14} color="white" />
                    <Text style={styles.productChipText} numberOfLines={1}>
                        {item.taggedProduct.name} • ${item.taggedProduct.price}
                    </Text>
                </TouchableOpacity>
            )}

            {/* Description with clickable hashtags */}
            {renderDescription()}
            
            {/* Location if available */}
            {item.location && (
                <TouchableOpacity style={styles.locationRow} onPress={onLocationPress} activeOpacity={0.7}>
                    <MapPin size={12} color="white" />
                    <Text style={styles.locationText}>{item.location}</Text>
                </TouchableOpacity>
            )}

            {/* Music Row - Marquee style */}
            <TouchableOpacity style={styles.musicRow} onPress={onMusicPress} activeOpacity={0.7}>
                <View style={styles.musicIconContainer}>
                    <Music size={12} color="white" />
                </View>
                <Text style={styles.musicText} numberOfLines={1}>{item.music || 'Original Audio'}</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    leftContent: {
        flex: 1,
        marginRight: 70,
        justifyContent: 'flex-end',
        marginBottom: 0
    },
    userInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    avatarContainer: {
        position: 'relative',
        marginRight: 10,
    },
    avatarSmall: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'white',
    },
    avatarFollowBadge: {
        position: 'absolute',
        bottom: -4,
        right: -4,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: '#ff2b55',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'black',
    },
    username: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 15,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
        marginRight: 10,
    },
    followButton: {
        backgroundColor: '#ff2b55',
        borderRadius: 6,
        paddingHorizontal: 14,
        paddingVertical: 6,
        flexDirection: 'row',
        alignItems: 'center',
    },
    followingButton: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.4)',
    },
    followText: {
        color: 'white',
        fontSize: 13,
        fontWeight: '700',
    },
    followingText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
    productChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    productChipText: {
        color: 'white',
        fontSize: 13,
        fontWeight: '600',
        marginLeft: 6,
    },
    description: {
        color: 'white',
        fontSize: 14,
        marginBottom: 8,
        lineHeight: 20,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    hashtag: {
        color: '#fff',
        fontWeight: '700',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    locationText: {
        color: 'white',
        fontSize: 12,
        marginLeft: 4,
        fontWeight: '500',
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0.5, height: 0.5 },
        textShadowRadius: 2,
    },
    musicRow: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        maxWidth: '80%',
    },
    musicIconContainer: {
        marginRight: 6,
    },
    musicText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '500',
        flex: 1,
    },
});
