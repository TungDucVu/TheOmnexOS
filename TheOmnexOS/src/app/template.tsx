export default function RootTemplate({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="animate-page-reveal flex min-h-full flex-1 flex-col">
      {children}
    </div>
  );
}
