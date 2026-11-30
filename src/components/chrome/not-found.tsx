export function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] max-w-lg flex-col justify-center px-5">
      <h1 className="text-xl font-medium tracking-tight">Page not found</h1>
      <p className="mt-2 text-sm text-muted">That path is not part of Oakshield.</p>
      <a href="/" className="mt-6 inline-flex h-11 items-center text-sm">
        Go to the start
      </a>
    </main>
  );
}
