import React from 'react';
import {View, StyleSheet} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';

/**
 * Universal Skeleton Loader Component
 * 
 * @param {string} type - Type of skeleton: 'category', 'subcategory', 'productCard', 
 *                        'productList', 'searchItem', 'banner', 'sidebarCategory'
 * @param {number} count - Number of skeleton items to render (default: 3)
 * @param {object} style - Additional styles to apply
 */
const SkeletonLoader = ({type = 'productCard', count = 3, style}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'category':
        return (
          <View style={[styles.categoryContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={12}>
                <View style={styles.categoryItem}>
                  <View style={styles.categoryIcon} />
                  <View style={styles.categoryLabel} />
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'subcategory':
        return (
          <View style={[styles.subcategoryContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={16}>
                <View style={styles.subcategoryCard}>
                  <View style={styles.subcategoryImage} />
                  <View style={styles.subcategoryText} />
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'productCard':
        return (
          <View style={[styles.productCardContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={18}>
                <View style={styles.productCard}>
                  <View style={styles.discountBadge} />
                  <View style={styles.productImage} />
                  <View style={styles.productName} />
                  <View style={styles.productRating} />
                  <View style={styles.productPriceRow}>
                    <View style={styles.productPrice} />
                    <View style={styles.productMrp} />
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'productList':
        return (
          <View style={[styles.productListContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={18}>
                <View style={styles.productListItem}>
                  <View style={styles.productListImage} />
                  <View style={styles.productListContent}>
                    <View style={styles.productListName} />
                    <View style={styles.productListPrice} />
                    <View style={styles.productListButton} />
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'searchItem':
        return (
          <View style={[styles.searchContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={16}>
                <View style={styles.searchCard}>
                  <View style={styles.searchImage} />
                  <View style={styles.searchContent}>
                    <View style={styles.searchTitle} />
                    <View style={styles.searchSubtitle} />
                    <View style={styles.searchBadgeRow}>
                      <View style={styles.searchBadge} />
                      <View style={styles.searchTagline} />
                    </View>
                  </View>
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      case 'banner':
        return (
          <SkeletonPlaceholder borderRadius={12}>
            <View style={[styles.banner, style]}>
              <View style={styles.bannerLeft}>
                <View style={styles.bannerText1} />
                <View style={styles.bannerText2} />
                <View style={styles.bannerText3} />
                <View style={styles.bannerText4} />
                <View style={styles.bannerText5} />
              </View>
              <View style={styles.bannerImage} />
              <View style={styles.bannerRight}>
                <View style={styles.bannerOff} />
                <View style={styles.bannerOffText} />
                <View style={styles.bannerButton} />
              </View>
            </View>
          </SkeletonPlaceholder>
        );

      case 'sidebarCategory':
        return (
          <View style={[styles.sidebarContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={14}>
                <View style={styles.sidebarItem}>
                  <View style={styles.sidebarIcon} />
                  <View style={styles.sidebarText} />
                </View>
              </SkeletonPlaceholder>
            ))}
          </View>
        );

      default:
        return (
          <View style={[styles.defaultContainer, style]}>
            {Array.from({length: count}).map((_, index) => (
              <SkeletonPlaceholder key={index} borderRadius={8}>
                <View style={styles.defaultItem} />
              </SkeletonPlaceholder>
            ))}
          </View>
        );
    }
  };

  return renderSkeleton();
};

const styles = StyleSheet.create({
  // Category (Top Tabs)
  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  categoryItem: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  categoryIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginBottom: 4,
  },
  categoryLabel: {
    width: 50,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },

  // Subcategory (Grid)
  subcategoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 10,
  },
  subcategoryCard: {
    width: '30%',
    backgroundColor: '#FFF5EA',
    borderRadius: 16,
    alignItems: 'center',
    padding: 10,
    marginBottom: 12,
  },
  subcategoryImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 6,
  },
  subcategoryText: {
    width: 60,
    height: 12,
    borderRadius: 6,
    marginTop: 6,
  },

  // Product Card (Horizontal Scroll)
  productCardContainer: {
    flexDirection: 'row',
    paddingHorizontal: 0,
  },
  productCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 12,
    marginLeft: 16,
    marginBottom: 16,
    elevation: 5,
  },
  discountBadge: {
    width: 50,
    height: 20,
    borderRadius: 8,
    marginBottom: 8,
  },
  productImage: {
    width: 110,
    height: 110,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  productName: {
    width: '80%',
    height: 14,
    borderRadius: 7,
    marginBottom: 4,
  },
  productRating: {
    width: 40,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  productPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productPrice: {
    width: 50,
    height: 16,
    borderRadius: 8,
  },
  productMrp: {
    width: 40,
    height: 12,
    borderRadius: 6,
    marginLeft: 8,
  },

  // Product List (Grid - 2 columns)
  productListContainer: {
    flex: 1,
    paddingHorizontal: 6,
  },
  productListItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 12,
    margin: 6,
    flexDirection: 'row',
    elevation: 4,
  },
  productListImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginRight: 12,
  },
  productListContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  productListName: {
    width: '80%',
    height: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  productListPrice: {
    width: 60,
    height: 14,
    borderRadius: 7,
    marginBottom: 8,
  },
  productListButton: {
    width: 80,
    height: 34,
    borderRadius: 10,
  },

  // Search Item
  searchContainer: {
    padding: 14,
  },
  searchCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    elevation: 3,
  },
  searchImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
  },
  searchContent: {
    flex: 1,
    justifyContent: 'center',
  },
  searchTitle: {
    width: '70%',
    height: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  searchSubtitle: {
    width: '50%',
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  searchBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchBadge: {
    width: 50,
    height: 20,
    borderRadius: 8,
    marginRight: 8,
  },
  searchTagline: {
    width: 100,
    height: 12,
    borderRadius: 6,
  },

  // Banner
  banner: {
    backgroundColor: '#e78412',
    padding: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 40,
  },
  bannerLeft: {
    flex: 1,
  },
  bannerText1: {
    width: 120,
    height: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  bannerText2: {
    width: 150,
    height: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  bannerText3: {
    width: 100,
    height: 14,
    borderRadius: 7,
    marginBottom: 4,
  },
  bannerText4: {
    width: 120,
    height: 32,
    borderRadius: 16,
    marginBottom: 4,
  },
  bannerText5: {
    width: 140,
    height: 12,
    borderRadius: 6,
  },
  bannerImage: {
    width: 100,
    height: 120,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  bannerRight: {
    alignItems: 'center',
  },
  bannerOff: {
    width: 50,
    height: 40,
    borderRadius: 8,
    marginBottom: 4,
  },
  bannerOffText: {
    width: 30,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  bannerButton: {
    width: 80,
    height: 30,
    borderRadius: 20,
  },

  // Sidebar Category
  sidebarContainer: {
    width: 90,
    marginRight: 10,
  },
  sidebarItem: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: '#F5F5F5',
  },
  sidebarIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginBottom: 6,
  },
  sidebarText: {
    width: 60,
    height: 12,
    borderRadius: 6,
  },

  // Default
  defaultContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  defaultItem: {
    width: 100,
    height: 100,
    borderRadius: 8,
    margin: 8,
  },
});

export default SkeletonLoader;
