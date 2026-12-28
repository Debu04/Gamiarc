import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken, getAuthConfigurationStatus } from '../../lib/ads/server/adminAuth';
import './admin-dashboard.css';
import AdminCenterShell from '../../components/admin/AdminCenterShell';

export const metadata = {
  title: 'Admin Center',
  description: 'GamiArc protected administration and advertising management center.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const token = (await cookies()).get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminSessionToken(token)) return <AdminCenterShell locked configured={getAuthConfigurationStatus().configured} />;
  return <AdminCenterShell />;
}
