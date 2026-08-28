import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../../utils/api';
import {endpoints} from '../../config/config';
import { fetchFCMToken, getFCMToken } from '../../services/NotificationsService';

const initialState = {
  customer:null,
  message: null,
  loading: false,
  token: null,
  userRole: 1,
  userId:null,
  mobile:null
};



export const requestLoginOtp = createAsyncThunk(
  'requestLoginOtp',
  async (
    mobileNumber,
    { rejectWithValue, fulfillWithValue,dispatch},
  ) => {
    const data = {
      customer_mobile_number: mobileNumber,
    };
    const response = await api.post(endpoints.REQUEST_LOGIN_OPT, data);
    console.log(response,"???????????????????????????????????")
    if (response) {
      dispatch(AuthSlice.actions.setMobile(mobileNumber))
      if (response.data) {
        return fulfillWithValue(response.data);
      } else {
        return rejectWithValue('Something went wrong!');
      }
    }
  },
);

/* 🔹 CUSTOMER LOGIN */
export const customerLogin = createAsyncThunk(
  'auth/customerLogin',
  async ({ mobile, locationId }, { rejectWithValue, dispatch, getState }) => {
    try {
      const token = await fetchFCMToken()
      console.log("ENTERED",{
        customer_mobile_number: mobile,
        player_id:token,
        location_id: locationId,
      })
      // const token= await getFCMToken()
      // console.log(token,"AUTH")
      const response = await api.post('/public_app/customerlogin', {
        customer_mobile_number: mobile,
        player_id: "token",
        location_id: locationId,
      });

      // Sync the FCM player id right after a successful login
      const customerData = response.data?.data;
      const userId = customerData?.id || customerData?.customer_id;
      if (userId && token) {
        dispatch(
          postPlayerId({
            userId,
            playerId: token,
            userType: getState()?.Auth?.userRole,
            locationId,
          }),
        );
      }

      return response.data; // { status, data }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Login failed'
      );
    }
  }
);

// In-memory guard so we don't POST the same (user, player, type, location)
// combo more than once per app session; resets naturally on every cold start.
let lastPlayerSyncKey = null;

export const postPlayerId = createAsyncThunk(
  'player/postPlayerId',
  async ({ userId, playerId, userType, locationId }, { rejectWithValue }) => {
    try {

      const response = await api.post('/public_app/postplayer_id', {
        user_id: userId,
        player_id: playerId,
        user_type: userType,
        location_id: 2,
      });
      console.log({
        user_id: userId,
        player_id: playerId,
        user_type: userType,
        location_id: locationId,
      },"==========================================");
      console.log(response.data, "postPlayerId response payload==========================================");

      lastPlayerSyncKey = `${userId}-${playerId}-${userType}-${locationId}`;

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Failed to post player id'
      );
    }
  },
  {
    condition: ({ userId, playerId, userType, locationId }) => {
      if (!userId || !playerId) return false;
      const key = `${userId}-${playerId}-${userType}-${locationId}`;
      return key !== lastPlayerSyncKey;
    },
  }
);



export const AuthSlice = createSlice({
  name: 'authlice',
  initialState,
  reducers: {
    actionLogout: state => {
      state.token = null;
      state.customer = null;
    },
    actionLogin: state => {
      state.token = 'sampletoken';
    },
    setMobile:(state,action)=>{
      state.mobile=action.payload
    },
    updateCustomer: (state, action) => {
      // Update customer data when profile is updated
      if (state.customer) {
        state.customer = {
          ...state.customer,
          ...action.payload,
        };
      }
    },
  },
  extraReducers: builder => {
    builder.addCase(requestLoginOtp.pending, (state) => {
      state.loading = true;
      state.message = null;
    });
    builder.addCase(requestLoginOtp.fulfilled, (state, action) => {
      state.loading = false;
      state.message = null;
    });
    builder.addCase(requestLoginOtp.rejected, (state) => {
      state.loading = false;
      state.message = 'Please try again!';
    })
          .addCase(customerLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(customerLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.customer = action.payload.data;
        state.isLoggedIn = true;
        console.log(action.payload,"////////////////////////////ssssssssssssssssss")
      })
      .addCase(customerLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })


      // token or player id 
        .addCase(postPlayerId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(postPlayerId.fulfilled, (state, action) => {
        state.loading = false;
        state.playerInfo = action.payload.data;
      })
      .addCase(postPlayerId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    
  },

});



  

export const {
  actionLogout,
  actionLogin,
  setMobile,
  updateCustomer,
} = AuthSlice.actions;

export default AuthSlice.reducer;
