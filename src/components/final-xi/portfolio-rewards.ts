/** Football rewards are earned by goals, independently of challenge completion. */
export const portfolioRewardIds=["projects","certifications","experience"] as const;
export type PortfolioRewardId=typeof portfolioRewardIds[number];

export const portfolioRewardTitles:Record<PortfolioRewardId,string>={
 projects:"Projects",
 certifications:"Certifications",
 experience:"Experience",
};

export function nextPortfolioReward(earned:readonly PortfolioRewardId[]):PortfolioRewardId|null{
 return portfolioRewardIds.find(id=>!earned.includes(id))??null;
}

/** Misses and already-complete collections must never award another section. */
export function awardPortfolioGoal(earned:readonly PortfolioRewardId[],outcome:string){
 const reward=outcome==="GOAL"?nextPortfolioReward(earned):null;
 return {reward,earned:reward?[...earned,reward]:earned};
}
