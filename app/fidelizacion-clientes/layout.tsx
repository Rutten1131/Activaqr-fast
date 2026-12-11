import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { fidelizacionClientesConfig } from "@/data/software-landings/fidelizacion-clientes";

export const metadata = buildSoftwareMetadata(fidelizacionClientesConfig);

export default SoftwareLandingLayout;
