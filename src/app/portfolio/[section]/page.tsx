import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccessiblePortfolio from "@/components/final-xi/AccessiblePortfolio";
import {isPortfolioSection,portfolioSections,portfolioPageTitles} from "@/components/final-xi/portfolio-routes";

type Props = {params: Promise<{section:string}>};
export const dynamicParams = false;

export function generateStaticParams(){
  return portfolioSections.map(section=>({section}));
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {section}=await params;
  if(!isPortfolioSection(section))notFound();
  return {title:{absolute:`${portfolioPageTitles[section]} | Atharva Kathe`},description:`Explore ${portfolioPageTitles[section].toLowerCase()} in Atharva Kathe's engineering portfolio.`};
}
export default async function PortfolioSectionPage({params}:Props){
  const {section}=await params;
  if(!isPortfolioSection(section))notFound();
  return <AccessiblePortfolio page={section}/>;
}
