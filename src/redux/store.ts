import {configureStore} from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
} from 'redux-persist';

import AsyncStorage from '@react-native-async-storage/async-storage';
import  AuthSlice from './reducers/auth';
import categoryReducer from './categorySlice';
import subCategoryReducer from './subcategorySlice';
import productReducer from './productSlice';
import addressReducer from './addressSlice'
import searchReducer from './searchSlice'
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
};
const persistedAuth = persistReducer(persistConfig, AuthSlice);


export const store = configureStore({
  reducer: {
    Auth: persistedAuth,
     category: categoryReducer,
     subCategory: subCategoryReducer,
     products: productReducer,
      address: addressReducer,
      search:searchReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      // serializableCheck: {
      //   ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      // },
    }),
});

export const persistorStore = persistStore(store);

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
