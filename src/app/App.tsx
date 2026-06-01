import { useState, type ReactNode } from "react";
import Navbar from "@/components/layout/Navbar";
import Dashboard from "@/features/dashboard/DashboardPage";
import ProfilePage from "@/features/profile/ProfilePage";
import FoodLogPage from "@/features/food-log/FoodLogPage";
import RecommendationPage from "@/features/recommendation/RecommendationPage";
import IngredientLibraryPage from "@/features/ingredient-library/IngredientLibraryPage";
import CarbCyclePage from "@/features/carb-cycle/CarbCyclePage";
import type { PageKey } from "@/types/nutrition";

const pages: Record<PageKey, ReactNode> = {
  dashboard: <Dashboard />,
  profile: <ProfilePage />,
  log: <FoodLogPage />,
  recommendation: <RecommendationPage />,
  library: <IngredientLibraryPage />,
  cycle: <CarbCyclePage />
};

export default function App() {
  const [page, setPage] = useState<PageKey>("dashboard");

  return (
    <div className="min-h-screen">
      <Navbar activePage={page} onNavigate={setPage} />
      <main className="mx-auto w-full max-w-7xl px-4 pb-10 pt-5 sm:px-6 lg:px-8">{pages[page]}</main>
    </div>
  );
}
