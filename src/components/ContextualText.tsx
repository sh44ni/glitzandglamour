import Link from 'next/link';
import type { ContentText } from '@/lib/seo/contentText';

export default function ContextualText({ value }: { value: ContentText }) {
  if (typeof value === 'string') return value;
  return value.map((part,i)=>typeof part==='string'?part:<Link key={i} href={part.href} className="contextual-service-link">{part.text}</Link>);
}
