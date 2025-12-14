import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useCreateStore, useUpdateStore } from '@/hooks/useStores';
import type { Store } from '@/types/store';

const storeSchema = z.object({
  name: z.string().min(1, 'Store name is required').max(100, 'Name too long'),
  location: z.string().min(1, 'Location is required').max(200, 'Location too long'),
});

type StoreFormData = z.infer<typeof storeSchema>;

interface StoreFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  store?: Store;
  onSuccess?: () => void;
}

export function StoreFormDialog({ open, onOpenChange, store, onSuccess }: StoreFormDialogProps) {
  const isEditing = !!store;
  const createStore = useCreateStore();
  const updateStore = useUpdateStore();

  const form = useForm<StoreFormData>({
    resolver: zodResolver(storeSchema),
    defaultValues: {
      name: store?.name || '',
      location: store?.location || '',
    },
  });

  const { handleSubmit, reset } = form;

  useEffect(() => {
    if (store) {
      reset({
        name: store.name,
        location: store.location,
      });
    } else {
      reset({
        name: '',
        location: '',
      });
    }
  }, [store, reset, open]);

  const onSubmit = async (data: StoreFormData) => {
    try {
      if (isEditing) {
        await updateStore.mutateAsync({ id: store.id, data });
      } else {
        await createStore.mutateAsync(data);
      }
      onOpenChange(false);
      reset();
      onSuccess?.();
    } catch (error) {
      console.error('Failed to save store:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Store' : 'Create New Store'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the store information below.'
              : 'Add a new store to your inventory system.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Store Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Downtown Electronics Hub" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Main St, New York, NY 10001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
