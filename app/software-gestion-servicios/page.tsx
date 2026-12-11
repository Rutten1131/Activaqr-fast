import SoftwareLandingPage from "@/components/software-landing/SoftwareLandingPage";
import { softwareGestionServiciosConfig } from "@/data/software-landings/software-gestion-servicios";

export default function SoftwareGestionServiciosPage() {
  return <SoftwareLandingPage config={softwareGestionServiciosConfig} />;
}
