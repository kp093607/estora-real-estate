import { useEffect } from "react";

export default function useDocumentTitle(title, description) {
  useEffect(() => {
    if (title) {
      document.title = title.includes("ESTORA") ? title : `${title} — ESTORA`;
    }
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", description);
    }
  }, [title, description]);
}
