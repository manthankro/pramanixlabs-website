import { preload } from "react-dom";
import { HomePage } from "@/components/sections/HomeSections";
import { BootSequence } from "@/components/motion/BootSequence";
import { pageMetadata } from "@/src/lib/seo";

export const metadata = pageMetadata(
  "Intelligence, made provable.",
  "An independent technology studio in Pune, India. Pramanix Labs builds AI agents, digital products and custom software.",
  "/",
);

export default function Home() {
  preload("/hero-architecture.svg", { as: "image", type: "image/svg+xml" });
  return (
    <>
      <BootSequence />
      <HomePage />
    </>
  );
}
