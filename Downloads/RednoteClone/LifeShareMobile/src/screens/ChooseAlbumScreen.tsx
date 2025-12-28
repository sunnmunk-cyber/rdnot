import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as MediaLibrary from 'expo-media-library';
import { colors } from '../theme/colors';

const { width } = Dimensions.get('window');
const ITEM_SIZE = (width - 6) / 3;

interface Album {
  id: string;
  title: string;
  assetCount: number;
  thumbnail?: string;
}

export default function ChooseAlbumScreen() {
  const navigation = useNavigation<any>();
  const [permission, setPermission] = useState<boolean | null>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null);
  const [photos, setPhotos] = useState<MediaLibrary.Asset[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      setPermission(status === 'granted');
      
      if (status === 'granted') {
        const albumList = await MediaLibrary.getAlbumsAsync();
        const albumsWithThumbnails = await Promise.all(
          albumList.map(async (album) => {
            const assets = await MediaLibrary.getAssetsAsync({
              album: album.id,
              first: 1,
              mediaType: 'photo',
            });
            return {
              id: album.id,
              title: album.title,
              assetCount: album.assetCount,
              thumbnail: assets.assets[0]?.uri,
            };
          })
        );
        setAlbums(albumsWithThumbnails);
        
        // Load recent photos
        const recentPhotos = await MediaLibrary.getAssetsAsync({
          first: 50,
          mediaType: 'photo',
          sortBy: 'creationTime',
        });
        setPhotos(recentPhotos.assets);
      }
    })();
  }, []);

  const loadAlbumPhotos = async (albumId: string) => {
    setSelectedAlbum(albumId);
    const albumPhotos = await MediaLibrary.getAssetsAsync({
      album: albumId,
      first: 100,
      mediaType: 'photo',
      sortBy: 'creationTime',
    });
    setPhotos(albumPhotos.assets);
  };

  const togglePhotoSelection = (uri: string) => {
    setSelectedPhotos(prev =>
      prev.includes(uri)
        ? prev.filter(p => p !== uri)
        : [...prev, uri]
    );
  };

  const handleDone = () => {
    if (selectedPhotos.length > 0) {
      navigation.navigate('Create', { images: selectedPhotos });
    }
  };

  if (permission === false) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Ionicons name="images-outline" size={80} color={colors.textMuted} />
        <Text style={styles.permissionTitle}>Photo Access Required</Text>
        <Text style={styles.permissionText}>
          We need access to your photos to let you choose images
        </Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const renderPhoto = ({ item }: { item: MediaLibrary.Asset }) => {
    const isSelected = selectedPhotos.includes(item.uri);
    const selectionIndex = selectedPhotos.indexOf(item.uri);

    return (
      <TouchableOpacity
        style={styles.photoItem}
        onPress={() => togglePhotoSelection(item.uri)}
      >
        <Image source={{ uri: item.uri }} style={styles.photoImage} />
        <View style={[styles.selectionOverlay, isSelected && styles.selectionOverlayActive]}>
          {isSelected && (
            <View style={styles.selectionBadge}>
              <Text style={styles.selectionNumber}>{selectionIndex + 1}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderAlbum = ({ item }: { item: Album }) => (
    <TouchableOpacity
      style={styles.albumItem}
      onPress={() => loadAlbumPhotos(item.id)}
    >
      {item.thumbnail ? (
        <Image source={{ uri: item.thumbnail }} style={styles.albumThumbnail} />
      ) : (
        <View style={[styles.albumThumbnail, styles.albumPlaceholder]}>
          <Ionicons name="images" size={24} color={colors.textMuted} />
        </View>
      )}
      <View style={styles.albumInfo}>
        <Text style={styles.albumTitle}>{item.title}</Text>
        <Text style={styles.albumCount}>{item.assetCount} photos</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>
          {selectedAlbum ? 'Select Photos' : 'Albums'}
        </Text>
        <TouchableOpacity
          onPress={handleDone}
          disabled={selectedPhotos.length === 0}
        >
          <Text style={[styles.doneText, selectedPhotos.length === 0 && styles.doneTextDisabled]}>
            {selectedPhotos.length > 0 ? `Done (${selectedPhotos.length})` : 'Done'}
          </Text>
        </TouchableOpacity>
      </View>

      {selectedAlbum ? (
        <>
          <TouchableOpacity
            style={styles.backToAlbums}
            onPress={() => setSelectedAlbum(null)}
          >
            <Ionicons name="chevron-back" size={20} color={colors.primary} />
            <Text style={styles.backToAlbumsText}>All Albums</Text>
          </TouchableOpacity>
          <FlatList
            data={photos}
            renderItem={renderPhoto}
            keyExtractor={(item) => item.id}
            numColumns={3}
            contentContainerStyle={styles.photosGrid}
          />
        </>
      ) : (
        <FlatList
          data={albums}
          renderItem={renderAlbum}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.albumsList}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginTop: 24,
    marginBottom: 8,
  },
  permissionText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  cancelText: {
    color: colors.primary,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  doneText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  doneTextDisabled: {
    color: colors.textMuted,
  },
  backToAlbums: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.card,
  },
  backToAlbumsText: {
    color: colors.primary,
    fontSize: 14,
  },
  albumsList: {
    padding: 16,
  },
  albumItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  albumThumbnail: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
  albumPlaceholder: {
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  albumInfo: {
    marginLeft: 16,
  },
  albumTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  albumCount: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  photosGrid: {
    padding: 1,
  },
  photoItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    padding: 1,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  selectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    margin: 1,
  },
  selectionOverlayActive: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 3,
    borderColor: colors.primary,
  },
  selectionBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectionNumber: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
});
