// Additional methods for wedding store - to be integrated
import { supabase, handleSupabaseError } from '@/config/supabase';
import { 
  ChecklistItemSchema,
  BudgetItemSchema,
  BudgetExpenseSchema,
  type ChecklistItem,
  type BudgetItem,
  type BudgetExpense
} from "@/schemas/wedding";

// Checklist Actions
export const loadChecklistItems = async (userId: string, set: any) => {
  try {
    const { data: checklistData, error } = await supabase
      .from('checklist_items')
      .select('*')
      .eq('user_id', userId)
      .order('due_date', { ascending: true });

    if (error) {
      console.warn('Failed to load checklist items:', error);
      return;
    }

    if (checklistData) {
      const transformedItems = checklistData.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        dueDate: item.due_date,
        completed: item.completed,
        priority: item.priority,
      }));

      const validatedItems = transformedItems.map(item => ChecklistItemSchema.parse(item));
      set({ checklistItems: validatedItems });
    }
  } catch (error) {
    console.warn('Error loading checklist items:', error);
  }
};

export const updateChecklistItem = async (itemId: string, completed: boolean, get: any, set: any) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    const { error } = await supabase
      .from('checklist_items')
      .update({
        completed,
        updated_at: new Date().toISOString(),
      })
      .eq('id', itemId)
      .eq('user_id', user.id);

    if (error) {
      const errorMessage = handleSupabaseError(error);
      return { success: false, error: errorMessage };
    }

    // Update local state
    set((state: any) => ({
      checklistItems: state.checklistItems.map((item: ChecklistItem) =>
        item.id === itemId ? { ...item, completed } : item
      )
    }));

    return { success: true };
  } catch (error) {
    const errorMessage = handleSupabaseError(error);
    return { success: false, error: errorMessage };
  }
};

export const addChecklistItem = async (itemData: any, get: any, set: any) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    const validatedItem = ChecklistItemSchema.parse(itemData);

    const { data, error } = await supabase
      .from('checklist_items')
      .insert({
        title: validatedItem.title,
        description: validatedItem.description,
        category: validatedItem.category,
        due_date: validatedItem.dueDate,
        completed: validatedItem.completed,
        priority: validatedItem.priority,
        user_id: user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      const errorMessage = handleSupabaseError(error);
      return { success: false, error: errorMessage };
    }

    if (data) {
      const newItem: ChecklistItem = {
        id: data.id,
        title: data.title,
        description: data.description,
        category: data.category,
        dueDate: data.due_date,
        completed: data.completed,
        priority: data.priority,
      };

      set((state: any) => ({
        checklistItems: [...state.checklistItems, newItem]
      }));
    }

    return { success: true };
  } catch (error) {
    const errorMessage = handleSupabaseError(error);
    return { success: false, error: errorMessage };
  }
};

// Budget Actions
export const loadBudgetItems = async (userId: string, set: any) => {
  try {
    const { data: budgetData, error } = await supabase
      .from('budget_items')
      .select(`
        *,
        budget_expenses (*)
      `)
      .eq('user_id', userId);

    if (error) {
      console.warn('Failed to load budget items:', error);
      return;
    }

    if (budgetData) {
      const transformedItems = budgetData.map((item: any) => ({
        id: item.id,
        category: item.category,
        estimated: item.estimated,
        spent: item.spent,
        items: item.budget_expenses?.map((expense: any) => ({
          id: expense.id,
          name: expense.name,
          amount: expense.amount,
          date: expense.date,
          paid: expense.paid,
          vendor: expense.vendor,
          notes: expense.notes,
        })) || [],
      }));

      const validatedItems = transformedItems.map(item => BudgetItemSchema.parse(item));
      set({ budgetItems: validatedItems });
    }
  } catch (error) {
    console.warn('Error loading budget items:', error);
  }
};

export const updateBudgetItem = async (itemId: string, estimated: number, get: any, set: any) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    const { error } = await supabase
      .from('budget_items')
      .update({
        estimated,
        updated_at: new Date().toISOString(),
      })
      .eq('id', itemId)
      .eq('user_id', user.id);

    if (error) {
      const errorMessage = handleSupabaseError(error);
      return { success: false, error: errorMessage };
    }

    // Update local state
    set((state: any) => ({
      budgetItems: state.budgetItems.map((item: BudgetItem) =>
        item.id === itemId ? { ...item, estimated } : item
      )
    }));

    return { success: true };
  } catch (error) {
    const errorMessage = handleSupabaseError(error);
    return { success: false, error: errorMessage };
  }
};

export const addBudgetExpense = async (budgetItemId: string, expenseData: any, get: any, set: any) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    const validatedExpense = BudgetExpenseSchema.parse(expenseData);

    const { data, error } = await supabase
      .from('budget_expenses')
      .insert({
        budget_item_id: budgetItemId,
        name: validatedExpense.name,
        amount: validatedExpense.amount,
        date: validatedExpense.date,
        paid: validatedExpense.paid,
        vendor: validatedExpense.vendor,
        notes: validatedExpense.notes,
        user_id: user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      const errorMessage = handleSupabaseError(error);
      return { success: false, error: errorMessage };
    }

    if (data) {
      const newExpense: BudgetExpense = {
        id: data.id,
        name: data.name,
        amount: data.amount,
        date: data.date,
        paid: data.paid,
        vendor: data.vendor,
        notes: data.notes,
      };

      // Update local state
      set((state: any) => ({
        budgetItems: state.budgetItems.map((item: BudgetItem) =>
          item.id === budgetItemId
            ? {
                ...item,
                items: [...item.items, newExpense],
                spent: item.spent + newExpense.amount
              }
            : item
        )
      }));
    }

    return { success: true };
  } catch (error) {
    const errorMessage = handleSupabaseError(error);
    return { success: false, error: errorMessage };
  }
};

// Real-time subscription methods
export const subscribeToChanges = (userId: string, set: any) => {
  // Subscribe to checklist changes
  const checklistChannel = supabase
    .channel('checklist_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'checklist_items',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        console.log('Checklist change received:', payload);
        loadChecklistItems(userId, set);
      }
    )
    .subscribe();

  // Subscribe to budget changes
  const budgetChannel = supabase
    .channel('budget_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'budget_items',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        console.log('Budget change received:', payload);
        loadBudgetItems(userId, set);
      }
    )
    .subscribe();

  return { checklistChannel, budgetChannel };
};

export const unsubscribeFromChanges = () => {
  supabase.removeAllChannels();
};
