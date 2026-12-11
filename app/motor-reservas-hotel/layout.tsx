import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { motorReservasHotelConfig } from "@/data/software-landings/motor-reservas-hotel";

export const metadata = buildSoftwareMetadata(motorReservasHotelConfig);

export default SoftwareLandingLayout;
