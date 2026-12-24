import type { Metadata } from 'expo-router/server';
import { NAME } from './brand';

/** What a browser tab, a search result and a shared link show for a page. */
export const pageMeta = (title: string, description = 'Practise interviews, everyday English and hard conversations out loud with AI characters, and get a score.'): Metadata => ({ title, description, openGraph: { title, description, siteName: NAME } });
