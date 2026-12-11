import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { sistemaDeContabilidadConfig } from "@/data/software-landings/sistema-de-contabilidad";

export const metadata = buildSoftwareMetadata(sistemaDeContabilidadConfig);

export default SoftwareLandingLayout;
