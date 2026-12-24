import { NavLink } from "react-router";
import { ChevronRight } from "lucide-react";

interface CustomerListItemProps {
  uuid: string;
  name: string;
}

const CustomerListItem = ({ uuid, name }: CustomerListItemProps) => {
  return (
    <li>
      <NavLink
        to={`/customers/${uuid}`}
        className="flex items-center gap-4 rounded-md bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
      >
        <p className="min-w-0 flex-1 truncate text-base font-semibold text-text sm:text-lg">
          {name}
        </p>
        <ChevronRight className="shrink-0 text-text/30" size={20} />
      </NavLink>
    </li>
  );
};

export default CustomerListItem;
