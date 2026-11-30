
import { Link, NavLink } from "react-router-dom";

interface NavbarItem {
  label: string;
  path: string;
}

interface NavbarProps {
  title: string;
  items: NavbarItem[];
}

export function Navbar({
  title,
  items
}: NavbarProps) {
  return (
    <nav className="navbar navbar-dark suzuka-navbar">
      <div className="container">
        <Link className="navbar-brand suzuka-brand" to="/" aria-label={`${title} — Início`}>
          <img
            className="suzuka-brand-logo"
            src="/Logo Automotivo Suzuka Veículos.png"
            alt={title}
          />
        </Link>

        <ul className="navbar-nav flex-row flex-wrap gap-3">
          {items.map((item) => (
            <li className="nav-item" key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                end={item.path === "/"}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
