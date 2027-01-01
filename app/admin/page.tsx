import {AdminDashboard} from '@/components/admin';
export const metadata={title:'Admin Dashboard',robots:{index:false,follow:false}};
export default function Admin(){return <main className="container page-content"><h1 style={{font:'500 40px Georgia'}}>Committee dashboard</h1><AdminDashboard/></main>}
