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
import slotReducer from './slotSlice'
import orderRatingReducer from './orderRatingSlice'
import productRatingReducer from './productRatingSlice'
import cartSaveReducer from './cartSaveSlice'
import profileReducer from './profileSlice'
import wishlistReducer from './wishlistSlice'
import supportReducer from './SupportSlice'
import bulkReducer from './bulkOrderSlice'
import chargesReducer from './chargesSlice';
import  deleteAccountReducer from './deleteAccountSlice'
import orderTrackingReducer  from './orderTrackingSlice'
import prebookingReducer from './prebookingSlice'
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

// Address persistence config — only the user's chosen delivery address is kept
// across restarts. The list itself is re-fetched from the server on launch.
const addressPersistConfig = {
  key: 'address',
  storage: AsyncStorage,
  whitelist: ['selectedAddress'],
};

const persistedAddress = persistReducer(addressPersistConfig, addressReducer);

export const store = configureStore({
  reducer: {
        Auth: persistedAuth,
        category: categoryReducer,
        subCategory: subCategoryReducer,
        products: productReducer,
        address: persistedAddress,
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
        slots: slotReducer,
        orderRating: orderRatingReducer,
        productRating: productRatingReducer,
        wishlist: wishlistReducer,
          cartSave: cartSaveReducer,
          profile: profileReducer,
          support: supportReducer,
          bulk:bulkReducer,
            charges: chargesReducer,
             deleteAccount: deleteAccountReducer,
             orderTracking: orderTrackingReducer,
             prebooking: prebookingReducer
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
