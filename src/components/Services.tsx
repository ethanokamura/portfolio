import { Wrench } from "lucide-react";
import data from "@/assets/data.json";

export function Services() {
  return (
    <section
      id="services"
      className="py-16 sm:py-20 md:py-32 px-5 sm:px-6 md:px-12 lg:px-24 relative"
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
            <Wrench className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">What I Build</h2>
        </div>

        <p className="text-sm sm:text-base text-muted-foreground mb-8 sm:mb-10 md:mb-12 max-w-xl">
          Pick what fits — or tell me what you're trying to ship and we'll figure it out.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {data.services.map((service) => (
            <div
              key={service.title}
              className="bg-card/30 backdrop-blur-sm border border-border/50 rounded-xl p-4 sm:p-5 md:p-6 card-hover"
            >
              <h3 className="text-base sm:text-lg font-bold mb-2 sm:mb-3 text-foreground">
                {service.title}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
