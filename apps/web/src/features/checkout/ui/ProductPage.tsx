import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useProducts } from '../hooks/useProducts.js';
import { addToCart } from '@/slices/cartSlice.js';
import { setScreen } from '@/slices/uiSlice.js';
import { Button } from '@/shared/ui/Button.js';
import { Layout } from '@/shared/ui/Layout.js';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card.js';
import { Badge } from '@/shared/ui/Badge.js';

interface ProductPageProps {
  onAddToCart: (productId: string, quantity: number, totalAmount: number, currency: string) => void;
}

export function ProductPage({ onAddToCart }: ProductPageProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { data: productsRaw, isLoading, error } = useProducts();
  const products: { id: string; name: string; price: string; currency: string; stock: number }[] = productsRaw ?? [];

  const handleAddToCart = (product: { id: string; name: string; price: string; currency: string; stock: number }) => {
    const totalAmount = parseInt(product.price, 10);
    dispatch(addToCart({ productId: product.id, quantity: 1 }));
    dispatch(setScreen('cardDelivery'));
    onAddToCart(product.id, 1, totalAmount, product.currency);
    navigate('/card-delivery');
  };

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-medium text-md-onSurface mb-2">Error loading products</h2>
          <p className="text-md-onSurfaceVariant mb-4">{error.message}</p>
          <Button onClick={() => window.location.reload()} icon="refresh" iconPosition="leading">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading || !products) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-md-primary"></div>
      </div>
    );
  }

  return (
    <Layout>
      <div className="max-w-[840px] mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-md-onSurface mb-1">Products</h1>
            <p className="text-md-onSurfaceVariant">Choose your items to checkout</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id} padding="md">
              <CardHeader>
                <CardTitle className="text-lg">{product.name}</CardTitle>
                <Badge variant="outline" className="mt-2">
                  {product.stock > 0 ? `Stock: ${product.stock}` : 'Out of stock'}
                </Badge>
              </CardHeader>
              <CardContent className="mt-4">
                <div className="text-md-onSurface font-medium text-lg mb-2">
                  {new Intl.NumberFormat('es-CO', {
                    style: 'currency',
                    currency: product.currency,
                  }).format(parseInt(product.price, 10) / 100)}
                </div>
                <Button
                  variant="outlined"
                  onClick={() => handleAddToCart(product)}
                  disabled={product.stock <= 0}
                  icon="add"
                  iconPosition="trailing"
                >
                  {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
