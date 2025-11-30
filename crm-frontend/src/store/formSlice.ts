import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface FormState {
  hcpName: string;
  date: string;
  interactionType: string;
  product: string;
  sentiment: string;
  notes: string;
}

const initialState: FormState = {
  hcpName: '',
  date: new Date().toISOString().split('T')[0],
  interactionType: 'Visit',
  product: '',
  sentiment: 'Neutral',
  notes: '',
};

const formSlice = createSlice({
  name: 'form',
  initialState,
  reducers: {
    updateField: (state, action: PayloadAction<{ field: keyof FormState; value: string }>) => {
      state[action.payload.field] = action.payload.value;
    },
    resetForm: () => initialState,
    // This action mimics the Agent "filling" the form
    autoFill: (state, action: PayloadAction<Partial<FormState>>) => {
      return { ...state, ...action.payload };
    }
  },
});

export const { updateField, resetForm, autoFill } = formSlice.actions;
export default formSlice.reducer;
