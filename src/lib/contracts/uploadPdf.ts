import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import {localCrm} from '../crm/config';
import {putFixtureObject} from '../crm/fixtureObject';

function client() {
    const endpoint = process.env.MINIO_ENDPOINT;
    if (!endpoint || !process.env.MINIO_ACCESS_KEY || !process.env.MINIO_SECRET_KEY) {
        return null;
    }
    return new S3Client({
        endpoint: `http://${endpoint}:${process.env.MINIO_PORT || '9000'}`,
        region: 'us-east-1',
        credentials: {
            accessKeyId: process.env.MINIO_ACCESS_KEY,
            secretAccessKey: process.env.MINIO_SECRET_KEY,
        },
        forcePathStyle: true,
    });
}

const BUCKET = process.env.MINIO_BUCKET || 'glitz-images';

export async function uploadContractPdf(key: string, pdfBytes: Uint8Array): Promise<void> {
    if(localCrm())return putFixtureObject(key,pdfBytes,'application/pdf');
    const minio = client();
    if (!minio) {
        throw new Error('File storage is not configured (MinIO env missing).');
    }
    await minio.send(
        new PutObjectCommand({
            Bucket: BUCKET,
            Key: key,
            Body: Buffer.from(pdfBytes),
            ContentType: 'application/pdf',
        })
    );
}

export async function uploadContractHtmlSnapshot(key: string, html: string): Promise<void> {
    if(localCrm())return putFixtureObject(key,Buffer.from(html),'text/html; charset=utf-8');
    const minio = client();
    if (!minio) {
        throw new Error('File storage is not configured (MinIO env missing).');
    }
    await minio.send(
        new PutObjectCommand({
            Bucket: BUCKET,
            Key: key,
            Body: Buffer.from(html, 'utf8'),
            ContentType: 'text/html; charset=utf-8',
        })
    );
}
