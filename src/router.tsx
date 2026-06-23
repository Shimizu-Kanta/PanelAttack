import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

type RouterValue = {
  path: string;
  navigate: (path: string) => void;
};

const RouterContext = createContext<RouterValue | null>(null);

export const RouterProvider = ({ children }: { children: ReactNode }) => {
  const [path, setPath] = useState(() => window.location.pathname || "/");

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname || "/");
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const value = useMemo<RouterValue>(
    () => ({
      path,
      navigate: (nextPath) => {
        if (nextPath === path) return;
        window.history.pushState({}, "", nextPath);
        setPath(nextPath);
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
    }),
    [path],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export const useRouter = () => {
  const value = useContext(RouterContext);
  if (!value) {
    throw new Error("useRouter must be used inside RouterProvider");
  }

  return value;
};
