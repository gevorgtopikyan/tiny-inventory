import { Link, useLocation } from 'react-router-dom';
import { Store, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Header() {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="border-b bg-background">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl">
              <Package className="h-6 w-6" />
              Tiny Inventory
            </Link>
            <nav className="flex gap-4">
              <Link
                to="/stores"
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  isActive('/stores')
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
              >
                <Store className="h-4 w-4" />
                Stores
              </Link>
              <Link
                to="/products"
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  isActive('/products')
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                )}
              >
                <Package className="h-4 w-4" />
                Products
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
