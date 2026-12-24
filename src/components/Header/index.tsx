import LogoFull from "../../assets/logo-full.png"
import { NavLink } from "react-router"

const Header = () => {
    return (
        <header className="bg-white flex justify-center items-center h-12 px-3 md:h-16">
            <NavLink to="/" className="flex items-center gap-2">
                <img
                    src={LogoFull}
                    title="Logo Turcoin"
                    alt="Logo Turcoin"
                    className="h-8 w-auto md:h-10"
                />
            </NavLink>
        </header>
    )
}

export default Header
