import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppLayout } from "./components/layout/AppLayout";
import { OverviewPage } from "./pages/OverviewPage";
import { AirQualityPage } from "./pages/AirQualityPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { ForecastsPage } from "./pages/ForecastsPage";
import { AssistantPage } from "./pages/AssistantPage";

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/air-quality" element={<AirQualityPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/forecasts" element={<ForecastsPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
