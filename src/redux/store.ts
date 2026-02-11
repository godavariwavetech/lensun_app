import {configureStore} from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';

import AsyncStorage from '@react-native-async-storage/async-storage';
import  AuthSlice from './reducers/auth';
import categoryReducer from './categorySlice';
import subCategoryReducer from './subcategorySlice';
import productReducer from './productSlice';
import addressReducer from './addressSlice'
import searchReducer from './searchSlice'
import bannerReducer from './bannerSlice'
import fetchSpecialTagItemsReducer from './specialTagsSlice'
import ProductDetailsReducer from './ProductDetailsSlice'
import cartReducer from './CartSlice'
import warehouseReducer from './warehouseSlice'
import onboardingReducer from './onboardingSlice'
import orderReducer from './orderSlice'
import orderListReducer from './orderListSlice'
import orderDetailsReducer from './orderDetailsSlice'
import couponReducer from './CouponSlice'


const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
};
const persistedAuth = persistReducer(persistConfig, AuthSlice);

// Cart persistence config
const cartPersistConfig = {
  key: 'cart',
  storage: AsyncStorage,
};

const persistedCart = persistReducer(cartPersistConfig, cartReducer);

export const store = configureStore({
  reducer: {
    Auth: persistedAuth,
     category: categoryReducer,
     subCategory: subCategoryReducer,
     products: productReducer,
      address: addressReducer,
      search:searchReducer,
      banner: bannerReducer,
      specialTags:fetchSpecialTagItemsReducer,
      productDetails: ProductDetailsReducer,
      cart: persistedCart,
      warehouse: warehouseReducer,
      onboarding: onboardingReducer,
      order: orderReducer,
      orderList: orderListReducer,
      orderDetails: orderDetailsReducer,
        coupon: couponReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistorStore = persistStore(store);

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
