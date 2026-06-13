import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProductById, deleteProduct } from '../../services/productService';
import type { Product } from '../../types/product.types';
import { ArrowLeft, Edit2, Trash2, Tag } from 'lucide-react';

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (!id) return;
        const data = await getProductById(Number(id));
        setProduct(data);
      } catch (err) {
        setError('Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleDelete = async () => {
    if (!product || !window.confirm('Are you sure you want to delete this product?')) return;
    
    setIsDeleting(true);
    try {
      await deleteProduct(product.id);
      navigate('/products');
    } catch (err) {
      alert('Could not delete product. Please try again.');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 mb-4">{error || 'Product not found.'}</p>
        <Link to="/products" className="text-blue-600 hover:underline">Return to Inventory</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link 
        to="/products" 
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Inventory
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          
          {/* Image Section */}
          <div className="bg-white p-8 border-b md:border-b-0 md:border-r border-slate-200 flex items-center justify-center min-h-[300px]">
            <img 
              src={product.image} 
              alt={product.title} 
              className="max-w-full max-h-[400px] object-contain drop-shadow-sm"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://placehold.co/400x400/f8fafc/94a3b8?text=Image';
              }}
            />
          </div>

          {/* Details Section */}
          <div className="p-8 flex flex-col">
            <div className="mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 uppercase tracking-wider">
                <Tag size={12} />
                {product.category}
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              {product.title}
            </h1>
            
            <div className="text-3xl font-bold text-slate-900 mb-6">
              ${Number(product.price).toFixed(2)}
            </div>
            
            <div className="prose prose-slate prose-sm mb-8 flex-1">
              <p className="text-slate-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="flex gap-4 pt-6 border-t border-slate-100">
              <Link 
                to={`/products/${product.id}/edit`}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium py-3 px-4 rounded-xl transition-colors"
              >
                <Edit2 size={18} />
                Edit
              </Link>
              <button 
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-medium py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
              >
                {isDeleting ? (
                  <div className="animate-spin h-5 w-5 border-2 border-red-600 border-t-transparent rounded-full" />
                ) : (
                  <>
                    <Trash2 size={18} />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
