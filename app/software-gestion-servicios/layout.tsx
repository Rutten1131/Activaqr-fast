import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { softwareGestionServiciosConfig } from "@/data/software-landings/software-gestion-servicios";

export const metadata = buildSoftwareMetadata(softwareGestionServiciosConfig);

export default SoftwareLandingLayout;
