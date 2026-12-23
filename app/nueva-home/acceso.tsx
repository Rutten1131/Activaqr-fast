"use client";
import { useEffect, useState } from "react";
import EditPortalModal from "@/components/EditPortalModal";

export default function Acceso() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const sync = () => setOpen(location.hash === "#editar");
    const click = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest('a[href="/#editar"]')) {
        e.preventDefault();
        if (location.hash !== "#editar") location.hash = "editar";
        setOpen(true);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", click, true);
    };
  }, []);
  return <EditPortalModal isOpen={open} onClose={() => {
    setOpen(false);
    if (location.hash === "#editar") history.replaceState(history.state, "", location.pathname + location.search);
  }} />;
}
