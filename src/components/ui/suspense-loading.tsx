interface SuspenseLoadingProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function SuspenseLoading({ children }: SuspenseLoadingProps) {
  return <div>{children}</div>;
}
