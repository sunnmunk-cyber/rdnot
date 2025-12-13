import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/colors';
import Typography from '@/constants/typography';

console.log('Loading CustomErrorBoundary component');

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class CustomErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
    console.log('CustomErrorBoundary constructor');
  }

  static getDerivedStateFromError(error: Error): State {
    console.log('CustomErrorBoundary caught error:', error);
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      console.log('CustomErrorBoundary rendering error UI');
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{this.state.error?.message || "Unknown error"}</Text>
        </View>
      );
    }

    console.log('CustomErrorBoundary rendering children');
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: Colors.light.background,
  },
  title: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: "bold",
    marginBottom: 16,
    color: Colors.light.primary,
  },
  message: {
    fontSize: Typography.fontSizes.md,
    color: Colors.light.textLight,
    textAlign: 'center',
  },
});

export default CustomErrorBoundary;
export { CustomErrorBoundary };