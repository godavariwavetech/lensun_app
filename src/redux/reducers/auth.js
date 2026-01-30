import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import api from '../../utils/api';
import {endpoints} from '../../config/config';
import { getFCMToken } from '../../services/NotificationsService';

const initialState = {
  message: null,
  loading: false,
  token: null,
  userRole: 1,
  userId:null,
};



export const requestLoginOtp = createAsyncThunk(
  'requestLoginOtp',
  async (
    mobileNumber,
    { rejectWithValue, fulfillWithValue},
  ) => {
    const data = {
      customer_mobile_number: mobileNumber,
    };
    const response = await api.post(endpoints.REQUEST_LOGIN_OPT, data);
    console.log(response,"???????????????????????????????????")
    if (response) {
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
  async ({ mobile, locationId }, { rejectWithValue }) => {
    try {
      const token= await getFCMToken()
      const response = await api.post('/public_app/customerlogin', {
        customer_mobile_number: mobile,
        player_id: token,
        location_id: locationId,
      });

      return response.data; // { status, data }
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Login failed'
      );
    }
  }
);


export const postPlayerId = createAsyncThunk(
  'player/postPlayerId',
  async ({ userId, playerId, userType, locationId }, { rejectWithValue }) => {
    try {
      
      const response = await api.post('/public_app/postplayer_id', {
        user_id: userId,
        player_id: playerId,
        user_type: userType,
        location_id: locationId,
      });
      console.log({
        user_id: userId,
        player_id: playerId,
        user_type: userType,
        location_id: locationId,
      },"==========================================");

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || 'Failed to post player id'
      );
    }
  }
);



export const AuthSlice = createSlice({
  name: 'authlice',
  initialState,
  reducers: {
    actionLogout: state => {
      state.token = null;
    },
    actionLogin: state => {
      state.token = 'sampletoken';
    },
  },
  extraReducers: builder => {
    builder.addCase(requestLoginOtp.pending, (state) => {
      state.message = null;
    });
    builder.addCase(requestLoginOtp.fulfilled, (state, action) => {
      state.message = null;
    });
    builder.addCase(requestLoginOtp.rejected, (state) => {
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
  actionLogin
} = AuthSlice.actions;

export default AuthSlice.reducer;
