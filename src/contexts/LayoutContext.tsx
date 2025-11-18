import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { HeaderEntity, FooterEntity, layoutService } from "@/services/layout";

interface LayoutContextType {
  header: HeaderEntity | null;
  footer: FooterEntity | null;
  isLoading: boolean;
  error: Error | null;
  refetchHeader: () => Promise<void>;
  refetchFooter: () => Promise<void>;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

interface LayoutProviderProps {
  children: ReactNode;
  initialHeader?: HeaderEntity | null;
  initialFooter?: FooterEntity | null;
}

export function LayoutProvider({
  children,
  initialHeader = null,
  initialFooter = null,
}: LayoutProviderProps) {
  const [header, setHeader] = useState<HeaderEntity | null>(initialHeader);
  const [footer, setFooter] = useState<FooterEntity | null>(initialFooter);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchHeader = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await layoutService.getHeader();
      if (response.data) {
        setHeader(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch header:", err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFooter = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await layoutService.getFooter();
      if (response.data) {
        setFooter(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch footer:", err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Chỉ fetch nếu chưa có initial data
    if (!initialHeader) {
      fetchHeader();
    }
    if (!initialFooter) {
      fetchFooter();
    }
  }, [initialFooter, initialHeader]);

  return (
    <LayoutContext.Provider
      value={{
        header,
        footer,
        isLoading,
        error,
        refetchHeader: fetchHeader,
        refetchFooter: fetchFooter,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
}

export function useLayout() {
  const context = useContext(LayoutContext);
  if (context === undefined) {
    throw new Error("useLayout must be used within a LayoutProvider");
  }
  return context;
}
