import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { sistemaGestionEducativaConfig } from "@/data/software-landings/sistema-gestion-educativa";

export const metadata = buildSoftwareMetadata(sistemaGestionEducativaConfig);

export default SoftwareLandingLayout;
