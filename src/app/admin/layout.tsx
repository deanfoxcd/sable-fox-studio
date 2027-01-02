import AdminNav from '@/app/_components/adminNav';

// Navigation only: access to /admin is guarded by the middleware
export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <AdminNav />
    </>
  );
}
