import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function SiteLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="site-main flex-1 relative z-10">
        <div className="site-page-shell">
          {children}
        </div>
      </main>
      <div className="relative z-10 mt-auto">
        <Footer />
      </div>
    </>
  );
}
