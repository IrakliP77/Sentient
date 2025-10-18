'use client';

import { SectionHeader } from '@/components/home/section-header';
import { FirstBentoAnimation } from '@/components/home/first-bento-animation';
import { SecondBentoAnimation } from '@/components/home/second-bento-animation';
import { ThirdBentoAnimation } from '@/components/home/third-bento-animation';
export function BentoSection() {
  const bentoItems = [
    {
      id: 1,
      content: <FirstBentoAnimation />,
      title: 'Share your vision',
      description:
        'Simply explain what you want to achieve and watch Sentient craft the perfect AI solution for your unique requirements.',
    },
    {
      id: 2,
      content: <SecondBentoAnimation />,
      title: 'Integrate everything',
      description:
        'Seamlessly connect with hundreds of platforms and services through our comprehensive integration ecosystem.',
    },
    {
      id: 3,
      content: <ThirdBentoAnimation />,
      title: 'Launch and optimize',
      description:
        'Deploy your AI worker and witness it intelligently execute sophisticated workflows with autonomous decision-making.',
    },
  ];

  return (
    <section
      id="process"
      className="flex flex-col items-center justify-center w-full relative"
    >
      <div className="relative w-full px-6">
        <div className="max-w-6xl mx-auto">
          <SectionHeader>
            <h2 className="text-3xl md:text-4xl font-medium tracking-tighter text-center text-balance pb-1">
              Build Your AI Workforce in Minutes
            </h2>
            <p className="text-muted-foreground text-center text-balance font-medium">
              Transform your ideas into intelligent automation with our streamlined AI worker creation process.
            </p>
          </SectionHeader>

          <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {bentoItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col items-start justify-end min-h-[600px] md:min-h-[500px] p-0.5 relative group cursor-pointer max-h-[400px] group"
            >
              <div className="relative flex size-full items-center justify-center h-full overflow-hidden">
                {item.content}
              </div>
              <div className="flex-1 flex-col gap-2 p-6">
                <h3 className="text-lg tracking-tighter font-semibold">
                  {item.title}
                </h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            </div>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}
