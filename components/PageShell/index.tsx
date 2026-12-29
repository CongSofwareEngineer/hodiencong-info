type PageShellProps = {
  header: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
}

/** Frame of a group of pages. Each group's layout picks its own header */
const PageShell = ({ header, footer, children }: PageShellProps) => {
  return (
    <>
      {header}
      <main className='h-full w-full pt-24 md:min-h-[calc(100vh-56px)]'>{children}</main>
      {footer}
    </>
  )
}

export default PageShell
