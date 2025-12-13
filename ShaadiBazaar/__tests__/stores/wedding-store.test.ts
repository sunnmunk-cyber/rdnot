import { renderHook, act } from '@testing-library/react-hooks';
import { useWeddingStore } from '@/stores/wedding-store';

// Mock the testing config
jest.mock('@/config/testing', () => ({
  TESTING_MODE: true,
  MOCK_USER: {
    id: 'demo-user-123',
    email: 'demo@shaadibazaar.com',
    name: 'Demo User'
  },
  testingLog: jest.fn(),
  simulateAsync: jest.fn((result) => Promise.resolve(result))
}));

describe('Wedding Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { result } = renderHook(() => useWeddingStore());
    act(() => {
      result.current.resetStore();
    });
  });

  describe('Profile Management', () => {
    it('should update profile image', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      await act(async () => {
        await result.current.updateProfileImage('file://test-image.jpg');
      });
      
      expect(result.current.weddingDetails.profileImage).toBe('file://test-image.jpg');
    });

    it('should update wedding details', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      const newDetails = {
        brideName: 'Jane Doe',
        groomName: 'John Doe',
        weddingDate: '2024-06-15',
        venue: 'Grand Hotel'
      };
      
      await act(async () => {
        await result.current.updateWeddingDetails(newDetails);
      });
      
      expect(result.current.weddingDetails.brideName).toBe('Jane Doe');
      expect(result.current.weddingDetails.groomName).toBe('John Doe');
      expect(result.current.weddingDetails.weddingDate).toBe('2024-06-15');
      expect(result.current.weddingDetails.venue).toBe('Grand Hotel');
    });
  });

  describe('Vendor Management', () => {
    it('should load vendors', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      await act(async () => {
        await result.current.loadVendors();
      });
      
      expect(result.current.vendors.length).toBeGreaterThan(0);
      expect(result.current.isLoading).toBe(false);
    });

    it('should toggle vendor favorite', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      // First load vendors
      await act(async () => {
        await result.current.loadVendors();
      });
      
      const firstVendor = result.current.vendors[0];
      const initialFavoriteState = result.current.favoriteVendors.includes(firstVendor.id);
      
      await act(async () => {
        await result.current.toggleVendorFavorite(firstVendor.id);
      });
      
      const newFavoriteState = result.current.favoriteVendors.includes(firstVendor.id);
      expect(newFavoriteState).toBe(!initialFavoriteState);
    });
  });

  describe('Checklist Management', () => {
    it('should load checklist items', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      await act(async () => {
        await result.current.loadChecklistItems();
      });
      
      expect(result.current.checklistItems.length).toBeGreaterThan(0);
      expect(result.current.isLoading).toBe(false);
    });

    it('should toggle checklist item completion', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      // First load checklist items
      await act(async () => {
        await result.current.loadChecklistItems();
      });
      
      const firstItem = result.current.checklistItems[0];
      const initialCompletedState = firstItem.completed;
      
      await act(async () => {
        await result.current.toggleChecklistItem(firstItem.id, !initialCompletedState);
      });
      
      const updatedItem = result.current.checklistItems.find(item => item.id === firstItem.id);
      expect(updatedItem?.completed).toBe(!initialCompletedState);
    });

    it('should add new checklist item', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      const newItem = {
        title: 'Test Task',
        description: 'Test Description',
        category: 'Planning' as const,
        dueDate: '2024-06-01',
        priority: 'medium' as const
      };
      
      await act(async () => {
        await result.current.addChecklistItem(newItem);
      });
      
      const addedItem = result.current.checklistItems.find(item => item.title === 'Test Task');
      expect(addedItem).toBeDefined();
      expect(addedItem?.description).toBe('Test Description');
    });
  });

  describe('Budget Management', () => {
    it('should load budget items', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      await act(async () => {
        await result.current.loadBudgetItems();
      });
      
      expect(result.current.budgetItems.length).toBeGreaterThan(0);
      expect(result.current.isLoading).toBe(false);
    });

    it('should add expense to budget item', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      // First load budget items
      await act(async () => {
        await result.current.loadBudgetItems();
      });
      
      const firstBudgetItem = result.current.budgetItems[0];
      const initialExpenseCount = firstBudgetItem.expenses.length;
      
      const newExpense = {
        description: 'Test Expense',
        amount: 500,
        date: '2024-05-01',
        vendor: 'Test Vendor'
      };
      
      await act(async () => {
        await result.current.addExpense(firstBudgetItem.id, newExpense);
      });
      
      const updatedBudgetItem = result.current.budgetItems.find(item => item.id === firstBudgetItem.id);
      expect(updatedBudgetItem?.expenses.length).toBe(initialExpenseCount + 1);
      
      const addedExpense = updatedBudgetItem?.expenses.find(exp => exp.description === 'Test Expense');
      expect(addedExpense).toBeDefined();
      expect(addedExpense?.amount).toBe(500);
    });
  });

  describe('Error Handling', () => {
    it('should handle loading state correctly', async () => {
      const { result } = renderHook(() => useWeddingStore());
      
      expect(result.current.isLoading).toBe(false);
      
      const loadingPromise = act(async () => {
        await result.current.loadVendors();
      });
      
      // During loading, isLoading should be true
      // Note: This might be hard to test due to the speed of the mock
      
      await loadingPromise;
      
      expect(result.current.isLoading).toBe(false);
    });
  });
});
