import CrmAuthScreen from '@/components/admin/CrmAuthScreen';
import {localCrm} from '@/lib/crm/config';
export default function Setup(){return <CrmAuthScreen mode="setup" localPreview={localCrm()}/>;}
