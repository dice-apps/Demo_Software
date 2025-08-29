type SectionHeaderProps = {
  title: string
  description: string
}

const SectionHeader = ({ title, description }: SectionHeaderProps) => {
  return (
    <div className="text-left space-y-0">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="text-muted-foreground">{description}</p>
    </div>
  )
}

export default SectionHeader
