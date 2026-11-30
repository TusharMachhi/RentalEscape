import hero from "../../public/hero.png";
import Image from "next/image";
import HeroQuotes from "./HeroQuotes";

const Hero = () => {
  return (
    <section className="relative mx-auto h-[70dvh] w-full overflow-hidden">
      <Image
        src={hero}
        alt="Luxury villa"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />

      <div className="absolute inset-0 bg-black/30" />

      <div className="absolute inset-0 bg-linear-to-r from-black/70 via-black/30 to-transparent" />

      <div className="relative z-10 flex h-full items-center px-6 md:px-16">
        <div className="max-w-2xl text-white">
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            Find Your Perfect
            <span className="block text-[#FA3255]">Escape.</span>
          </h1>

          <HeroQuotes />
        </div>
      </div>
    </section>
  );
};

export default Hero;
