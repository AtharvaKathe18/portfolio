import type {Metadata} from "next";
import AccessiblePortfolio from "@/components/final-xi/AccessiblePortfolio";

export const metadata:Metadata={
  title:{absolute:"Atharva Kathe | Software Engineering Portfolio"},
  description:"Computer science engineering student focused on software engineering, cloud infrastructure and open-source development.",
};

export default function PortfolioPage(){return <AccessiblePortfolio/>}
