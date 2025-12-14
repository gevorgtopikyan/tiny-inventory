import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ProductFormDialog } from './ProductFormDialog';
import { DeleteConfirmDialog } from '@/components/DeleteConfirmDialog';
import { useDeleteProduct } from '@/hooks/useProducts';
import { useToast } from '@/components/ui/use-toast';
import { type Product } from '@/types/product';
import { formatCurrency } from '@/lib/utils';

interface ProductItemProps {
  product: Product;
}

export function ProductItem({ product }: ProductItemProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const deleteProduct = useDeleteProduct();
  const { toast } = useToast();

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditOpen(true);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteProduct.mutateAsync(product.id);
      toast({
        title: 'Product deleted',
        description: `${product.name} has been deleted successfully.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete product. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleEditSuccess = () => {
    toast({
      title: 'Product updated',
      description: 'Product has been updated successfully.',
    });
  };

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow group relative">
        <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 bg-white/90 hover:bg-white"
            onClick={handleEditClick}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 bg-white/90 hover:bg-white hover:text-red-600"
            onClick={handleDeleteClick}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <CardHeader>
          <CardTitle className="text-lg">{product.name}</CardTitle>
          <CardDescription>{product.category}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Price</span>
              <span className="font-semibold">{formatCurrency(Number(product.price))}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Stock</span>
              <span
                className={`font-medium ${
                  product.quantity < 10 ? 'text-destructive' : 'text-foreground'
                }`}
              >
                {product.quantity} units
              </span>
            </div>
            <div className="pt-2 border-t">
              {product.store ? (
                <p className="text-xs text-muted-foreground">{product.store.name}</p>
              ) : (
                <span className="inline-flex items-center px-2 py-1 rounded-md bg-yellow-100 text-yellow-800 text-xs font-medium">
                  No Store
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <ProductFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        product={product}
        onSuccess={handleEditSuccess}
      />

      <DeleteConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Product"
        itemName={product.name}
        onConfirm={handleDeleteConfirm}
        isDeleting={deleteProduct.isPending}
      />
    </>
  );
}
