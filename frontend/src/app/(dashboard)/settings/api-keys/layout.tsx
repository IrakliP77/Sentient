import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'API Keys | Sentient',
  description: 'Manage your API keys for programmatic access to Sentient',
  openGraph: {
    title: 'API Keys | Sentient',
    description: 'Manage your API keys for programmatic access to Sentient',
    type: 'website',
  },
};

export default async function APIKeysLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
