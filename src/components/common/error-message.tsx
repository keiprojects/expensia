import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  variant?: 'inline' | 'card';
  showIcon?: boolean;
}

export function ErrorMessage({ 
  message, 
  onRetry, 
  variant = 'inline',
  showIcon = true 
}: ErrorMessageProps) {
  if (variant === 'card') {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        {showIcon && <AlertCircle className="h-12 w-12 text-destructive mb-4" />}
        <p className="text-muted-foreground mb-4">{message}</p>
        {onRetry && (
          <Button onClick={onRetry} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        )}
      </div>
    );
  }

  return (
    <Alert variant="destructive">
      {showIcon && <AlertCircle className="h-4 w-4" />}
      <AlertDescription className="flex items-center justify-between">
        <span>{message}</span>
        {onRetry && (
          <Button onClick={onRetry} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}