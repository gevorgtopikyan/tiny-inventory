import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useStores, useDeleteStore } from '@/hooks/useStores';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ErrorMessage } from '@/components/shared/ErrorMessage';
import { EmptyState } from '@/components/shared/EmptyState';
import { StoreFormDialog } from './StoreFormDialog';
import { DeleteConfirmDialog } from '@/components/DeleteConfirmDialog';
import { useToast } from '@/components/ui/use-toast';
import type { Store } from '@/types/store';

export function StoresPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useStores(page, 10);
  const deleteStore = useDeleteStore();
  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | undefined>(undefined);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [storeToDelete, setStoreToDelete] = useState<Store | undefined>(undefined);

  const handleCreateClick = () => {
    setEditingStore(undefined);
    setIsFormOpen(true);
  };

  const handleEditClick = (e: React.MouseEvent, store: Store) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingStore(store);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, store: Store) => {
    e.preventDefault();
    e.stopPropagation();
    setStoreToDelete(store);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!storeToDelete) return;

    try {
      await deleteStore.mutateAsync(storeToDelete.id);
      toast({
        title: 'Store deleted',
        description: `${storeToDelete.name} has been deleted successfully.`,
      });
      setStoreToDelete(undefined);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete store. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleFormSuccess = () => {
    toast({
      title: editingStore ? 'Store updated' : 'Store created',
      description: editingStore
        ? 'Store has been updated successfully.'
        : 'New store has been created successfully.',
    });
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={(error as any).message} />;
  if (!data || data.data.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Stores</h1>
            <p className="text-muted-foreground">Manage your store locations</p>
          </div>
          <Button onClick={handleCreateClick}>
            <Plus className="h-4 w-4 mr-2" />
            Add Store
          </Button>
        </div>
        <EmptyState title="No stores found" message="Get started by creating your first store" />
        <StoreFormDialog
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          store={editingStore}
          onSuccess={handleFormSuccess}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Stores</h1>
          <p className="text-muted-foreground">Manage your store locations</p>
        </div>
        <Button onClick={handleCreateClick}>
          <Plus className="h-4 w-4 mr-2" />
          Add Store
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.data.map((store) => (
          <Link key={store.id} to={`/stores/${store.id}`}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full group relative">
              <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 bg-white/90 hover:bg-white"
                  onClick={(e) => handleEditClick(e, store)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 bg-white/90 hover:bg-white hover:text-red-600"
                  onClick={(e) => handleDeleteClick(e, store)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <CardHeader>
                <CardTitle>{store.name}</CardTitle>
                <CardDescription>{store.location}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  <p>Products: {store._count?.products || 0}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {data.meta.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={!data.meta.hasPreviousPage}
          >
            Previous
          </Button>
          <span className="flex items-center px-4">
            Page {data.meta.currentPage} of {data.meta.totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage((p) => p + 1)}
            disabled={!data.meta.hasNextPage}
          >
            Next
          </Button>
        </div>
      )}

      <StoreFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        store={editingStore}
        onSuccess={handleFormSuccess}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Store"
        itemName={storeToDelete?.name}
        onConfirm={handleDeleteConfirm}
        isDeleting={deleteStore.isPending}
      />
    </div>
  );
}
