import "./globals.css";

export const metadata = {
  title: "Topics Management App",
  description: "Next.js & Firebase CRUD app for topics",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
