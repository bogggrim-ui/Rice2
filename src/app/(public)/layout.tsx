import "../public-page-shell.css";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="public-browse-shell">{children}</div>;
}
