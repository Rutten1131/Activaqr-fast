import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { trazabilidadEncomiendasConfig } from "@/data/software-landings/trazabilidad-encomiendas";

export const metadata = buildSoftwareMetadata(trazabilidadEncomiendasConfig);

export default SoftwareLandingLayout;
