
import React from "react";

import Hero from "./sections/hero/Hero";
import Problem from "./sections/problem/Problem";
import HowItWorks from "./sections/howItWorks/HowItWorks";
import Impact from "./sections/impact/Impact";
import Community from "./sections/community/Community";
import CTA from "./sections/cta/CTA";
const Home = () => {
  return (
    <main className="home-page">
      <Hero />
      <Problem />
      <HowItWorks />
      <Impact />
      <Community />
      <CTA />
    </main>
  );
};

export default Home;
