import { combineReducers } from '@reduxjs/toolkit';
import authReducer from '@/store/auth/authSlice';

export const rootReducer = combineReducers({
  auth: authReducer,
});
