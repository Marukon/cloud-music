import { Home } from "@/pages/home";
import { setThemeColor } from "./utils/themeColor";
import { useEffect } from "react";
function App() {
  useEffect(() => {
    setThemeColor();
  }, []);
  return (
    <>
      <div className="bg-animation"></div>
      <div className="bg-overlay"></div>
      <Home />
    </>
  );
}

export default App;
