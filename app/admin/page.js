import AdminCenterShell from '../../components/admin/AdminCenterShell';

export const metadata = {
  title: 'Admin Center',
  description: 'GamiArc protected administration and advertising management center.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminCenterShell />;
}
