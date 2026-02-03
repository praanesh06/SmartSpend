import { supabase } from '../auth/supabaseClient';

export const transactionService = {
    // Fetch all categories
    getCategories: async () => {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('name');

        if (error) throw error;
        return data;
    },

    // Create a new transaction (expense record)
    createTransaction: async (transactionData) => {
        // 1. Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        // 2. Prepare payload matching 'expenses' table
        const payload = {
            user_id: user.id,
            category_id: transactionData.category_id, // Must be ID now
            amount: Number(transactionData.amount),
            transac_type: transactionData.type, // 'income' or 'expense'
            date: transactionData.date,
            note: transactionData.notes || '',
            // description? Not in form yet, maybe map 'source' to notes or add column?
            // Schema has 'note'.
        };

        console.log("Sending payload:", payload);

        const { data, error } = await supabase
            .from('expenses')
            .insert([payload])
            .select(`
        *,
        categories (
          id,
          name,
          type
        )
      `)
            .single();

        if (error) {
            console.error("Supabase Error:", error);
            throw error;
        }

        // Transform to frontend format immediately
        return {
            id: data.id,
            category: data.categories?.name || 'Unknown',
            amount: data.transac_type === 'expense' ? -Math.abs(data.amount) : Math.abs(data.amount),
            date: data.date,
            type: data.transac_type,
            // icon mapping will be handled in UI
        };
    },

    // Get transactions for dashboard
    getTransactions: async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return []; // Or throw

        const { data, error } = await supabase
            .from('expenses')
            .select(`
        *,
        categories (
          name,
          type
        )
      `)
            .eq('user_id', user.id)
            .order('date', { ascending: false })
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Transform for UI
        return data.map(t => ({
            id: t.id,
            category: t.categories?.name || 'Unknown',
            category_id: t.category_id, // Include category_id for editing
            amount: t.transac_type === 'expense' ? -Math.abs(t.amount) : Math.abs(t.amount),
            date: t.date, // Format if needed, but 'YYYY-MM-DD' is standard
            type: t.transac_type,
            note: t.note || '',
            source: t.description || '' // Add source/description field
        }));
    },

    // Update a transaction
    updateTransaction: async (transactionId, transactionData) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const payload = {
            category_id: transactionData.category_id,
            amount: Number(transactionData.amount),
            transac_type: transactionData.type,
            date: transactionData.date,
            note: transactionData.notes || '',
        };

        console.log("Updating transaction:", transactionId, payload);

        const { data, error } = await supabase
            .from('expenses')
            .update(payload)
            .eq('id', transactionId)
            .eq('user_id', user.id) // Ensure user owns this transaction
            .select(`
                *,
                categories (
                    id,
                    name,
                    type
                )
            `)
            .single();

        if (error) {
            console.error("Supabase Error:", error);
            throw error;
        }

        // Transform to frontend format
        return {
            id: data.id,
            category: data.categories?.name || 'Unknown',
            category_id: data.category_id,
            amount: data.transac_type === 'expense' ? -Math.abs(data.amount) : Math.abs(data.amount),
            date: data.date,
            type: data.transac_type,
            note: data.note || '',
            source: data.description || ''
        };
    },

    // Delete a transaction
    deleteTransaction: async (transactionId) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { error } = await supabase
            .from('expenses')
            .delete()
            .eq('id', transactionId)
            .eq('user_id', user.id); // Ensure user owns this transaction

        if (error) {
            console.error("Supabase Error:", error);
            throw error;
        }

        return { success: true };
    }
};
