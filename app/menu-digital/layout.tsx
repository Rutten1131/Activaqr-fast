import SoftwareLandingLayout from "@/components/software-landing/SoftwareLandingLayout";
import { buildSoftwareMetadata } from "@/components/software-landing/metadata";
import { menuDigitalConfig } from "@/data/software-landings/menu-digital";

export const metadata = buildSoftwareMetadata(menuDigitalConfig);

export default SoftwareLandingLayout;
