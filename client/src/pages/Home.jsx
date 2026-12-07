import React from "react";
import HeroBanner from "../components/home/HeroBanner.jsx";
import CategorySection from "../components/home/CategorySection.jsx";
import FeaturedProducts from "../components/product/FeaturedProducts.jsx";

const Home = () => {
  return (
    <>
      <HeroBanner />
      <CategorySection />
      <FeaturedProducts />
    </>
  );
};

export default Home;