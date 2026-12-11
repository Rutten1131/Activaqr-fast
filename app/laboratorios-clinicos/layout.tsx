import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { laboratoriosClinicosConfig } from "@/data/software-landings/laboratorios-clinicos";

export const metadata = buildSoftwareMetadata(laboratoriosClinicosConfig);

export default SoftwareLandingLayout;
