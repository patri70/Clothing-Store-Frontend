import { Outlet } from "react-router";
import Navigation from "./Navigation";
import { ChatWidget } from "./ChatWidget";

export default function Layout() {
  return (
    <div className="size-full">
      <Navigation />
      <Outlet />
      <ChatWidget />
    </div>
  );
}
