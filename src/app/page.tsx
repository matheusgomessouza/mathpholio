"use client";

import dynamic from "next/dynamic";
import { BootComponent } from "@/components/Boot/BootComponent";
import { CareerComponent } from "@/components/Career/CareerComponent";
import { CityHudComponent } from "@/components/CityHud/CityHudComponent";
import { CaseFilesComponent } from "@/components/CaseFiles/CaseFilesComponent";
import { ContactComponent } from "@/components/Contact/ContactComponent";
import { HeaderComponent } from "@/components/Header/HeaderComponent";
import { HeroComponent } from "@/components/Hero/HeroComponent";
import { StackComponent } from "@/components/Stack/StackComponent";
import { TerminalComponent } from "@/components/Terminal/TerminalComponent";

// Client only and after first paint, so the hero text stays the largest contentful paint.
const CityCanvasComponent = dynamic(
  () =>
    import("@/components/City/CityCanvasComponent").then(
      (mod) => mod.CityCanvasComponent
    ),
  { ssr: false }
);

export default function Home() {
  return (
    <>
      <BootComponent />
      <HeaderComponent />
      <main id="top">
        <HeroComponent />
        <CaseFilesComponent />
        <CareerComponent />
        <StackComponent />
        <TerminalComponent />
      </main>
      <ContactComponent />
      <CityHudComponent />
      <CityCanvasComponent />
    </>
  );
}
