import React from "react";

import AboutHero from "./sections/hero/AboutHero";
import AboutProblem from "./sections/problem/AboutProblem";
import AboutVision from "./sections/vision/AboutVision";
import AboutDifferent from "./sections/different/AboutDifferent";
import AboutPeople from "./sections/people/AboutPeople";
import AboutClosing from "./sections/closing/AboutClosing";
const About = () => {
  return (
    <main className="about-page">
      <AboutHero />
      <AboutProblem />
       <AboutVision />
       <AboutDifferent />
       <AboutPeople />
       <AboutClosing />
    </main>
  );
};

export default About;
