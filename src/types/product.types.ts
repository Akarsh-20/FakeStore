export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  isLocal?: boolean; // Flag to identify products created locally
}

export type ProductFormData = Omit<Product, 'id' | 'isLocal'>;
