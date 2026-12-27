"use client";

import { BootComponent } from "@/components/Boot/BootComponent";
import { CareerComponent } from "@/components/Career/CareerComponent";
import { CaseFilesComponent } from "@/components/CaseFiles/CaseFilesComponent";
import { ContactComponent } from "@/components/Contact/ContactComponent";
import { HeaderComponent } from "@/components/Header/HeaderComponent";
import { HeroComponent } from "@/components/Hero/HeroComponent";
import { StackComponent } from "@/components/Stack/StackComponent";
import { TerminalComponent } from "@/components/Terminal/TerminalComponent";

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
    </>
  );
}
