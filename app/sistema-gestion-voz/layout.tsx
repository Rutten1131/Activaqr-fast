import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { sistemaGestionVozConfig } from "@/data/software-landings/sistema-gestion-voz";

export const metadata = buildSoftwareMetadata(sistemaGestionVozConfig);

export default SoftwareLandingLayout;
