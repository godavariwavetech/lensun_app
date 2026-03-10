import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../utils/api';

/* ============================= */
/* 🔹 GET PROFILE API            */
/* ============================= */

export const getProfile = createAsyncThunk(
  'profile/getProfile',
  async ({customer_id}, { rejectWithValue }) => {
    try {
      const response = await api.post('/public_app/getprofiledata', {
        customer_id,
      });

      console.log(response,">>>>>>>>>>>>>REP PROFILE",customer_id)

      if (response.data?.status === 200) {
        // API returns array inside data
        const userData = response.data.data?.[0];

        if (userData) {
          return userData;
        } else {
          return rejectWithValue('No profile data found');
        }
      } else {
        return rejectWithValue(
          response.data?.message || 'Failed to fetch profile'
        );
      }
    } catch (error) {
      console.error('Get Profile Error:', error);
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Failed to fetch profile'
      );
    }
  }
);

/* ============================= */
/* 🔹 UPDATE PROFILE API         */
/* ============================= */

export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      console.log(profileData,"PROFILE UPDATE PAYLOAD")
      const response = await api.post(
        '/public_app/updateprofile',
        profileData
      );

      if (response.data) {
        const updatedData =
          response.data.data ||
          response.data.user ||
          response.data;

        const mergedData = {
          ...profileData,
          ...updatedData,
          customer_name:
            updatedData.customer_name ||
            profileData.customer_name,
          customer_mobile_number:
            updatedData.customer_mobile_number ||
            profileData.customer_mobile_number,
          customer_email:
            updatedData.customer_email ||
            profileData.customer_email,
          customer_dob:
            updatedData.customer_dob ||
            profileData.customer_dob,
          profile_image:
            updatedData.profile_image ||
            updatedData.customer_image ||
            profileData.profile_image,
        };
        console.log(mergedData,">>>>>>>>>>>>>>>>>>>>>>>..payload")

        return mergedData;
      } else {
        return rejectWithValue(
          response.data?.message || 'Profile update failed'
        );
      }
    } catch (error) {
      console.error('Profile update error:', error);
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          'Profile update failed'
      );
    }
  }
);

/* ============================= */
/* 🔹 SLICE                      */
/* ============================= */

const profileSlice = createSlice({
  name: 'profile',
  initialState: {
    user: null,
    loading: false,
    success: false,
    error: null,
  },
  reducers: {
    setUserProfile: (state, action) => {
      state.user = action.payload;
    },
    clearProfileStatus: (state) => {
      state.success = false;
      state.error = null;
    },
    clearProfile: (state) => {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder

      /* ================= GET PROFILE ================= */

      .addCase(getProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        console.log(action.payload,"profile>>>>>>>>>>>>>>>>>>>>profile<<<<<<<<<<<<<<<<<")
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ================= UPDATE PROFILE ================= */

      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;

        // state.user = {
        //   ...state.user,
        //   ...action.payload,
        // };
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setUserProfile,
  clearProfileStatus,
  clearProfile,
} = profileSlice.actions;

export default profileSlice.reducer;