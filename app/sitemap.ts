import type {MetadataRoute} from 'next';
import {titles} from '@/lib/content';
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000';return ['','privacy',...Object.keys(titles)].map(s=>({url:base+(s?'/'+s:'/')}))}
