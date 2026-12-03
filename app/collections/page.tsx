import {looks} from '../../domain/catalogue';
import Studio from '../studio/view';
import {pageMetadata} from '../../lib/seo';
export const metadata=pageMetadata('/collections','Cabin Collection in Live 3D',`Explore all ${looks.length} VERTRA cabin designs in live 3D. Browse finishes, look inside and share your number to customise your cabin.`);
export default function Page(){return <Studio/>}
