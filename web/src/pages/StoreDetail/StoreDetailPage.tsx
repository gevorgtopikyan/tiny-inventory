import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, Plus } from 'lucide-react';
import { useStore, useStoreInventory } from '@/hooks/useStores';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ErrorMessage } from '@/components/shared/ErrorMessage';
import { ProductFormDialog } from '../Products/ProductFormDialog';
import { useToast } from '@/components/ui/use-toast';
import { formatCurrency, formatDate } from '@/lib/utils';

export function StoreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: store, isLoading, error } = useStore(id!);
  const { data: inventory } = useStoreInventory(id!);
  const { toast } = useToast();

  const [isProductFormOpen, setIsProductFormOpen] = useState(false);

  const handleAddProduct = () => {
    setIsProductFormOpen(true);
  };

  const handleProductFormSuccess = () => {
    toast({
      title: 'Product created',
      description: 'New product has been added to the store successfully.',
    });
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={(error as any).message} />;
  if (!store) return <ErrorMessage message="Store not found" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/stores">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{store.name}</h1>
          <p className="text-muted-foreground">{store.location}</p>
        </div>
        <Button onClick={handleAddProduct}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventory?.totalProducts || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(inventory?.totalInventoryValue || 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {inventory?.lowStockProducts?.length || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Created</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm">{formatDate(store.createdAt)}</div>
          </CardContent>
        </Card>
      </div>

      {inventory?.categoryBreakdown && (
        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
            <CardDescription>Products organized by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(inventory.categoryBreakdown).map(([category, stats]: [string, any]) => (
                <div key={category} className="flex items-center justify-between pb-2 border-b last:border-0">
                  <div>
                    <p className="font-medium">{category}</p>
                    <p className="text-sm text-muted-foreground">{stats.count} items</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(stats.totalValue)}</p>
                    <p className="text-sm text-muted-foreground">{stats.totalQuantity} units</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {inventory?.lowStockProducts && inventory.lowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Alert</CardTitle>
            <CardDescription>Products running low on inventory</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {inventory.lowStockProducts.map((product: any) => (
                <div key={product.id} className="flex items-center justify-between pb-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-destructive">{product.quantity} left</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(Number(product.price))}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <ProductFormDialog
        open={isProductFormOpen}
        onOpenChange={setIsProductFormOpen}
        defaultStoreId={id}
        onSuccess={handleProductFormSuccess}
      />
    </div>
  );
}
