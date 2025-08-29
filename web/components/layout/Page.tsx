type PageProps = {
  children: React.ReactNode
}

const Page = ({ children }: PageProps) => {
  return <div className="max-w-2xl mx-auto py-8 px-4">{children}</div>
}

export default Page
