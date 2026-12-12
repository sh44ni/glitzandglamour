import CrmAuthScreen from '@/components/admin/CrmAuthScreen';
import {localCrm} from '@/lib/crm/config';
export default function ForgotPassword(){return <CrmAuthScreen mode="reset" localPreview={localCrm()}/>;}
