import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { api } from '../config/api';
import * as ImagePicker from 'expo-image-picker';

export default function AddProductScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [form, setForm] = useState({
      name: '',
      description: '',
      price: '',
      stock: '',
      category: 'General',
      images: [] as string[],
      video: undefined as string | undefined
  });

  const route = useRoute<any>();
  const editingProduct = route.params?.product;

  React.useEffect(() => {
    if (editingProduct) {
        setForm({
            name: editingProduct.name,
            description: editingProduct.description || '',
            price: String(editingProduct.price),
            stock: String(editingProduct.stock || 0),
            category: editingProduct.category || 'General',
            images: editingProduct.images || [],
            video: editingProduct.videoUrl
        });
        if (editingProduct.videoUrl) {
            setMediaType('video');
        }
    }
  }, [editingProduct]);

  const pickMedia = async () => {
      const type = mediaType === 'image' ? ImagePicker.MediaTypeOptions.Images : ImagePicker.MediaTypeOptions.Videos;
      const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: type,
          allowsEditing: true,
          aspect: [1, 1], // Square for products usually, but videos might vary
          quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
          if (mediaType === 'image') {
              setForm(prev => ({ ...prev, images: [...prev.images, result.assets[0].uri] }));
          } else {
              setForm(prev => ({ ...prev, video: result.assets[0].uri }));
          }
      }
  };

  const uploadFile = async (uri: string, type: 'image' | 'video') => {
      const formData = new FormData();
      const filename = uri.split('/').pop() || (type === 'video' ? 'video.mp4' : 'image.jpg');
      const mimeType = type === 'video' ? 'video/mp4' : 'image/jpeg';
      
      // @ts-ignore
      formData.append('file', {
          uri,
          name: filename,
          type: mimeType
      });

      const res = await api.post('/upload', formData, {
          headers: {
              'Content-Type': 'multipart/form-data',
          },
      });
      return res.data.url;
  };

  const handleSubmit = async () => {
    if (!form.name || !form.price) return Alert.alert('Error', 'Name and Price are required');

    setLoading(true);
    try {
        let uploadedImages = [...form.images];
        
        // Upload any local images (uris starting with file:// or content://)
        const uploadedUrls = await Promise.all(
            form.images.map(async (img) => {
                if (!img.startsWith('http')) {
                    try {
                        return await uploadFile(img, 'image');
                    } catch (e) {
                        console.error("Failed to upload image", e);
                        throw new Error("Image upload failed");
                    }
                }
                return img;
            })
        );

        let uploadedVideoUrl = form.video;
        if (form.video && !form.video.startsWith('http')) {
            uploadedVideoUrl = await uploadFile(form.video, 'video');
        }

        const payload = {
            ...form,
            images: uploadedUrls,
            videoUrl: uploadedVideoUrl,
            price: Number(form.price),
            stock: Number(form.stock) || 0
        };

        if (editingProduct) {
            await api.put(`/seller/products/${editingProduct.id}`, payload);
            Alert.alert('Success', 'Product updated!');
        } else {
            await api.post('/seller/products', payload);
            Alert.alert('Success', 'Product added!');
        }
        navigation.goBack();
    } catch (error) {
        console.error(error);
        Alert.alert('Error', 'Failed to add product. Please check your connection and try again.');
    } finally {
        setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{editingProduct ? 'Edit Product' : 'Add Product'}</Text>
        <TouchableOpacity onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.saveText}>Save</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.form}>
        <View style={styles.mediaTypeContainer}>
            <TouchableOpacity 
                style={[styles.mediaTypeBtn, mediaType === 'image' && styles.activeMediaTypeBtn]}
                onPress={() => setMediaType('image')}
            >
                <Text style={[styles.mediaTypeText, mediaType === 'image' && styles.activeMediaTypeText]}>Image</Text>
            </TouchableOpacity>
            <TouchableOpacity 
                style={[styles.mediaTypeBtn, mediaType === 'video' && styles.activeMediaTypeBtn]}
                onPress={() => setMediaType('video')}
            >
                <Text style={[styles.mediaTypeText, mediaType === 'video' && styles.activeMediaTypeText]}>Video</Text>
            </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.imagePicker} onPress={pickMedia}>
            {mediaType === 'image' ? (
                form.images.length > 0 ? (
                    <Image source={{ uri: form.images[0] }} style={styles.previewImage} />
                ) : (
                    <View style={styles.placeholder}>
                        <Ionicons name="camera" size={32} color={colors.textSecondary} />
                        <Text style={styles.placeholderText}>Add Image</Text>
                    </View>
                )
            ) : (
                form.video ? (
                    <View style={styles.videoPreview}>
                         <Ionicons name="play-circle" size={48} color={colors.white} />
                         <Text style={{color:'white', fontSize: 10, marginTop: 4}}>Video Selected</Text>
                    </View>
                ) : (
                    <View style={styles.placeholder}>
                        <Ionicons name="videocam" size={32} color={colors.textSecondary} />
                        <Text style={styles.placeholderText}>Add Video</Text>
                    </View>
                )
            )}
        </TouchableOpacity>

        <Text style={styles.label}>Product Name</Text>
        <TextInput 
            style={styles.input} 
            placeholder="e.g. Handmade Scarf" 
            placeholderTextColor={colors.textMuted}
            value={form.name}
            onChangeText={t => setForm(f => ({...f, name: t}))}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput 
            style={[styles.input, styles.textArea]} 
            placeholder="Describe your product..." 
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            value={form.description}
            onChangeText={t => setForm(f => ({...f, description: t}))}
        />

        <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.label}>Price (₹)</Text>
                <TextInput 
                    style={styles.input} 
                    keyboardType="numeric"
                    placeholder="0.00"
                    placeholderTextColor={colors.textMuted}
                    value={form.price}
                    onChangeText={t => setForm(f => ({...f, price: t}))}
                />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.label}>Stock</Text>
                <TextInput 
                    style={styles.input} 
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={colors.textMuted}
                    value={form.stock}
                    onChangeText={t => setForm(f => ({...f, stock: t}))}
                />
            </View>
        </View>

        <Text style={styles.label}>Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
            {['Fashion', 'Electronics', 'Home', 'Art', 'Beauty'].map(cat => (
                <TouchableOpacity 
                    key={cat} 
                    style={[styles.catChip, form.category === cat && styles.activeCatChip]}
                    onPress={() => setForm(f => ({...f, category: cat}))}
                >
                    <Text style={[styles.catText, form.category === cat && styles.activeCatText]}>{cat}</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  saveText: { color: colors.primary, fontWeight: 'bold', fontSize: 16 },
  form: { padding: 16 },
  imagePicker: { 
      alignSelf: 'center', width: 120, height: 120, borderRadius: 12, overflow: 'hidden', 
      backgroundColor: colors.card, marginBottom: 24, borderWidth: 1, borderColor: colors.border,
      justifyContent: 'center', alignItems: 'center'
  },
  previewImage: { width: '100%', height: '100%' },
  placeholder: { alignItems: 'center' },
  placeholderText: { color: colors.textSecondary, marginTop: 8, fontSize: 12 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8, marginTop: 16 },
  input: {
      backgroundColor: colors.card, borderRadius: 12, padding: 12, color: colors.text,
      borderWidth: 1, borderColor: colors.border
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row' },
  categoryRow: { flexDirection: 'row', marginVertical: 8 },
  catChip: {
      paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.card,
      marginRight: 8, borderWidth: 1, borderColor: colors.border
  },
  activeCatChip: { backgroundColor: colors.primary, borderColor: colors.primary },
  catText: { color: colors.text },
  activeCatText: { color: colors.white },
  mediaTypeContainer: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 4,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border
  },
  mediaTypeBtn: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 8,
      borderRadius: 8,
  },
  activeMediaTypeBtn: {
      backgroundColor: colors.primary,
  },
  mediaTypeText: {
      fontWeight: '600',
      color: colors.text,
  },
  activeMediaTypeText: {
      color: colors.white,
  },
  videoPreview: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#000'
  }
});
