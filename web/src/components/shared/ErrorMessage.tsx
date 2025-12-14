import { AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ErrorMessageProps {
  message?: string;
  title?: string;
}

export function ErrorMessage({ message = 'Something went wrong', title = 'Error' }: ErrorMessageProps) {
  return (
    <Card className="border-destructive">
      <CardContent className="flex items-center gap-3 p-6">
        <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
        <div>
          <h3 className="font-semibold text-destructive">{title}</h3>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      </CardContent>
    </Card>
  );
}
