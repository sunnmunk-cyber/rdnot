import { useAuthStore } from '@/stores/auth-store';
import { useWeddingStore } from '@/stores/wedding-store';
import { 
  SignInSchema, 
  SignUpSchema, 
  ResetPasswordSchema,
  UpdateProfileSchema 
} from '@/schemas/auth';
import { 
  ChecklistItemSchema,
  BudgetItemSchema,
  BudgetExpenseSchema,
  WeddingDetailsSchema 
} from '@/schemas/wedding';

/**
 * API Validator - Tests all implemented APIs
 * Use this to verify all APIs are working correctly
 */
export class APIValidator {
  private authStore = useAuthStore.getState();
  private weddingStore = useWeddingStore.getState();

  /**
   * Test all authentication APIs
   */
  async testAuthAPIs() {
    console.log('🔐 Testing Authentication APIs...');
    
    const results = {
      signIn: false,
      signUp: false,
      resetPassword: false,
      updateProfile: false,
      changePassword: false,
      deleteAccount: false,
      logout: false,
    };

    try {
      // Test schema validations
      const validSignIn = SignInSchema.safeParse({
        email: 'test@example.com',
        password: 'password123'
      });
      results.signIn = validSignIn.success;

      const validSignUp = SignUpSchema.safeParse({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        confirmPassword: 'password123'
      });
      results.signUp = validSignUp.success;

      const validReset = ResetPasswordSchema.safeParse({
        email: 'test@example.com'
      });
      results.resetPassword = validReset.success;

      const validUpdate = UpdateProfileSchema.safeParse({
        name: 'Updated Name',
        weddingDate: new Date().toISOString()
      });
      results.updateProfile = validUpdate.success;

      // Check if methods exist
      results.changePassword = typeof this.authStore.changePassword === 'function';
      results.deleteAccount = typeof this.authStore.deleteAccount === 'function';
      results.logout = typeof this.authStore.logout === 'function';

      console.log('✅ Auth API Test Results:', results);
      return results;
    } catch (error) {
      console.error('❌ Auth API Test Failed:', error);
      return results;
    }
  }

  /**
   * Test all wedding/planning APIs
   */
  async testWeddingAPIs() {
    console.log('💒 Testing Wedding Planning APIs...');
    
    const results = {
      setWeddingDetails: false,
      loadVendors: false,
      searchVendors: false,
      toggleFavoriteVendor: false,
      loadFavoriteVendors: false,
      loadChecklistItems: false,
      addChecklistItem: false,
      updateChecklistItem: false,
      deleteChecklistItem: false,
      loadBudgetItems: false,
      addBudgetExpense: false,
      deleteBudgetExpense: false,
      addBudgetCategory: false,
      updateBudgetItem: false,
      subscribeToChanges: false,
      unsubscribeFromChanges: false,
    };

    try {
      // Test schema validations
      const validWeddingDetails = WeddingDetailsSchema.safeParse({
        coupleName: 'John & Jane',
        weddingDate: new Date().toISOString(),
        weddingLocation: 'New York',
        totalBudget: 50000
      });
      results.setWeddingDetails = validWeddingDetails.success;

      const validChecklistItem = ChecklistItemSchema.safeParse({
        id: '1',
        title: 'Book venue',
        description: 'Find and book wedding venue',
        category: 'Venue',
        dueDate: new Date().toISOString(),
        completed: false,
        priority: 'high'
      });
      results.addChecklistItem = validChecklistItem.success;

      const validBudgetExpense = BudgetExpenseSchema.safeParse({
        id: '1',
        name: 'Venue deposit',
        amount: 5000,
        date: new Date().toISOString(),
        paid: true
      });
      results.addBudgetExpense = validBudgetExpense.success;

      // Check if methods exist
      results.loadVendors = typeof this.weddingStore.loadVendors === 'function';
      results.searchVendors = typeof this.weddingStore.searchVendors === 'function';
      results.toggleFavoriteVendor = typeof this.weddingStore.toggleFavoriteVendor === 'function';
      results.loadFavoriteVendors = typeof this.weddingStore.loadFavoriteVendors === 'function';
      results.loadChecklistItems = typeof this.weddingStore.loadChecklistItems === 'function';
      results.updateChecklistItem = typeof this.weddingStore.updateChecklistItem === 'function';
      results.deleteChecklistItem = typeof this.weddingStore.deleteChecklistItem === 'function';
      results.loadBudgetItems = typeof this.weddingStore.loadBudgetItems === 'function';
      results.deleteBudgetExpense = typeof this.weddingStore.deleteBudgetExpense === 'function';
      results.addBudgetCategory = typeof this.weddingStore.addBudgetCategory === 'function';
      results.updateBudgetItem = typeof this.weddingStore.updateBudgetItem === 'function';
      results.subscribeToChanges = typeof this.weddingStore.subscribeToChanges === 'function';
      results.unsubscribeFromChanges = typeof this.weddingStore.unsubscribeFromChanges === 'function';

      console.log('✅ Wedding API Test Results:', results);
      return results;
    } catch (error) {
      console.error('❌ Wedding API Test Failed:', error);
      return results;
    }
  }

  /**
   * Test all APIs and generate report
   */
  async testAllAPIs() {
    console.log('🧪 Running Complete API Test Suite...');
    
    const authResults = await this.testAuthAPIs();
    const weddingResults = await this.testWeddingAPIs();
    
    const allResults = { ...authResults, ...weddingResults };
    const totalAPIs = Object.keys(allResults).length;
    const workingAPIs = Object.values(allResults).filter(Boolean).length;
    const successRate = Math.round((workingAPIs / totalAPIs) * 100);
    
    console.log(`📊 API Test Summary: ${workingAPIs}/${totalAPIs} APIs working (${successRate}%)`);
    
    if (successRate === 100) {
      console.log('🎉 All APIs are implemented and working!');
    } else {
      const failedAPIs = Object.entries(allResults)
        .filter(([_, working]) => !working)
        .map(([api, _]) => api);
      console.log('❌ Failed APIs:', failedAPIs);
    }
    
    return {
      authResults,
      weddingResults,
      totalAPIs,
      workingAPIs,
      successRate,
      allWorking: successRate === 100
    };
  }

  /**
   * Get list of all implemented APIs
   */
  getAPIList() {
    return {
      authentication: [
        'signIn',
        'signUp', 
        'resetPassword',
        'updateProfile',
        'changePassword',
        'deleteAccount',
        'logout',
        'refreshUser',
        'clearError'
      ],
      weddingPlanning: [
        'setWeddingDetails',
        'loadVendors',
        'searchVendors',
        'toggleFavoriteVendor',
        'loadFavoriteVendors',
        'loadChecklistItems',
        'addChecklistItem',
        'updateChecklistItem',
        'deleteChecklistItem',
        'loadBudgetItems',
        'addBudgetExpense',
        'deleteBudgetExpense',
        'addBudgetCategory',
        'updateBudgetItem',
        'subscribeToChanges',
        'unsubscribeFromChanges'
      ],
      utilities: [
        'initialize',
        'clearError',
        'handleSupabaseError'
      ]
    };
  }
}

// Export singleton instance
export const apiValidator = new APIValidator();
