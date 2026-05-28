

const NotFound = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md text-center">
            <h1 className="text-6xl font-bold text-foreground">404</h1>
            <p className="mt-4 text-lg text-muted-foreground">Sorry, the page you are looking for does not exist.</p>
            <a href="/" className="mt-6 inline-block rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-foreground/90">
                Go back home
            </a>
        </div>
    </div>
  )
}

export default NotFound