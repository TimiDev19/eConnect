import {AdminDashboard} from '@/components/admin';
export const metadata={title:'Admin Dashboard',robots:{index:false,follow:false}};
export default function Admin(){return <main className="admin-page"><AdminDashboard/></main>}
