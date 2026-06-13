import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getActiveProducts, deleteProduct } from '../../services/productService';
import type { Product } from '../../types/product.types';
import { Edit2, Trash2, Eye } from 'lucide-react';

const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getActiveProducts();
        setProducts(data);
      } catch (err) {
        console.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    setDeletingId(id);
    try {
      await deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      console.error('Failed to delete product');
      alert('Could not delete product. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 sm:p-8 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Inventory</h1>
            <p className="text-slate-500 text-sm mt-1">Manage your store products</p>
          </div>
          <Link 
            to="/products/new" 
            className="sm:hidden w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl transition-colors shadow-sm"
          >
            + Add Product
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="py-4 px-6 text-slate-500 font-semibold text-sm">ID</th>
              <th className="py-4 px-6 text-slate-500 font-semibold text-sm">Product</th>
              <th className="py-4 px-6 text-slate-500 font-semibold text-sm">Category</th>
              <th className="py-4 px-6 text-slate-500 font-semibold text-sm">Price</th>
              <th className="py-4 px-6 text-slate-500 font-semibold text-sm text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                <td className="py-4 px-6 text-slate-400 font-mono text-sm whitespace-nowrap">
                  #{product.id.toString().slice(-4)}
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 flex-shrink-0 bg-white rounded-lg border border-slate-200 p-1 flex items-center justify-center overflow-hidden">
                      <img 
                        src={product.image} 
                        alt={product.title} 
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/150x150/f8fafc/94a3b8?text=Image';
                        }}
                      />
                    </div>
                    <div className="font-medium text-slate-900 line-clamp-2 max-w-[250px]" title={product.title}>
                      {product.title}
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6 text-slate-500 capitalize whitespace-nowrap">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                    {product.category}
                  </span>
                </td>
                <td className="py-4 px-6 text-slate-900 font-semibold whitespace-nowrap">
                  ${Number(product.price).toFixed(2)}
                </td>
                <td className="py-4 px-6 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-3">
                    <Link 
                      to={`/products/${product.id}`} 
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View"
                    >
                      <Eye size={18} />
                    </Link>
                    <Link 
                      to={`/products/${product.id}/edit`} 
                      className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </Link>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      disabled={deletingId === product.id}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Delete"
                    >
                      {deletingId === product.id ? (
                        <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-500">
                  <div className="flex flex-col items-center gap-2">
                    <p>No products found in the store.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductsPage;
