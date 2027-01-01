import type { Metadata } from 'next';
import './globals.css';
import { Header, Footer } from '@/components/chrome';
import { MotionProvider } from '@/components/motion';
const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const metadata: Metadata = {
 metadataBase: new URL(base),
 title: 'E-CONNECT 2027 | Global Face-to-Face Rotary E-Clubs Summit Barcelona',
 description: 'Join E-CONNECT 2027 in Barcelona on 27 June 2027 for the first Global Face-to-Face E-Clubs Summit. Connect, collaborate, share service projects, and strengthen the global Rotary E-Club community.',
 alternates: { canonical: '/' },
 openGraph: { title: 'E-CONNECT 2027', description: 'From Screens to Service — Face to Face.', images: ['/images/barcelona-city.webp'], type: 'website' }
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 const schema = {'@context':'https://schema.org','@type':'Event',name:'E-CONNECT 2027',startDate:'2027-06-27T18:00:00+02:00',endDate:'2027-06-27T23:00:00+02:00',eventAttendanceMode:'https://schema.org/MixedEventAttendanceMode',location:{'@type':'Place',name:'Hotel SB Plaza Europa',address:{'@type':'PostalAddress',addressLocality:'Barcelona',addressCountry:'ES'}},organizer:{'@type':'Organization',name:'E-CONNECT 2027 Planning Committee',email:'rotaryeclubsconnect@gmail.com'}};
 return <html lang="en"><body><link rel="preload" as="image" href="/images/barcelona-city.webp"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/><MotionProvider><Header/>{children}<Footer/></MotionProvider></body></html>
}
