export type ContentText = string | readonly (string | { text: string; href: '/services/nails' | '/services/hair' | '/services/facials' })[];
export function plainContent(value: ContentText): string { return typeof value === 'string' ? value : value.map(part => typeof part==='string'?part:part.text).join(''); }
