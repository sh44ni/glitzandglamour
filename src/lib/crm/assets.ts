import {prisma} from '../prisma';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
export async function walletBanner(){
 const asset=await prisma.managedAsset.findUnique({where:{id:'wallet-banner'}});if(!asset)return null;
 if(!/^[a-f0-9]{64}\.png$/.test(asset.storageKey)||!process.env.CRM_ASSET_DIR)throw Error('Invalid managed asset');return readFile(path.join(process.env.CRM_ASSET_DIR,asset.storageKey));
}
