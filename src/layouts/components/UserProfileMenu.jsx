import { LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/Avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getUserDisplay } from '@/features/auth/utils/userDisplay';

export function UserProfileMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { name, email, label, initials } = getUserDisplay(user);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
    toast.success('You have been signed out.');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account menu"
          className="flex items-center gap-2.5 rounded-full p-0.5 pr-1 hover:bg-muted sm:pr-3"
        >
          <Avatar initials={initials} />
          <span className="hidden max-w-36 truncate text-sm font-semibold sm:block">{label}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64">
        <DropdownMenuLabel className="space-y-0.5 font-normal">
          <p className="truncate text-sm font-semibold text-foreground">{name || 'Signed in as'}</p>
          {email && <p className="truncate text-xs text-muted-foreground">{email}</p>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>
          <Settings aria-hidden="true" />
          Profile settings (soon)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={handleLogout}>
          <LogOut aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
