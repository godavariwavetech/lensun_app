import {useDispatch, useSelector} from 'react-redux';
import {addToCart} from '../redux/CartSlice';
import Toast from 'react-native-toast-message';
import {selectCartItems} from '../redux/CartSlice';

const useAddToCart = () => {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);

  const handleAddToCart = product => {
    console.log(product,"?>>>>>>>>>>>>>>>>>>PRIDUCT")
    // Normalize product data for all categories (grocery, meat, fish, vegetable)
    const price = Number(product.price) || Number(product.selling_price) || 0;
    const productId = product.id 
    const productName = product.name || product.item_name || 'Product';
    const productImage = product.image || product.item_image || null;

    if (!productId || price === 0) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Invalid product data',
        position: 'bottom',
        visibilityTime: 2000,
      });
      return;
    }

    // Extract variant/weight information
    // Priority: product.variant > product.weight > product.quantity (if string) > variants[0].quantity > null
    let variantValue = product.variant;
    if (!variantValue) {
      variantValue = product.weight || 
                     (typeof product.quantity === 'string' ? product.quantity : null) ||
                     product?.variants?.[0]?.quantity ||
                     null;
    }

    // Prepare normalized product for cart
    const normalizedProduct = {
      ...product,
      id: productId,
      name: productName,
      image: productImage,
      price: price,
      selling_price: product.selling_price || price,
      actual_price: product.actual_price || product.mrp || price,
      quantity: typeof product.quantity === 'string' ? 1 : (product.quantity || 1),
      variant: variantValue,
      category_id: product.category_id || null,
      sub_category_id: product.sub_category_id || null,
    };

    console.log(normalizedProduct,">>>>>>>>>>>>>>>>>normalizedProduct")

    // Check if product already exists in cart
    const existingItem = cartItems.find(item => item.id === normalizedProduct.id);

    if (existingItem) {
      // Item already in cart, increment quantity
      dispatch(addToCart(normalizedProduct));
      Toast.show({
        type: 'success',
        text1: 'Added to Cart',
        text2: `${productName} quantity updated`,
        position: 'bottom',
        visibilityTime: 2000,
      });
    } else {
      // New item added to cart
      dispatch(addToCart(normalizedProduct));
      Toast.show({
        type: 'success',
        text1: 'Added to Cart',
        text2: `${productName} added successfully`,
        position: 'bottom',
        visibilityTime: 2000,
      });
    }
  };

  return {handleAddToCart};
};

export default useAddToCart;
