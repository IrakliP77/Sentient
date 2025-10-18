import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Agent Conversation | Sentient',
  description: 'Interactive agent conversation powered by Sentient',
  openGraph: {
    title: 'Agent Conversation | Sentient',
    description: 'Interactive agent conversation powered by Sentient',
    type: 'website',
  },
};

export default async function AgentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
