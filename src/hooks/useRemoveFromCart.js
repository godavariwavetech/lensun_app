import {useCallback} from 'react';
import {useDispatch} from 'react-redux';
import {decrementQuantity, removeFromCart} from '../redux/CartSlice';
import Toast from 'react-native-toast-message';

const useRemoveFromCart = () => {
  const dispatch = useDispatch();

  const handleDecrementQuantity = useCallback(
    item => {
      if (!item || !item.name) {
        return;
      }

      // Check if this is the last item (quantity = 1)
      const isLastItem = item.quantity === 1;

      // Dispatch the decrement action
      dispatch(decrementQuantity({unique_code: item.unique_code, id: item.id}));

      // Show toast message only if completely removing the item
      if (isLastItem) {
        Toast.show({
          type: 'error',
          text1: 'Removed from Cart',
          text2: `${item.name} removed successfully`,
          position: 'bottom',
          visibilityTime: 2000,
        });
      }
    },
    [dispatch],
  );

  const handleRemoveFromCart = useCallback(
    item => {
      if (!item || !item.name) {
        return;
      }

      // Dispatch the remove action
      dispatch(removeFromCart({unique_code: item.unique_code, variant_id: item.variant_id}));

      Toast.show({
        type: 'error',
        text1: 'Removed from Cart',
        text2: `${item.name} removed successfully`,
        position: 'bottom',
        visibilityTime: 2000,
      });
    },
    [dispatch],
  );

  return {handleDecrementQuantity, handleRemoveFromCart};
};

export default useRemoveFromCart;
