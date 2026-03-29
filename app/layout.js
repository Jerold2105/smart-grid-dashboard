import "./globals.css";

export const metadata = {
  title: "Smart Grid Dashboard",
  description: "Neighborhood microgrid energy simulation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-900 text-slate-100">
        {children}
      </body>
    </html>
  );
}
