
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";
  import { ProductProvider } from "./app/context/ProductContext";
  import { AuthProvider } from "./app/context/AuthContext";

 createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    <ProductProvider>
      <App />
    </ProductProvider>
  </AuthProvider>
);  