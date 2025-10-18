'use client';

import { PricingSection } from '@/components/ui/pricing';

// Custom pricing plans based on your requirements
const customPlans = [
  {
    name: "Plus",
    price: "20",
    yearlyPrice: "16", // 20% off: $20 * 0.8 = $16
    period: "month",
    features: [
      "$20 AI token credits/m",
      "5 custom agents",
      "Private projects",
      "Custom abilities",
      "100+ integrations",
      "Premium AI Models",
      "Advanced AI Capabilities",
    ],
    description: "Perfect for individuals and small teams",
    buttonText: "Get Started",
    href: "/auth",
  },
  {
    name: "Pro",
    price: "50",
    yearlyPrice: "40", // 20% off: $50 * 0.8 = $40
    period: "month",
    features: [
      "$50 AI token credits/m",
      "20 custom agents",
      "Private projects",
      "Custom abilities",
      "100+ integrations",
      "Premium AI Models",
      "Advanced AI Capabilities",
    ],
    description: "Ideal for growing businesses",
    buttonText: "Get Started",
    href: "/auth",
    isPopular: true,
  },
  {
    name: "Ultra",
    price: "200",
    yearlyPrice: "160", // 20% off: $200 * 0.8 = $160
    period: "month",
    features: [
      "$200 AI token credits/m",
      "100 custom agents",
      "Private projects",
      "Custom abilities",
      "100+ integrations",
      "Premium AI Models",
      "Priority Support",
      "Advanced AI Capabilities",
    ],
    description: "For power users and large teams",
    buttonText: "Get Started",
    href: "/auth",
  },
];

export function CustomPricingSection() {
  return (
    <section id="pricing" className="w-full">
      <div className="relative w-full bg-black py-10 sm:py-12">
        <div className="relative z-10 container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-8">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-white">
              Choose Your AI Workforce Plan
            </h2>
            <p className="text-gray-400 text-lg whitespace-pre-line">
              Select the perfect plan for your needs and start building your AI workforce today.
            </p>
          </div>
          <PricingSection
            plans={customPlans}
            title=""
            description=""
          />
        </div>
      </div>
    </section>
  );
}
