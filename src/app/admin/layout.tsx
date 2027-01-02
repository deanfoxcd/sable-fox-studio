import AdminNav from '@/app/_components/adminNav';

interface AdminLayoutProps {
  children: React.ReactNode;
}

// Navigation only: access to /admin is guarded by the middleware
export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <>
      {children}
      <AdminNav />
    </>
  );
}
