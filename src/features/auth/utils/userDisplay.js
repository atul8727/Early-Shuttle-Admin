/**
 * The shape of the /admin/auth/me profile is not documented, so read the common field names defensively.
 * Adjust here once the real shape is confirmed.
 */
export function getUserDisplay(user) {
  const name =
    user?.name ||
    user?.full_name ||
    user?.fullName ||
    [user?.first_name, user?.last_name].filter(Boolean).join(' ') ||
    '';
  const email = user?.email || '';
  const label = name || email || 'Admin';
  const initials =
    label
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'A';
  return { name, email, label, initials };
}
