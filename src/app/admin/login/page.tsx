import CrmAuthScreen from '@/components/admin/CrmAuthScreen';
import {localCrm} from '@/lib/crm/config';
export default function Login(){return <CrmAuthScreen mode="login" localPreview={localCrm()}/>;}
