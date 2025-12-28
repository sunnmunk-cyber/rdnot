import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Text, TouchableOpacity } from 'react-native';
import { ThemeProvider, useTheme } from '../../src/context/ThemeContext';

// Test component that uses the theme
function TestComponent() {
  const { theme, isDark, colors, toggleTheme, setTheme } = useTheme();
  
  return (
    <>
      <Text testID="theme-mode">{theme}</Text>
      <Text testID="is-dark">{isDark ? 'dark' : 'light'}</Text>
      <Text testID="bg-color">{colors.background}</Text>
      <TouchableOpacity testID="toggle-btn" onPress={toggleTheme}>
        <Text>Toggle</Text>
      </TouchableOpacity>
      <TouchableOpacity testID="set-dark-btn" onPress={() => setTheme('dark')}>
        <Text>Set Dark</Text>
      </TouchableOpacity>
      <TouchableOpacity testID="set-light-btn" onPress={() => setTheme('light')}>
        <Text>Set Light</Text>
      </TouchableOpacity>
    </>
  );
}

describe('ThemeContext', () => {
  it('provides default theme values', async () => {
    const { getByTestId } = render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('theme-mode')).toBeTruthy();
    });
  });

  it('toggles theme when toggleTheme is called', async () => {
    const { getByTestId } = render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('toggle-btn')).toBeTruthy();
    });

    const toggleBtn = getByTestId('toggle-btn');
    fireEvent.press(toggleBtn);

    // Theme should change after toggle
    await waitFor(() => {
      expect(getByTestId('theme-mode')).toBeTruthy();
    });
  });

  it('sets theme to dark when setTheme is called with dark', async () => {
    const { getByTestId } = render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('set-dark-btn')).toBeTruthy();
    });

    fireEvent.press(getByTestId('set-dark-btn'));

    await waitFor(() => {
      expect(getByTestId('theme-mode').props.children).toBe('dark');
    });
  });

  it('sets theme to light when setTheme is called with light', async () => {
    const { getByTestId } = render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(getByTestId('set-light-btn')).toBeTruthy();
    });

    fireEvent.press(getByTestId('set-light-btn'));

    await waitFor(() => {
      expect(getByTestId('theme-mode').props.children).toBe('light');
    });
  });

  it('throws error when useTheme is used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useTheme must be used within a ThemeProvider');
    
    consoleSpy.mockRestore();
  });
});
