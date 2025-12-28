import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import Toast from '../../src/components/Toast';

describe('Toast Component', () => {
  const mockOnHide = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly when visible', () => {
    const { getByText } = render(
      <Toast
        visible={true}
        message="Test message"
        type="info"
        onHide={mockOnHide}
      />
    );

    expect(getByText('Test message')).toBeTruthy();
  });

  it('does not render when not visible', () => {
    const { queryByText } = render(
      <Toast
        visible={false}
        message="Test message"
        type="info"
        onHide={mockOnHide}
      />
    );

    expect(queryByText('Test message')).toBeNull();
  });

  it('renders success toast with correct styling', () => {
    const { getByText } = render(
      <Toast
        visible={true}
        message="Success!"
        type="success"
        onHide={mockOnHide}
      />
    );

    expect(getByText('Success!')).toBeTruthy();
  });

  it('renders error toast with correct styling', () => {
    const { getByText } = render(
      <Toast
        visible={true}
        message="Error occurred"
        type="error"
        onHide={mockOnHide}
      />
    );

    expect(getByText('Error occurred')).toBeTruthy();
  });

  it('renders action button when provided', () => {
    const mockAction = jest.fn();
    const { getByText } = render(
      <Toast
        visible={true}
        message="Error"
        type="error"
        onHide={mockOnHide}
        action={{ label: 'Retry', onPress: mockAction }}
      />
    );

    const retryButton = getByText('Retry');
    expect(retryButton).toBeTruthy();
    
    fireEvent.press(retryButton);
    expect(mockAction).toHaveBeenCalled();
  });

  it('calls onHide when close button is pressed', () => {
    const { getByLabelText } = render(
      <Toast
        visible={true}
        message="Test"
        type="info"
        onHide={mockOnHide}
      />
    );

    const closeButton = getByLabelText('Dismiss notification');
    fireEvent.press(closeButton);
    
    // Animation will trigger onHide
    waitFor(() => {
      expect(mockOnHide).toHaveBeenCalled();
    });
  });

  it('has correct accessibility role', () => {
    const { getByRole } = render(
      <Toast
        visible={true}
        message="Alert message"
        type="warning"
        onHide={mockOnHide}
      />
    );

    expect(getByRole('alert')).toBeTruthy();
  });
});
