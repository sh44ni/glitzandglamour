import CrmSessionProvider from '@/components/admin/CrmSessionProvider';
import type { Metadata } from 'next';
import AdminLayoutClient from './AdminLayoutClient';
export const dynamic='force-dynamic';

export const metadata: Metadata = {
    title: 'Admin Dashboard | Glitz & Glamour Studio',
    robots: {
        index: false,
        follow: false,
        nocache: true,
        noarchive: true,
    },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return <CrmSessionProvider><AdminLayoutClient>{children}</AdminLayoutClient></CrmSessionProvider>;
}
