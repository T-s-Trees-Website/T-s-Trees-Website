import { useEffect, useState } from "react";
import { Footer, Header, Home, ReviewBadge } from "./Marketing";
import { services } from "./business";
import { AboutPage, GalleryPage, ServicePage, ServicesPage } from "./Pages";
import Workflow from "./Workflow";
import "./website.css";

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const owner = path === "/" && hash === "#owner";
  const contact = path === "/contact" || (path === "/" && hash === "#quote");
  const service = services.find((item) => path === "/services/" + item.slug);
  const title = owner
    ? "Owner dashboard"
    : contact
      ? "Contact"
      : (service?.name ??
        { "/about": "About", "/services": "Services", "/gallery": "Gallery" }[
          path
        ] ??
        "Capital Region Tree Care");
  useEffect(() => {
    document.title = title + " | T’s Trees LLC";
    if (contact && hash === "#quote")
      document.getElementById("quote")?.scrollIntoView();
  }, [title, contact, hash]);
  let page;
  if (owner || contact)
    page = <Workflow key={owner ? "owner" : "contact"} owner={owner} />;
  else if (path === "/") page = <Home />;
  else if (path === "/services") page = <ServicesPage />;
  else if (path === "/about") page = <AboutPage />;
  else if (path === "/gallery") page = <GalleryPage />;
  else if (service) page = <ServicePage service={service} />;
  else
    page = (
      <main className="tt-faq">
        <h1>Page not found</h1>
        <a href="/">Return to T’s Trees</a>
      </main>
    );
  return (
    <>
      <Header />
      {page}
      <Footer />
      {!owner && !contact && <ReviewBadge />}
    </>
  );
}
