import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { apiFetch } from '../utils/api';

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number | string; 
  sizes: string[];
  rating: number;
  sales?: number;
  [key: string]: any; 
}

interface ProductContextType {
  products: Product[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  loading: boolean;
  fetchProducts: (page?: number, size?: number) => Promise<void>;
  searchProducts: (name: string) => Promise<void>;
  filterProductsByCategory: (category: string) => Promise<void>;
  fetchAveragePrice: () => Promise<number>;
  fetchCountByCategory: () => Promise<Record<string, number>>;
  getProductById: (id: number | string) => Promise<Product | null>;
  addProduct: (product: Omit<Product, 'id'>) => Promise<Product | null>;
  updateProduct: (id: number | string, updatedProduct: Partial<Product>) => Promise<Product | null>;
  deleteProduct: (id: number | string) => Promise<boolean>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(false);

  const logSecurityAction = async (action: string, method: string, url: string, details?: any) => {
    if (!user) return;
    try {
      await apiFetch(`/api/security/log?username=${user.username}&role=${user.role}&action=${action}&method=${method}&url=${url}`, {
        method: 'POST',
        body: JSON.stringify(details || {})
      });
    } catch (e) { console.error("Logging failed", e); }
  };

  const fetchProducts = useCallback(async (page = 0, size = 100) => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/products?page=${page}&size=${size}`);
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();
      setProducts(data.content || []);
      setTotalElements(data.totalElements || 0);
      setTotalPages(data.totalPages || 0);
      setCurrentPage(data.page || 0);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchProducts = async (name: string) => {
    if (!name) {
      await fetchProducts();
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch(`/api/products/search?name=${encodeURIComponent(name)}`);
      if (!res.ok) throw new Error('Failed to search products');
      const data = await res.json();
      setProducts(data || []);
      setTotalElements(data.length || 0);
      setTotalPages(1);
      setCurrentPage(0);
    } catch (err) {
      console.error('Error searching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterProductsByCategory = async (category: string) => {
    if (!category || category === "All") {
      await fetchProducts();
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch(`/api/products/filter/category?category=${encodeURIComponent(category)}`);
      if (!res.ok) throw new Error('Failed to filter products');
      const data = await res.json();
      setProducts(data || []);
      setTotalElements(data.length || 0);
      setTotalPages(1);
      setCurrentPage(0);
    } catch (err) {
      console.error('Error filtering products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const fetchAveragePrice = async (): Promise<number> => {
    try {
      const res = await apiFetch(`/api/products/statistics/average-price`);
      if (!res.ok) return 0;
      const data = await res.json();
      return data.averagePrice || 0;
    } catch (err) {
      console.error('Error fetching average price:', err);
      return 0;
    }
  };

  const fetchCountByCategory = async (): Promise<Record<string, number>> => {
    try {
      const res = await apiFetch(`/api/products/statistics/count-by-category`);
      if (!res.ok) return {};
      return await res.json();
    } catch (err) {
      console.error('Error fetching count by category:', err);
      return {};
    }
  };

  const getProductById = async (id: number | string): Promise<Product | null> => {
    try {
      const res = await apiFetch(`/api/products/${id}`);
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      console.error('Error fetching product by id:', err);
      return null;
    }
  };

  const addProduct = async (product: Omit<Product, 'id'>): Promise<Product | null> => {
    try {
      const res = await apiFetch(`/api/products`, {
        method: 'POST',
        body: JSON.stringify(product),
      });
      if (!res.ok) throw new Error('Failed to create product');
      const created = await res.json();
      logSecurityAction("CREATE_PRODUCT", "POST", "/api/products", product);
      await fetchProducts(); 
      return created;
    } catch (err) {
      console.error('Error creating product:', err);
      return null;
    }
  };

  const updateProduct = async (id: number | string, updatedProduct: Partial<Product>): Promise<Product | null> => {
    try {
      const res = await apiFetch(`/api/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updatedProduct),
      });
      if (!res.ok) throw new Error('Failed to update product');
      const updated = await res.json();
      logSecurityAction("UPDATE_PRODUCT", "PUT", `/api/products/${id}`, updatedProduct);
      await fetchProducts(); 
      return updated;
    } catch (err) {
      console.error('Error updating product:', err);
      return null;
    }
  };

  const deleteProduct = async (id: number | string): Promise<boolean> => {
    try {
      const res = await apiFetch(`/api/products/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete product');
      logSecurityAction("DELETE_PRODUCT", "DELETE", `/api/products/${id}`, { id });
      await fetchProducts(); 
      return true;
    } catch (err) {
      console.error('Error deleting product:', err);
      return false;
    }
  };

  return (
    <ProductContext.Provider value={{ 
      products, totalElements, totalPages, currentPage, loading,
      fetchProducts, searchProducts, filterProductsByCategory, fetchAveragePrice, fetchCountByCategory, getProductById, addProduct, updateProduct, deleteProduct 
    }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts needs to be used within a ProductProvider');
  }
  return context;
}