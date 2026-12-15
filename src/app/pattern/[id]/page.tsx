import type { Metadata } from 'next';
import { PatternApp } from '@/components/PatternApp';
import { patternPageMetadata } from '@/lib/metadata';
import { patternOrder } from '@/lib/patterns';

// Each pattern page is a static page, with its own tags and card picture.
// The static export writes these pages only; a newer pattern name gets the
// wrong-page screen from the host.
export function generateStaticParams() {
  return patternOrder.map((id) => ({ id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  return patternPageMetadata(params.id);
}

export default function PatternPage() {
  return <PatternApp />;
}
