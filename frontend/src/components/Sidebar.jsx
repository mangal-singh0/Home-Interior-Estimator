
import { Link, useLocation } from 'react-router-dom';
import { Home, Layers, Box, PenTool, Ruler, ClipboardList, Settings } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = () => {
    const location = useLocation();

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: Home },
        { name: 'Categories', path: '/admin/categories', icon: Layers },
        { name: 'Units', path: '/admin/units', icon: Ruler },
        { name: 'Materials', path: '/admin/materials', icon: Box },
        { name: 'Products', path: '/admin/products', icon: PenTool },
        { name: 'Projects', path: '/projects', icon: ClipboardList },
        { name: 'Estimates', path: '/estimates/create', icon: ClipboardList }, // Using Create as main entry for now or List if we had one 
    ];

    return (
        <div className="hidden md:flex flex-col w-64 bg-indigo-900 text-white">
            <div className="flex items-center justify-center h-16 bg-indigo-900 shadow-md">
                <span className="text-2xl font-semibold">Estimator</span>
            </div>
            <div className="flex-1 overflow-y-auto">
                <nav className="px-2 py-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={clsx(
                                    'flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-150',
                                    isActive
                                        ? 'bg-indigo-800 text-white'
                                        : 'text-indigo-100 hover:bg-indigo-700'
                                )}
                            >
                                <Icon className="mr-3 h-6 w-6" aria-hidden="true" />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
};

export default Sidebar;
