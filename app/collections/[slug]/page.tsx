import {notFound,redirect} from 'next/navigation';
import {looks} from '../../../domain/catalogue';
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!looks.some(look=>look.id===slug))notFound();redirect('/collections?look='+encodeURIComponent(slug))}