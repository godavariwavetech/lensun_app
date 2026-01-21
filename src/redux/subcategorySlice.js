import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  list: [
    // {id: 1, title: 'Rice, Atta & Grains', image: require('../../assets/cat1.png')},
    // {id: 2, title: 'Pulses & Masalas', image: require('../../assets/cat2.png')},
    // {id: 3, title: 'Dairy & Eggs', image: require('../../assets/cat3.png')},
    // {id: 4, title: 'Oils, Salt & Sugar', image: require('../../assets/cat4.png')},
  ],
};

const subcategorySlice = createSlice({
  name: 'subcategories',
  initialState,
  reducers: {},
});

export default subcategorySlice.reducer;