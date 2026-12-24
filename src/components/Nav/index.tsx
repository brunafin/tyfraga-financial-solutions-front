import { Calculator, ChartLine, LogOut, User } from "lucide-react"
import { NavLink, useLocation, useNavigate } from "react-router"
import { useAuth } from "../../contexts/Auth/useAuth"

const navItemClass = (active: boolean) =>
    `group hover:bg-secondary hover:rounded-md p-3 flex justify-center ${active ? "bg-secondary rounded-md" : ""}`;

const navIconClass = (active: boolean) =>
    `w-6 ${active ? "text-primary" : "text-white group-hover:text-primary"}`;

const Nav = () => {
    const routeLocation = useLocation().pathname;
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="fixed bottom-0 left-0 z-40 w-full bg-primary px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:h-full md:w-20 md:pb-3">
            <ul className="flex md:flex-col gap-6 justify-around md:justify-start md:h-full">
                <li>
                    <NavLink to="/" className={navItemClass(routeLocation === "/")}>
                        <ChartLine className={navIconClass(routeLocation === "/")} />
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/simulator" className={navItemClass(routeLocation === "/simulator")}>
                        <Calculator className={navIconClass(routeLocation === "/simulator")} />
                    </NavLink>
                </li>
                {/* <li>
                    <NavLink to="/payments" className={`hover:bg-secondary hover:rounded-md p-3 flex justify-center ${routeLocation === '/payments' ? 'bg-secondary rounded-md' : ''}`}>
                    <HandCoins className="text-white w-6" />
                    </NavLink>
                    </li> */}
                <li>
                    <NavLink to="/customers" className={navItemClass(routeLocation === "/customers")}>
                        <User className={navIconClass(routeLocation === "/customers")} />
                    </NavLink>
                </li>
                {/* <li>
                    <NavLink to="/loans" className={`hover:bg-secondary hover:rounded-md p-3 flex justify-center ${routeLocation === '/loans' ? 'bg-secondary rounded-md' : ''}`}>
                        <BanknoteArrowUp className="text-white w-6" />
                    </NavLink>
                </li> */}
                {/* <li>
                    <NavLink to="/config" className={`hover:bg-secondary hover:rounded-md p-3 flex justify-center ${routeLocation === '/config' ? 'bg-secondary rounded-md' : ''}`}>
                        <Cog className="text-white w-6" />
                    </NavLink>
                </li> */}
                <li className="md:mt-auto">
                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Sair"
                        className={`${navItemClass(false)} w-full`}
                    >
                        <LogOut className={navIconClass(false)} />
                    </button>
                </li>
            </ul>
        </nav>
    )
}

export default Nav
