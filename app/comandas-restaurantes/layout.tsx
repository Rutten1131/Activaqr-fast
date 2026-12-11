import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { comandasRestaurantesConfig } from "@/data/software-landings/comandas-restaurantes";

export const metadata = buildSoftwareMetadata(comandasRestaurantesConfig);

export default SoftwareLandingLayout;
