import type { NextPageContext } from "next";
import Custom404 from "./404";

type ErrorProps = {
  statusCode?: number;
};

export default function ErrorPage({ statusCode }: ErrorProps) {
  if (statusCode === 404) {
    return <Custom404 />;
  }

  return (
    <div
      style={{
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        backgroundColor: "#0a0a0a",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: 32, marginBottom: 12 }}>Đã xảy ra lỗi</h1>
        <p>Mã lỗi: {statusCode ?? 500}</p>
      </div>
    </div>
  );
}

ErrorPage.getInitialProps = ({ res }: NextPageContext) => {
  const statusCode = res ? res.statusCode : 404;
  return { statusCode };
};
