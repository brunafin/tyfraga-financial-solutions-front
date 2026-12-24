import { ChevronLeft } from "lucide-react";
import IconButton from "../ButtonIcon";
import Title from "../Title";

type SectionProps = {
  title?: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
  goBack?: boolean;
  hideDivider?: boolean;
};

const Section = ({ title, children, action, goBack, hideDivider = false }: SectionProps) => {
  const showHeader = Boolean(title) || Boolean(goBack) || Boolean(action);

  return (
    <section className="pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-4 p-4 md:ms-20 min-h-[calc(100dvh-3rem-5rem)] md:min-h-[calc(100dvh-4rem)]">
      {showHeader && (
        <div className={`flex items-center gap-2 ${hideDivider ? 'mb-0' : 'mb-4'}`}>
          {goBack && (
            <div className="flex items-center">
              <IconButton
                className="p-1"
                label="Voltar"
                icon={<ChevronLeft size={20} />}
                onClick={() => window.history.back()}
              />
            </div>
          )}
          {title && (
            typeof title === "string" ? (
              <Title className="page-title min-w-0 truncate">{title}</Title>
            ) : (
              <div className="min-w-0">{title}</div>
            )
          )}

          {action && <div className="ml-auto shrink-0">{action}</div>}
        </div>
      )}
      <div>
        {children}
      </div>
    </section>
  );
};

export default Section;