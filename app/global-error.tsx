"use client";
export default function GlobalError() {
  return (
    <html lang="en">
      <body
        style={{
          background: "#fbf9f5",
          color: "#221e1a",
          margin: "15vh 7vw",
          textAlign: "center",
        }}
      >
        <main>
          <p style={{ letterSpacing: "0.18em" }}>VELORA</p>
          <h1 style={{ fontWeight: 400 }}>
            The store is temporarily unavailable
          </h1>
          <p>Please try again in a moment.</p>
          <button
            style={{
              background: "#581d29",
              color: "white",
              padding: "14px 28px",
              border: 0,
              cursor: "pointer",
            }}
            onClick={() => location.reload()}
          >
            Reload store
          </button>
        </main>
      </body>
    </html>
  );
}
