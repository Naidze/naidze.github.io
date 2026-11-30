import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import Hero from "./Hero";
import "./Layout.less";

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  // The big intro banner belongs on the home page only.
  const { pathname } = useLocation();
  return (
    <div className="site-wrapper">
      <Header />
      {pathname === "/" && <Hero />}
      <main className="page-content" aria-label="Content">
        <div className="wrapper">{children}</div>
      </main>
    </div>
  );
}

export default Layout;
