import axiosInstance from './axiosInstance';
import type { Product, ProductFormData } from '../types/product.types';

const LOCAL_PRODUCTS_KEY = 'fakestore_local_products';

const getLocalProducts = (): Product[] => {
  const data = localStorage.getItem(LOCAL_PRODUCTS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveLocalProducts = (products: Product[]) => {
  localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
};

export const getProducts = async (): Promise<Product[]> => {
  const response = await axiosInstance.get<Product[]>('/products');
  const apiProducts = response.data;
  
  const localProducts = getLocalProducts();
  
  // Merge API products with local products
  // Local products override API products with the same ID (for edits)
  const productMap = new Map<number, Product>();
  
  apiProducts.forEach(p => productMap.set(p.id, p));
  localProducts.forEach(p => productMap.set(p.id, p));
  
  return Array.from(productMap.values());
};

export const getProductById = async (id: number): Promise<Product> => {
  const localProducts = getLocalProducts();
  const localProduct = localProducts.find(p => p.id === id);
  if (localProduct) return localProduct;

  const response = await axiosInstance.get<Product>(`/products/${id}`);
  return response.data;
};

export const createProduct = async (data: ProductFormData): Promise<Product> => {
  // Call API to satisfy requirement
  const response = await axiosInstance.post<Product>('/products', data);
  
  // Create a local product with a timestamp-based ID to ensure it's unique
  const newProduct: Product = {
    ...data,
    id: Date.now(),
    isLocal: true,
  };
  
  const localProducts = getLocalProducts();
  saveLocalProducts([...localProducts, newProduct]);
  
  return newProduct;
};

export const updateProduct = async (id: number, data: ProductFormData): Promise<Product> => {
  // Call API to satisfy requirement
  await axiosInstance.put<Product>(`/products/${id}`, data);
  
  const updatedProduct: Product = {
    ...data,
    id,
    isLocal: true,
  };
  
  const localProducts = getLocalProducts();
  const existingIndex = localProducts.findIndex(p => p.id === id);
  
  if (existingIndex >= 0) {
    localProducts[existingIndex] = updatedProduct;
  } else {
    localProducts.push(updatedProduct);
  }
  
  saveLocalProducts(localProducts);
  return updatedProduct;
};

export const deleteProduct = async (id: number): Promise<void> => {
  // Call API to satisfy requirement
  await axiosInstance.delete(`/products/${id}`);
  
  const localProducts = getLocalProducts();
  const filtered = localProducts.filter(p => p.id !== id);
  
  // If we deleted an API product, we add a "tombstone" (a product with a special flag) 
  // or simply rely on state filtering in the UI. 
  // For simplicity, we'll just remove it from local. 
  // To completely hide API products on refresh, we can save deleted IDs.
  const deletedIds = JSON.parse(localStorage.getItem('fakestore_deleted_ids') || '[]');
  if (!deletedIds.includes(id)) {
    deletedIds.push(id);
    localStorage.setItem('fakestore_deleted_ids', JSON.stringify(deletedIds));
  }
  
  saveLocalProducts(filtered);
};

// Wrapper around getProducts to filter out deleted IDs
export const getActiveProducts = async (): Promise<Product[]> => {
  const products = await getProducts();
  const deletedIds: number[] = JSON.parse(localStorage.getItem('fakestore_deleted_ids') || '[]');
  return products.filter(p => !deletedIds.includes(p.id));
};
