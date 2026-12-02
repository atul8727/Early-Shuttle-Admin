import { Provider as ReduxProvider } from 'react-redux';
import { Toaster } from 'sonner';
import { store } from '@/store/index';
import { ThemeProvider, useTheme } from './ThemeProvider';
import { TooltipProvider } from '@/components/ui/Tooltip';

function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: 'es-toast',
          title: 'es-toast-title',
          description: 'es-toast-description',
        },
      }}
    />
  );
}

export function AppProviders({ children }) {
  return (
    <ReduxProvider store={store}>
      <ThemeProvider>
        <TooltipProvider>
          {children}
          <ThemedToaster />
        </TooltipProvider>
      </ThemeProvider>
    </ReduxProvider>
  );
}
