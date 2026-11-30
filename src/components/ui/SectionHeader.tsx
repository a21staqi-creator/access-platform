interface SectionHeaderProps {
  index?: string;
  kicker?: string;
  title: string;
  description?: string;
  align?: 'start' | 'center';
  className?: string;
}

export function SectionHeader({
  index,
  kicker,
  title,
  description,
  align = 'start',
  className = '',
}: SectionHeaderProps) {
  const alignment = align === 'center' ? 'text-center mx-auto items-center' : 'text-start items-start';

  return (
    <div className={`flex flex-col gap-3 max-w-3xl ${alignment} ${className}`}>
      {(index || kicker) && (
        <div className="flex items-center gap-2 text-xs font-medium text-[#8892A4]">
          {index && <span className="tabular-nums text-[#C6F432]">{index}</span>}
          {index && kicker && <span aria-hidden="true">·</span>}
          {kicker && <span>{kicker}</span>}
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F1F5F9] leading-[1.3]">
        {title}
      </h2>
      {description && (
        <p className="text-sm sm:text-base text-[#9CA6B8] leading-[1.75] max-w-2xl">
          {description}
        </p>
      )}
    </div>
  );
}
